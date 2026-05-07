using ClaudeChatbot.Domain.Enums;

namespace ClaudeChatbot.Application.DTOs.Chat;

public record MessageDto(
    Guid Id,
    Guid ConversationId,
    MessageRole Role,
    string Content,
    DateTime CreatedAt,
    int? PromptTokens,
    int? CompletionTokens);
