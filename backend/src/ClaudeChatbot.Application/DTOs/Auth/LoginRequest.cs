using System.ComponentModel.DataAnnotations;

namespace ClaudeChatbot.Application.DTOs.Auth;

public record LoginRequest
{
    [Required, EmailAddress, MaxLength(256)]
    public required string Email { get; init; }

    [Required, MinLength(8), MaxLength(128)]
    public required string Password { get; init; }
}
