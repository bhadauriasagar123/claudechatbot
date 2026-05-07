namespace ClaudeChatbot.Application.DTOs.Conversations;

public record ConversationDto(
    Guid Id,
    string Title,
    string Model,
    string? SystemPrompt,
    DateTime CreatedAt,
    DateTime? UpdatedAt,
    int MessageCount);
