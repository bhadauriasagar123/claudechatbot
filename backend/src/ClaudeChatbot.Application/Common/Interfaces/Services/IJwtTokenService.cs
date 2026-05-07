namespace ClaudeChatbot.Application.Common.Interfaces.Services;

public interface IJwtTokenService
{
    (string Token, DateTime ExpiresAt) CreateToken(Guid userId, string email, string displayName);
}
