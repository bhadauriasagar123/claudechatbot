"use client";

import { useCallback, useEffect, useState } from "react";

import { conversationsApi } from "@/lib/api";
import { ApiError } from "@/lib/api-client";
import { useChatStore } from "@/store/chat-store";
import type {
  CreateConversationRequest,
  UpdateConversationRequest,
} from "@/types/conversations";

export function useConversations(autoLoad = true) {
  const conversations = useChatStore((s) => s.conversations);
  const isLoading = useChatStore((s) => s.isLoadingConversations);
  const setConversations = useChatStore((s) => s.setConversations);
  const upsert = useChatStore((s) => s.upsertConversation);
  const removeFromStore = useChatStore((s) => s.removeConversation);
  const setLoading = useChatStore((s) => s.setLoading);

  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading("conversations", true);
    setError(null);
    try {
      const result = await conversationsApi.list(1, 50);
      setConversations(result.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load conversations");
    } finally {
      setLoading("conversations", false);
    }
  }, [setConversations, setLoading]);

  const create = useCallback(
    async (req: CreateConversationRequest) => {
      const created = await conversationsApi.create(req);
      upsert(created);
      return created;
    },
    [upsert],
  );

  const update = useCallback(
    async (id: string, req: UpdateConversationRequest) => {
      const updated = await conversationsApi.update(id, req);
      upsert(updated);
      return updated;
    },
    [upsert],
  );

  const remove = useCallback(
    async (id: string) => {
      await conversationsApi.remove(id);
      removeFromStore(id);
    },
    [removeFromStore],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (autoLoad) void refresh();
  }, [autoLoad, refresh]);

  return { conversations, isLoading, error, refresh, create, update, remove };
}
