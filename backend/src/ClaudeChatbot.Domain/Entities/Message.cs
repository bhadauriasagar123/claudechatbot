using ClaudeChatbot.Domain.Common;
using ClaudeChatbot.Domain.Enums;

namespace ClaudeChatbot.Domain.Entities;

public class Message : BaseEntity
{
    public required Guid ConversationId { get; set; }

    public required MessageRole Role { get; set; }

    public required string Content { get; set; }

    public int? PromptTokens { get; set; }

    public int? CompletionTokens { get; set; }

    public Conversation? Conversation { get; set; }
}
