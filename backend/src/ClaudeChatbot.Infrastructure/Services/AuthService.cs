using ClaudeChatbot.Application.Common.Exceptions;
using ClaudeChatbot.Application.Common.Interfaces.Services;
using ClaudeChatbot.Application.DTOs.Auth;
using ClaudeChatbot.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;

namespace ClaudeChatbot.Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly IJwtTokenService _jwt;

    public AuthService(UserManager<ApplicationUser> userManager, IJwtTokenService jwt)
    {
        _userManager = userManager;
        _jwt = jwt;
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken ct = default)
    {
        var existing = await _userManager.FindByEmailAsync(request.Email);
        if (existing is not null)
            throw new ValidationException("An account with that email already exists.");

        var user = new ApplicationUser
        {
            Id = Guid.NewGuid(),
            Email = request.Email,
            UserName = request.Email,
            DisplayName = request.DisplayName,
            EmailConfirmed = true
        };

        var result = await _userManager.CreateAsync(user, request.Password);
        if (!result.Succeeded)
        {
            var errors = result.Errors.Select(e => e.Description).ToArray();
            throw new ValidationException(errors);
        }

        return BuildResponse(user);
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken ct = default)
    {
        var user = await _userManager.FindByEmailAsync(request.Email)
            ?? throw new UnauthorizedException("Invalid email or password.");

        var ok = await _userManager.CheckPasswordAsync(user, request.Password);
        if (!ok)
            throw new UnauthorizedException("Invalid email or password.");

        return BuildResponse(user);
    }

    public async Task<UserDto> GetCurrentUserAsync(Guid userId, CancellationToken ct = default)
    {
        var user = await _userManager.FindByIdAsync(userId.ToString())
            ?? throw new NotFoundException(nameof(ApplicationUser), userId);

        return new UserDto(user.Id, user.Email ?? string.Empty, user.DisplayName);
    }

    private AuthResponse BuildResponse(ApplicationUser user)
    {
        var (token, expires) = _jwt.CreateToken(user.Id, user.Email ?? string.Empty, user.DisplayName);
        return new AuthResponse(
            token,
            expires,
            new UserDto(user.Id, user.Email ?? string.Empty, user.DisplayName));
    }
}
