"use client";

import { useCallback, useRef } from "react";

import { streamChat } from "@/lib/api/chat";
import { conversationsApi } from "@/lib/api/conversations";
import { ApiError } from "@/lib/api-client";
import { isPersistedConversationId } from "@/lib/conversation-ids";
import { buildLocalUserMessage, useChatStore } from "@/store/chat-store";
import { useAuthStore } from "@/store/auth-store";
import { MessageRole, type MessageDto } from "@/types/chat";

export interface SendOptions {
  /** Optional override for the conversation's default model. */
  model?: string;
}

export interface UseChatStreamReturn {
  isStreaming: boolean;
  streamingBuffer: string;
  streamingConversationId: string | null;
  streamError: string | null;
  send: (content: string, opts?: SendOptions) => Promise<void>;
  cancel: () => void;
}

/**
 * Drives a single in-flight streaming response.
 *
 * The current chat surface only ever has one stream in flight at a time —
 * if `send` is called while another stream is active, the previous request
 * is aborted and the new one takes over.
 */
export function useChatStream(): UseChatStreamReturn {
  const isStreaming = useChatStore((s) => s.isStreaming);
  const streamingBuffer = useChatStore((s) => s.streamingBuffer);
  const streamingConversationId = useChatStore((s) => s.streamingConversationId);
  const streamError = useChatStore((s) => s.streamError);

  const startStreaming = useChatStore((s) => s.startStreaming);
  const setStreamingConversation = useChatStore((s) => s.setStreamingConversation);
  const setStreamingAssistantId = useChatStore((s) => s.setStreamingAssistantId);
  const appendStreamingDelta = useChatStore((s) => s.appendStreamingDelta);
  const finishStreaming = useChatStore((s) => s.finishStreaming);
  const failStreaming = useChatStore((s) => s.failStreaming);
  const cancelStreaming = useChatStore((s) => s.cancelStreaming);
  const upsertConversation = useChatStore((s) => s.upsertConversation);
  const setConversations = useChatStore((s) => s.setConversations);

  const abortRef = useRef<AbortController | null>(null);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    cancelStreaming();
  }, [cancelStreaming]);

  const send = useCallback(
    async (content: string, opts: SendOptions = {}) => {
      const trimmed = content.trim();
      if (!trimmed) return;

      // Abort any prior in-flight stream first.
      abortRef.current?.abort();

      const rawId = useChatStore.getState().currentConversationId ?? null;
      const conversationId = isPersistedConversationId(rawId) ? rawId : null;
      const wasNewConversation = conversationId === null;

      const localUserMessage = buildLocalUserMessage(conversationId, trimmed);
      startStreaming({ conversationId, localUserMessage });

      const controller = new AbortController();
      abortRef.current = controller;

      let resolvedConversationId = conversationId;
      let resolvedAssistantId: string | null = null;
      let buffer = "";

      try {
        for await (const chunk of streamChat(
          {
            conversationId: conversationId ?? null,
            content: trimmed,
            model: opts.model ?? null,
          },
          {
            token: useAuthStore.getState().accessToken,
            signal: controller.signal,
          },
        )) {
          if (
            isPersistedConversationId(chunk.conversationId) &&
            chunk.conversationId !== resolvedConversationId
          ) {
            resolvedConversationId = chunk.conversationId;
            setStreamingConversation(chunk.conversationId);
          }

          switch (chunk.type) {
            case "user.persisted":
              // Server confirmed the user message; we already appended a local copy.
              break;

            case "assistant.start":
              if (chunk.messageId) {
                resolvedAssistantId = chunk.messageId;
                setStreamingAssistantId(chunk.messageId);
              }
              break;

            case "assistant.delta":
              if (chunk.delta) {
                buffer += chunk.delta;
                appendStreamingDelta(chunk.delta);
              }
              break;

            case "assistant.done":
              // Final marker — we'll commit below.
              break;

            case "error":
              throw new ApiError(500, chunk.error ?? "Streaming error");
          }
        }

        if (!resolvedConversationId) {
          throw new ApiError(500, "Stream ended without a conversation id");
        }

        const assistantMessage: MessageDto = {
          id: resolvedAssistantId ?? crypto.randomUUID(),
          conversationId: resolvedConversationId,
          role: MessageRole.Assistant,
          content: buffer,
          createdAt: new Date().toISOString(),
          promptTokens: null,
          completionTokens: null,
        };

        finishStreaming(assistantMessage);

        // Sync the sidebar list:
        //   - For a brand-new conversation, the list has no entry at all.
        //   - For an existing one, `updatedAt` and `messageCount` changed, so
        //     it should bubble to the top.
        // A list refresh is a single round-trip and authoritative.
        void conversationsApi
          .list(1, 50)
          .then((page) => setConversations(page.items))
          .catch(() => {
            if (wasNewConversation && resolvedConversationId) {
              // Best-effort optimistic upsert as a fallback so the new
              // conversation still appears in the sidebar.
              upsertConversation({
                id: resolvedConversationId,
                title:
                  trimmed.length <= 60 ? trimmed : trimmed.slice(0, 57) + "...",
                model: opts.model ?? "gpt-4o-mini",
                systemPrompt: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                messageCount: 2,
              });
            }
          });
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        const message =
          err instanceof ApiError
            ? err.message
            : (err as Error)?.message ?? "Streaming failed";
        failStreaming(message);
      } finally {
        abortRef.current = null;
      }
    },
    [
      startStreaming,
      setStreamingConversation,
      setStreamingAssistantId,
      appendStreamingDelta,
      finishStreaming,
      failStreaming,
      upsertConversation,
      setConversations,
    ],
  );

  return {
    isStreaming,
    streamingBuffer,
    streamingConversationId,
    streamError,
    send,
    cancel,
  };
}
