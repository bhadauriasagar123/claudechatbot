"use client";

import * as React from "react";

import { MessageBubble } from "@/components/chat/message-bubble";
import { useChatStore } from "@/store/chat-store";
import { MessageRole, type MessageDto } from "@/types/chat";

interface MessageListProps {
  messages: MessageDto[] | null;
  isLoading: boolean;
  userInitial?: string;
}

/**
 * Scrollable message log with auto-scroll-to-bottom behaviour.
 * Subscribes to the streaming buffer so the in-flight assistant reply
 * is appended live without re-rendering the whole list.
 */
export function MessageList({ messages, isLoading, userInitial }: MessageListProps) {
  const isStreaming = useChatStore((s) => s.isStreaming);
  const streamingBuffer = useChatStore((s) => s.streamingBuffer);
  const streamingAssistantId = useChatStore((s) => s.streamingAssistantId);
  const streamError = useChatStore((s) => s.streamError);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const stickToBottomRef = React.useRef(true);

  // Auto-stick to bottom unless the user has scrolled away from it.
  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    stickToBottomRef.current = distanceFromBottom < 80;
  };

  React.useEffect(() => {
    if (!stickToBottomRef.current) return;
    const el = containerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, streamingBuffer, isStreaming, streamError]);

  if (isLoading && !messages) {
    return (
      <div
        className="flex flex-1 items-center justify-center text-sm text-muted-foreground"
        role="status"
      >
        Loading conversation…
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="flex-1 divide-y divide-border/60 overflow-y-auto"
    >
      {(messages ?? []).map((m) => (
        <MessageBubble key={m.id} message={m} userInitial={userInitial} />
      ))}

      {isStreaming ? (
        <MessageBubble
          message={{
            id: streamingAssistantId ?? "streaming",
            role: MessageRole.Assistant,
            content: streamingBuffer,
          }}
          streaming
          userInitial={userInitial}
        />
      ) : null}

      {streamError ? (
        <div
          role="alert"
          className="mx-4 my-3 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
        >
          {streamError}
        </div>
      ) : null}
    </div>
  );
}
