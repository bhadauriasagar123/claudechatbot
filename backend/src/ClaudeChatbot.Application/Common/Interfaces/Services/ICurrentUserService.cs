namespace ClaudeChatbot.Application.Common.Interfaces.Services;

public interface ICurrentUserService
{
    Guid? UserId { get; }

    string? Email { get; }

    bool IsAuthenticated { get; }

    Guid GetRequiredUserId();
}
