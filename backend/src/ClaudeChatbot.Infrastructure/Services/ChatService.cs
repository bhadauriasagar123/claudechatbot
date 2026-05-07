using System.Runtime.CompilerServices;
using System.Text;
using ClaudeChatbot.Application.Common.Exceptions;
using ClaudeChatbot.Application.Common.Interfaces.Repositories;
using ClaudeChatbot.Application.Common.Interfaces.Services;
using ClaudeChatbot.Application.DTOs.Chat;
using ClaudeChatbot.Domain.Entities;
using ClaudeChatbot.Domain.Enums;
using ClaudeChatbot.Infrastructure.Options;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace ClaudeChatbot.Infrastructure.Services;

public class ChatService : IChatService
{
    private readonly IConversationRepository _conversations;
    private readonly IMessageRepository _messages;
    private readonly IUnitOfWork _uow;
    private readonly ICurrentUserService _currentUser;
    private readonly IOpenAiService _openAi;
    private readonly OpenAiOptions _aiOptions;
    private readonly ILogger<ChatService> _logger;

    public ChatService(
        IConversationRepository conversations,
        IMessageRepository messages,
        IUnitOfWork uow,
        ICurrentUserService currentUser,
        IOpenAiService openAi,
        IOptions<OpenAiOptions> aiOptions,
        ILogger<ChatService> logger)
    {
        _conversations = conversations;
        _messages = messages;
        _uow = uow;
        _currentUser = currentUser;
        _openAi = openAi;
        _aiOptions = aiOptions.Value;
        _logger = logger;
    }

    public async IAsyncEnumerable<ChatStreamChunk> StreamReplyAsync(
        SendMessageRequest request,
        [EnumeratorCancellation] CancellationToken ct = default)
    {
        var userId = _currentUser.GetRequiredUserId();
        var content = request.Content?.Trim();

        if (string.IsNullOrWhiteSpace(content))
            throw new ValidationException("Message content is required.");

        var conversation = await ResolveConversationAsync(request, userId, content, ct);
        var model = string.IsNullOrWhiteSpace(request.Model) ? conversation.Model : request.Model!.Trim();

        var userMessage = new Message
        {
            Id = Guid.NewGuid(),
            ConversationId = conversation.Id,
            Role = MessageRole.User,
            Content = content
        };
        await _messages.AddAsync(userMessage, ct);
        await _uow.SaveChangesAsync(ct);

        yield return new ChatStreamChunk(conversation.Id, userMessage.Id, "user.persisted");

        var history = await BuildHistoryAsync(conversation, ct);

        var assistantId = Guid.NewGuid();
        var assistantBuffer = new StringBuilder();
        int? promptTokens = null;
        int? completionTokens = null;
        string? finishReason = null;

        yield return new ChatStreamChunk(conversation.Id, assistantId, "assistant.start");

        await foreach (var evt in _openAi.StreamChatAsync(model, history, ct).WithCancellation(ct))
        {
            switch (evt)
            {
                case OpenAiContentDelta { Content: { Length: > 0 } delta }:
                    assistantBuffer.Append(delta);
                    yield return new ChatStreamChunk(conversation.Id, assistantId, "assistant.delta", Delta: delta);
                    break;

                case OpenAiUsageReport usage:
                    promptTokens = usage.PromptTokens;
                    completionTokens = usage.CompletionTokens;
                    break;

                case OpenAiCompleted completed:
                    finishReason = completed.FinishReason;
                    break;
            }
        }

        if (assistantBuffer.Length == 0)
        {
            _logger.LogWarning(
                "OpenAI returned an empty completion for conversation {ConversationId} (finishReason: {FinishReason}).",
                conversation.Id, finishReason);
        }

        var assistantMessage = new Message
        {
            Id = assistantId,
            ConversationId = conversation.Id,
            Role = MessageRole.Assistant,
            Content = assistantBuffer.ToString(),
            PromptTokens = promptTokens,
            CompletionTokens = completionTokens
        };
        await _messages.AddAsync(assistantMessage, ct);

        conversation.UpdatedAt = DateTime.UtcNow;
        _conversations.Update(conversation);

        await _uow.SaveChangesAsync(ct);

        yield return new ChatStreamChunk(conversation.Id, assistantId, "assistant.done");
    }

    private async Task<Conversation> ResolveConversationAsync(
        SendMessageRequest request,
        Guid userId,
        string firstUserContent,
        CancellationToken ct)
    {
        if (request.ConversationId is Guid existingId)
        {
            return await _conversations.GetByIdAsync(existingId, userId, ct)
                ?? throw new NotFoundException(nameof(Conversation), existingId);
        }

        var convo = new Conversation
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Title = BuildAutoTitle(firstUserContent),
            Model = string.IsNullOrWhiteSpace(request.Model) ? _aiOptions.DefaultModel : request.Model!.Trim()
        };
        await _conversations.AddAsync(convo, ct);
        await _uow.SaveChangesAsync(ct);
        return convo;
    }

    private async Task<IReadOnlyList<OpenAiChatMessage>> BuildHistoryAsync(
        Conversation conversation,
        CancellationToken ct)
    {
        var recent = await _messages.GetRecentAsync(conversation.Id, _aiOptions.MaxHistoryMessages, ct);
        var list = new List<OpenAiChatMessage>(recent.Count + 1);

        if (!string.IsNullOrWhiteSpace(conversation.SystemPrompt))
            list.Add(new OpenAiChatMessage(MessageRole.System, conversation.SystemPrompt!));

        list.AddRange(recent.Select(m => new OpenAiChatMessage(m.Role, m.Content)));
        return list;
    }

    private static string BuildAutoTitle(string content)
    {
        var trimmed = content.Trim();
        return trimmed.Length <= 60 ? trimmed : trimmed[..57] + "...";
    }
}
