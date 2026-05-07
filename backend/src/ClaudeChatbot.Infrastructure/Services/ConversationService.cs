using ClaudeChatbot.Application.Common.Exceptions;
using ClaudeChatbot.Application.Common.Interfaces.Repositories;
using ClaudeChatbot.Application.Common.Interfaces.Services;
using ClaudeChatbot.Application.DTOs.Chat;
using ClaudeChatbot.Application.DTOs.Common;
using ClaudeChatbot.Application.DTOs.Conversations;
using ClaudeChatbot.Domain.Entities;
using ClaudeChatbot.Infrastructure.Options;
using Microsoft.Extensions.Options;

namespace ClaudeChatbot.Infrastructure.Services;

public class ConversationService : IConversationService
{
    private readonly IConversationRepository _repo;
    private readonly IUnitOfWork _uow;
    private readonly ICurrentUserService _currentUser;
    private readonly OpenAiOptions _aiOptions;

    public ConversationService(
        IConversationRepository repo,
        IUnitOfWork uow,
        ICurrentUserService currentUser,
        IOptions<OpenAiOptions> aiOptions)
    {
        _repo = repo;
        _uow = uow;
        _currentUser = currentUser;
        _aiOptions = aiOptions.Value;
    }

    public async Task<PagedResult<ConversationDto>> ListAsync(int page, int pageSize, CancellationToken ct = default)
    {
        var userId = _currentUser.GetRequiredUserId();
        page = page < 1 ? 1 : page;
        pageSize = pageSize is < 1 or > 100 ? 20 : pageSize;

        var items = await _repo.ListByUserAsync(userId, page, pageSize, ct);
        var total = await _repo.CountByUserAsync(userId, ct);

        var dtos = items.Select(c => new ConversationDto(
            c.Id, c.Title, c.Model, c.SystemPrompt, c.CreatedAt, c.UpdatedAt, c.Messages.Count)).ToList();

        return new PagedResult<ConversationDto>(dtos, page, pageSize, total);
    }

    public async Task<ConversationDetailDto> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var userId = _currentUser.GetRequiredUserId();
        var convo = await _repo.GetByIdWithMessagesAsync(id, userId, ct)
            ?? throw new NotFoundException(nameof(Conversation), id);

        var messages = convo.Messages
            .OrderBy(m => m.CreatedAt)
            .Select(m => new MessageDto(
                m.Id, m.ConversationId, m.Role, m.Content, m.CreatedAt, m.PromptTokens, m.CompletionTokens))
            .ToList();

        return new ConversationDetailDto(
            convo.Id, convo.Title, convo.Model, convo.SystemPrompt,
            convo.CreatedAt, convo.UpdatedAt, messages);
    }

    public async Task<ConversationDto> CreateAsync(CreateConversationRequest request, CancellationToken ct = default)
    {
        var userId = _currentUser.GetRequiredUserId();
        var convo = new Conversation
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Title = request.Title.Trim(),
            Model = string.IsNullOrWhiteSpace(request.Model) ? _aiOptions.DefaultModel : request.Model!.Trim(),
            SystemPrompt = string.IsNullOrWhiteSpace(request.SystemPrompt) ? null : request.SystemPrompt!.Trim()
        };

        await _repo.AddAsync(convo, ct);
        await _uow.SaveChangesAsync(ct);

        return new ConversationDto(
            convo.Id, convo.Title, convo.Model, convo.SystemPrompt,
            convo.CreatedAt, convo.UpdatedAt, 0);
    }

    public async Task<ConversationDto> UpdateAsync(Guid id, UpdateConversationRequest request, CancellationToken ct = default)
    {
        var userId = _currentUser.GetRequiredUserId();
        var convo = await _repo.GetByIdAsync(id, userId, ct)
            ?? throw new NotFoundException(nameof(Conversation), id);

        convo.Title = request.Title.Trim();
        _repo.Update(convo);
        await _uow.SaveChangesAsync(ct);

        return new ConversationDto(
            convo.Id, convo.Title, convo.Model, convo.SystemPrompt,
            convo.CreatedAt, convo.UpdatedAt, convo.Messages.Count);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var userId = _currentUser.GetRequiredUserId();
        var convo = await _repo.GetByIdAsync(id, userId, ct)
            ?? throw new NotFoundException(nameof(Conversation), id);

        _repo.Remove(convo);
        await _uow.SaveChangesAsync(ct);
    }
}
