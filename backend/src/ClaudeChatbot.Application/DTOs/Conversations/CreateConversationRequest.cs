using System.ComponentModel.DataAnnotations;

namespace ClaudeChatbot.Application.DTOs.Conversations;

public record CreateConversationRequest
{
    [Required, MinLength(1), MaxLength(200)]
    public required string Title { get; init; }

    [MaxLength(64)]
    public string? Model { get; init; }

    [MaxLength(4000)]
    public string? SystemPrompt { get; init; }
}
