namespace ClaudeChatbot.Application.DTOs.Chat;

public record ChatStreamChunk(
    Guid ConversationId,
    Guid? MessageId,
    string Type,
    string? Delta = null,
    string? Error = null);
