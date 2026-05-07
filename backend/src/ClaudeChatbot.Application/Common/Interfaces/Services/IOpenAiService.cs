using ClaudeChatbot.Domain.Enums;

namespace ClaudeChatbot.Application.Common.Interfaces.Services;

public record OpenAiChatMessage(MessageRole Role, string Content);

public abstract record OpenAiStreamEvent;

public sealed record OpenAiContentDelta(string Content) : OpenAiStreamEvent;

public sealed record OpenAiUsageReport(int PromptTokens, int CompletionTokens) : OpenAiStreamEvent;

public sealed record OpenAiCompleted(string? FinishReason) : OpenAiStreamEvent;

public interface IOpenAiService
{
    IAsyncEnumerable<OpenAiStreamEvent> StreamChatAsync(
        string model,
        IReadOnlyList<OpenAiChatMessage> messages,
        CancellationToken ct = default);
}
