"use client";

import { create } from "zustand";

import { NIL_UUID } from "@/lib/conversation-ids";
import type { ConversationDto, ConversationDetailDto } from "@/types/conversations";
import type { MessageDto, MessageRole } from "@/types/chat";
import { MessageRole as Role } from "@/types/chat";

/**
 * Lightweight in-memory store for the chat dashboard.
 *
 * - `conversations` is the sidebar list.
 * - `currentConversationId` selects which thread is open.
 * - `messagesById` is the per-thread message buffer (so switching threads
 *    is instant and we don't refetch unless asked).
 * - `streamingAssistantId` + `streamingBuffer` track an in-flight reply
 *    so the chat surface can render token-by-token.
 */
interface ChatState {
  // Data
  conversations: ConversationDto[];
  currentConversationId: string | null;
  messagesById: Record<string, MessageDto[]>;

  // Streaming
  streamingAssistantId: string | null;
  streamingConversationId: string | null;
  streamingBuffer: string;
  streamError: string | null;

  // Loading flags
  isLoadingConversations: boolean;
  isLoadingMessages: boolean;
  isStreaming: boolean;

  // Actions — pure state mutations; network calls live in hooks.
  setConversations: (items: ConversationDto[]) => void;
  upsertConversation: (c: ConversationDto) => void;
  removeConversation: (id: string) => void;
  selectConversation: (id: string | null) => void;
  setMessagesFromDetail: (detail: ConversationDetailDto) => void;
  appendMessage: (conversationId: string, message: MessageDto) => void;

  startStreaming: (args: { conversationId: string | null; localUserMessage: MessageDto }) => void;
  setStreamingConversation: (conversationId: string) => void;
  setStreamingAssistantId: (id: string) => void;
  appendStreamingDelta: (delta: string) => void;
  finishStreaming: (assistantMessage: MessageDto) => void;
  failStreaming: (error: string) => void;
  cancelStreaming: () => void;

  setLoading: (key: "conversations" | "messages", value: boolean) => void;
  reset: () => void;
}

const initial = {
  conversations: [] as ConversationDto[],
  currentConversationId: null as string | null,
  messagesById: {} as Record<string, MessageDto[]>,
  streamingAssistantId: null as string | null,
  streamingConversationId: null as string | null,
  streamingBuffer: "",
  streamError: null as string | null,
  isLoadingConversations: false,
  isLoadingMessages: false,
  isStreaming: false,
} as const;

export const useChatStore = create<ChatState>((set) => ({
  ...initial,

  setConversations: (items) => set({ conversations: items }),

  upsertConversation: (c) =>
    set((s) => {
      const exists = s.conversations.some((x) => x.id === c.id);
      const next = exists
        ? s.conversations.map((x) => (x.id === c.id ? c : x))
        : [c, ...s.conversations];
      return { conversations: next };
    }),

  removeConversation: (id) =>
    set((s) => {
      const rest = { ...s.messagesById };
      delete rest[id];
      return {
        conversations: s.conversations.filter((c) => c.id !== id),
        messagesById: rest,
        currentConversationId:
          s.currentConversationId === id ? null : s.currentConversationId,
      };
    }),

  selectConversation: (id) => set({ currentConversationId: id }),

  setMessagesFromDetail: (detail) =>
    set((s) => ({
      messagesById: { ...s.messagesById, [detail.id]: detail.messages },
    })),

  appendMessage: (conversationId, message) =>
    set((s) => {
      const existing = s.messagesById[conversationId] ?? [];
      return {
        messagesById: {
          ...s.messagesById,
          [conversationId]: [...existing, message],
        },
      };
    }),

  startStreaming: ({ conversationId, localUserMessage }) =>
    set((s) => {
      const cid = conversationId ?? "__pending__";
      const existing = s.messagesById[cid] ?? [];
      return {
        isStreaming: true,
        streamError: null,
        streamingBuffer: "",
        streamingAssistantId: null,
        streamingConversationId: conversationId,
        messagesById: {
          ...s.messagesById,
          [cid]: [...existing, localUserMessage],
        },
        currentConversationId: conversationId ?? s.currentConversationId,
      };
    }),

  setStreamingConversation: (conversationId) =>
    set({
      streamingConversationId: conversationId,
      currentConversationId: conversationId,
    }),

  setStreamingAssistantId: (id) => set({ streamingAssistantId: id }),

  appendStreamingDelta: (delta) =>
    set((s) => ({ streamingBuffer: s.streamingBuffer + delta })),

  finishStreaming: (assistantMessage) =>
    set((s) => {
      const cid = assistantMessage.conversationId;
      const existing = s.messagesById[cid] ?? [];
      return {
        isStreaming: false,
        streamingBuffer: "",
        streamingAssistantId: null,
        streamingConversationId: null,
        messagesById: {
          ...s.messagesById,
          [cid]: [...existing, assistantMessage],
        },
      };
    }),

  failStreaming: (error) =>
    set((s) => ({
      isStreaming: false,
      streamError: error,
      streamingBuffer: "",
      streamingAssistantId: null,
      streamingConversationId: null,
      // Error chunks use Guid.Empty; don't leave that id as the active thread.
      currentConversationId:
        s.currentConversationId?.toLowerCase() === NIL_UUID
          ? null
          : s.currentConversationId,
    })),

  cancelStreaming: () =>
    set({
      isStreaming: false,
      streamingBuffer: "",
      streamingAssistantId: null,
      streamingConversationId: null,
    }),

  setLoading: (key, value) =>
    set(
      key === "conversations"
        ? { isLoadingConversations: value }
        : { isLoadingMessages: value },
    ),

  reset: () => set({ ...initial }),
}));

/** Helpers consumed by hooks/components. */
export function buildLocalUserMessage(
  conversationId: string | null,
  content: string,
): MessageDto {
  return {
    id: crypto.randomUUID(),
    conversationId: conversationId ?? "__pending__",
    role: Role.User as MessageRole,
    content,
    createdAt: new Date().toISOString(),
    promptTokens: null,
    completionTokens: null,
  };
}
