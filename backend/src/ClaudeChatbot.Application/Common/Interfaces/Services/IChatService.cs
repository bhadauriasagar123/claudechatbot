using ClaudeChatbot.Application.DTOs.Chat;

namespace ClaudeChatbot.Application.Common.Interfaces.Services;

public interface IChatService
{
    IAsyncEnumerable<ChatStreamChunk> StreamReplyAsync(
        SendMessageRequest request,
        CancellationToken ct = default);
}
