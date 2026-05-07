using ClaudeChatbot.Application.Common.Interfaces.Repositories;
using ClaudeChatbot.Domain.Entities;
using ClaudeChatbot.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace ClaudeChatbot.Infrastructure.Repositories;

public class MessageRepository : IMessageRepository
{
    private readonly ApplicationDbContext _db;

    public MessageRepository(ApplicationDbContext db) => _db = db;

    public async Task AddAsync(Message message, CancellationToken ct = default) =>
        await _db.Messages.AddAsync(message, ct);

    public async Task<IReadOnlyList<Message>> GetRecentAsync(
        Guid conversationId,
        int take,
        CancellationToken ct = default)
    {
        var rows = await _db.Messages
            .AsNoTracking()
            .Where(m => m.ConversationId == conversationId)
            .OrderByDescending(m => m.CreatedAt)
            .Take(take)
            .ToListAsync(ct);

        rows.Reverse();
        return rows;
    }
}
