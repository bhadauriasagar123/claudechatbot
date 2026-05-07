using ClaudeChatbot.Domain.Entities;

namespace ClaudeChatbot.Application.Common.Interfaces.Repositories;

public interface IMessageRepository
{
    Task AddAsync(Message message, CancellationToken ct = default);

    Task<IReadOnlyList<Message>> GetRecentAsync(Guid conversationId, int take, CancellationToken ct = default);
}
