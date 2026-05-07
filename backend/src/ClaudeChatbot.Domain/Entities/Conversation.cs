using ClaudeChatbot.Domain.Common;

namespace ClaudeChatbot.Domain.Entities;

public class Conversation : BaseEntity
{
    public required string Title { get; set; }

    public required Guid UserId { get; set; }

    public string? SystemPrompt { get; set; }

    public string Model { get; set; } = "gpt-4o-mini";

    public ICollection<Message> Messages { get; set; } = new List<Message>();
}
