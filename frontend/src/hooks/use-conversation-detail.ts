"use client";

import { useCallback, useEffect, useState } from "react";

import { conversationsApi } from "@/lib/api";
import { ApiError } from "@/lib/api-client";
import { isPersistedConversationId } from "@/lib/conversation-ids";
import { useChatStore } from "@/store/chat-store";

/**
 * Loads (and caches in the store) the messages for a conversation.
 * Selecting a conversation triggers a fetch unless we already have it.
 */
export function useConversationDetail(conversationId: string | null) {
  const messages = useChatStore((s) =>
    isPersistedConversationId(conversationId)
      ? s.messagesById[conversationId] ?? null
      : null,
  );
  const isLoading = useChatStore((s) => s.isLoadingMessages);
  const setMessagesFromDetail = useChatStore((s) => s.setMessagesFromDetail);
  const setLoading = useChatStore((s) => s.setLoading);

  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (id: string, force = false) => {
      if (!force && useChatStore.getState().messagesById[id]) return;
      setLoading("messages", true);
      setError(null);
      try {
        const detail = await conversationsApi.getById(id);
        setMessagesFromDetail(detail);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Failed to load conversation");
      } finally {
        setLoading("messages", false);
      }
    },
    [setMessagesFromDetail, setLoading],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isPersistedConversationId(conversationId)) void load(conversationId);
  }, [conversationId, load]);

  return {
    messages,
    isLoading,
    error,
    reload: () =>
      isPersistedConversationId(conversationId)
        ? load(conversationId, true)
        : Promise.resolve(),
  };
}
