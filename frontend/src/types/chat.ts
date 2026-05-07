/**
 * Mirrors ClaudeChatbot.Domain.Enums.MessageRole.
 *
 * The backend uses System.Text.Json's default enum serializer which emits
 * numeric values (System=0, User=1, Assistant=2). We mirror that here.
 */
export const MessageRole = {
  System: 0,
  User: 1,
  Assistant: 2,
} as const;

export type MessageRole = (typeof MessageRole)[keyof typeof MessageRole];

export function roleLabel(role: MessageRole): "system" | "user" | "assistant" {
  switch (role) {
    case MessageRole.System: return "system";
    case MessageRole.User: return "user";
    case MessageRole.Assistant: return "assistant";
  }
}

export interface MessageDto {
  id: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  createdAt: string; // ISO timestamp
  promptTokens?: number | null;
  completionTokens?: number | null;
}

export interface SendMessageRequest {
  conversationId?: string | null;
  content: string;
  model?: string | null;
}

/**
 * Server-sent event payload emitted by /api/chat/stream.
 * `type` is one of:
 *   - "user.persisted"   -> server stored the user message (messageId is the user msg id)
 *   - "assistant.start"  -> assistant message begins (messageId reserved)
 *   - "assistant.delta"  -> partial token in `delta`
 *   - "assistant.done"   -> assistant message persisted
 *   - "error"            -> stream-level error in `error`
 */
export type ChatStreamChunkType =
  | "user.persisted"
  | "assistant.start"
  | "assistant.delta"
  | "assistant.done"
  | "error";

export interface ChatStreamChunk {
  conversationId: string;
  messageId: string | null;
  type: ChatStreamChunkType;
  delta?: string | null;
  error?: string | null;
}
