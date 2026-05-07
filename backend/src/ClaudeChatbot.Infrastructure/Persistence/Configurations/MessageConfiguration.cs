using ClaudeChatbot.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ClaudeChatbot.Infrastructure.Persistence.Configurations;

public class MessageConfiguration : IEntityTypeConfiguration<Message>
{
    public void Configure(EntityTypeBuilder<Message> b)
    {
        b.ToTable("messages");
        b.HasKey(x => x.Id);

        b.Property(x => x.Content).IsRequired();
        b.Property(x => x.Role).HasConversion<int>().IsRequired();
        b.Property(x => x.ConversationId).IsRequired();
        b.Property(x => x.CreatedAt).IsRequired();

        b.HasIndex(x => new { x.ConversationId, x.CreatedAt });
    }
}
