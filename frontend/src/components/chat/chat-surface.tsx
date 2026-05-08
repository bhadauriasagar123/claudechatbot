"use client";

import * as React from "react";
import { Loader2, Menu, MoreVertical, Pencil } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChatInput } from "@/components/chat/chat-input";
import { EmptyState } from "@/components/chat/empty-state";
import { MessageList } from "@/components/chat/message-list";
import { ModelPicker } from "@/components/chat/model-picker";
import {
  useAuth,
  useChatStream,
  useConversationDetail,
  useConversations,
} from "@/hooks";
import { isPersistedConversationId } from "@/lib/conversation-ids";
import { useChatStore } from "@/store/chat-store";
import { findModel, DEFAULT_MODEL_ID } from "@/lib/models";

interface ChatSurfaceProps {
  onOpenSidebar?: () => void;
}

export function ChatSurface({ onOpenSidebar }: ChatSurfaceProps) {
  const { user } = useAuth();
  const currentId = useChatStore((s) => s.currentConversationId);
  const activeConversationId = isPersistedConversationId(currentId)
    ? currentId
    : null;
  const conversations = useChatStore((s) => s.conversations);
  const { messages, isLoading, error: detailError } =
    useConversationDetail(activeConversationId);
  const { update } = useConversations(false);

  const { send, cancel, isStreaming } = useChatStream();

  const conversation = activeConversationId
    ? conversations.find((c) => c.id === activeConversationId) ?? null
    : null;

  // Model is derived state: default to the current conversation's model
  // (or DEFAULT_MODEL_ID for a new chat) unless the user has explicitly
  // overridden it for *this* conversation. Scoping the override to the
  // conversation id automatically resets the picker when threads switch
  // — no useEffect / setState required.
  const [override, setOverride] = React.useState<{
    conversationId: string | null;
    model: string;
  } | null>(null);

  const baseModel = conversation?.model ?? DEFAULT_MODEL_ID;
  const overrideActive =
    override !== null && override.conversationId === (conversation?.id ?? null);
  const model = overrideActive ? override.model : baseModel;

  const setModel = (next: string) =>
    setOverride({ conversationId: conversation?.id ?? null, model: next });

  const handleSend = (content: string) => {
    void send(content, { model });
  };

  const handleRename = async () => {
    if (!conversation) return;
    const next = window.prompt("Conversation title:", conversation.title);
    if (!next) return;
    try {
      await update(conversation.id, { title: next.trim() });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to rename");
    }
  };

  const userInitial = (user?.displayName ?? user?.email ?? "U")
    .trim()
    .charAt(0)
    .toUpperCase();

  const showEmpty =
    !activeConversationId &&
    (messages?.length ?? 0) === 0 &&
    !isStreaming;

  return (
    <section className="flex h-full min-w-0 flex-1 flex-col bg-background">
      {/* Header */}
      <header className="flex h-14 items-center gap-2 border-b border-border px-4 sm:px-6">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Open sidebar"
          className="lg:hidden"
          onClick={onOpenSidebar}
        >
          <Menu className="h-4 w-4" />
        </Button>

        <div className="min-w-0 flex-1">
          {conversation ? (
            <h1 className="truncate text-sm font-medium text-foreground">
              {conversation.title}
            </h1>
          ) : (
            <h1 className="text-sm font-medium text-muted-foreground">New chat</h1>
          )}
          {conversation ? (
            <p className="truncate text-xs text-muted-foreground">
              {findModel(conversation.model).label}
            </p>
          ) : null}
        </div>

        <ModelPicker value={model} onChange={setModel} disabled={isStreaming} />

        {conversation ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Conversation menu">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onSelect={() => void handleRename()}>
                <Pencil className="h-3.5 w-3.5" />
                Rename
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </header>

      {/* Body */}
      {detailError ? (
        <div className="m-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
          {detailError}
        </div>
      ) : null}

      {showEmpty ? (
        <EmptyState onPick={(prompt) => handleSend(prompt)} />
      ) : isLoading && !messages ? (
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <MessageList
          messages={messages ?? []}
          isLoading={isLoading}
          userInitial={userInitial}
        />
      )}

      <ChatInput
        onSubmit={handleSend}
        onCancel={cancel}
        isStreaming={isStreaming}
      />
    </section>
  );
}
