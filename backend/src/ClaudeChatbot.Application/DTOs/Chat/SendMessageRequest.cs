using System.ComponentModel.DataAnnotations;

namespace ClaudeChatbot.Application.DTOs.Chat;

public record SendMessageRequest
{
    public Guid? ConversationId { get; init; }

    [Required, MinLength(1), MaxLength(8000)]
    public required string Content { get; init; }

    [MaxLength(64)]
    public string? Model { get; init; }
}
