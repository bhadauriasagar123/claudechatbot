using System.ComponentModel.DataAnnotations;

namespace ClaudeChatbot.Application.DTOs.Conversations;

public record UpdateConversationRequest
{
    [Required, MinLength(1), MaxLength(200)]
    public required string Title { get; init; }
}
