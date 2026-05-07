using ClaudeChatbot.Application.DTOs.Chat;

namespace ClaudeChatbot.Application.DTOs.Conversations;

public record ConversationDetailDto(
    Guid Id,
    string Title,
    string Model,
    string? SystemPrompt,
    DateTime CreatedAt,
    DateTime? UpdatedAt,
    IReadOnlyList<MessageDto> Messages);
