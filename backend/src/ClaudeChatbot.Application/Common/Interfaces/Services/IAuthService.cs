using ClaudeChatbot.Application.DTOs.Auth;

namespace ClaudeChatbot.Application.Common.Interfaces.Services;

public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken ct = default);

    Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken ct = default);

    Task<UserDto> GetCurrentUserAsync(Guid userId, CancellationToken ct = default);
}
