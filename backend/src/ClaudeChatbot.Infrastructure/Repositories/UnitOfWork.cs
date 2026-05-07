using ClaudeChatbot.Application.Common.Interfaces.Repositories;
using ClaudeChatbot.Infrastructure.Persistence;

namespace ClaudeChatbot.Infrastructure.Repositories;

public class UnitOfWork : IUnitOfWork
{
    private readonly ApplicationDbContext _db;

    public UnitOfWork(ApplicationDbContext db) => _db = db;

    public Task<int> SaveChangesAsync(CancellationToken ct = default) =>
        _db.SaveChangesAsync(ct);
}
