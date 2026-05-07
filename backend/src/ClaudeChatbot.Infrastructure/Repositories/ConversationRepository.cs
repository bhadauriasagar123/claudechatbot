using ClaudeChatbot.Application.Common.Interfaces.Repositories;
using ClaudeChatbot.Domain.Entities;
using ClaudeChatbot.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace ClaudeChatbot.Infrastructure.Repositories;

public class ConversationRepository : IConversationRepository
{
    private readonly ApplicationDbContext _db;

    public ConversationRepository(ApplicationDbContext db) => _db = db;

    public Task<Conversation?> GetByIdAsync(Guid id, Guid userId, CancellationToken ct = default) =>
        _db.Conversations
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId, ct);

    public Task<Conversation?> GetByIdWithMessagesAsync(Guid id, Guid userId, CancellationToken ct = default) =>
        _db.Conversations
            .Include(c => c.Messages.OrderBy(m => m.CreatedAt))
            .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId, ct);

    public async Task<IReadOnlyList<Conversation>> ListByUserAsync(
        Guid userId,
        int page,
        int pageSize,
        CancellationToken ct = default)
    {
        var skip = Math.Max(0, (page - 1) * pageSize);
        return await _db.Conversations
            .AsNoTracking()
            .Where(c => c.UserId == userId)
            .OrderByDescending(c => c.UpdatedAt ?? c.CreatedAt)
            .Skip(skip)
            .Take(pageSize)
            .ToListAsync(ct);
    }

    public Task<int> CountByUserAsync(Guid userId, CancellationToken ct = default) =>
        _db.Conversations.CountAsync(c => c.UserId == userId, ct);

    public async Task AddAsync(Conversation conversation, CancellationToken ct = default) =>
        await _db.Conversations.AddAsync(conversation, ct);

    public void Update(Conversation conversation) => _db.Conversations.Update(conversation);

    public void Remove(Conversation conversation) => _db.Conversations.Remove(conversation);
}
