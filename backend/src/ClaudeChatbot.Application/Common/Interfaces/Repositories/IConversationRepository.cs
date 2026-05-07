using ClaudeChatbot.Domain.Entities;

namespace ClaudeChatbot.Application.Common.Interfaces.Repositories;

public interface IConversationRepository
{
    Task<Conversation?> GetByIdAsync(Guid id, Guid userId, CancellationToken ct = default);

    Task<Conversation?> GetByIdWithMessagesAsync(Guid id, Guid userId, CancellationToken ct = default);

    Task<IReadOnlyList<Conversation>> ListByUserAsync(
        Guid userId,
        int page,
        int pageSize,
        CancellationToken ct = default);

    Task<int> CountByUserAsync(Guid userId, CancellationToken ct = default);

    Task AddAsync(Conversation conversation, CancellationToken ct = default);

    void Update(Conversation conversation);

    void Remove(Conversation conversation);
}
