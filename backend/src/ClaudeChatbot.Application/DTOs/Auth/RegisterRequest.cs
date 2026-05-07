using System.ComponentModel.DataAnnotations;

namespace ClaudeChatbot.Application.DTOs.Auth;

public record RegisterRequest
{
    [Required, EmailAddress, MaxLength(256)]
    public required string Email { get; init; }

    [Required, MinLength(2), MaxLength(64)]
    public required string DisplayName { get; init; }

    [Required, MinLength(8), MaxLength(128)]
    public required string Password { get; init; }
}
