"use client";

import * as React from "react";
import { Bot, User as UserIcon } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Markdown } from "@/components/chat/markdown";
import { MessageRole, type MessageDto } from "@/types/chat";
import { cn } from "@/lib/utils";

interface MessageBubbleProps {
  message: MessageDto | StreamingMessage;
  /** When true, renders the small "typing" cursor at the end of the content. */
  streaming?: boolean;
  userInitial?: string;
}

interface StreamingMessage {
  id: string;
  role: MessageRole;
  content: string;
}

export function MessageBubble({ message, streaming, userInitial }: MessageBubbleProps) {
  const isUser = message.role === MessageRole.User;
  const isAssistant = message.role === MessageRole.Assistant;
  const isSystem = message.role === MessageRole.System;

  if (isSystem) {
    return (
      <div className="mx-auto my-2 max-w-2xl rounded-md border border-dashed border-border bg-card-muted px-3 py-1.5 text-center text-xs text-muted-foreground">
        {message.content}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group flex w-full gap-3 px-4 py-5 sm:gap-4 sm:px-6 animate-fade-in",
        isUser ? "bg-transparent" : "bg-card-muted/40",
      )}
    >
      <Avatar
        className={cn(
          "mt-0.5 h-8 w-8 shrink-0 ring-1 ring-border",
          isAssistant && "bg-accent/10 ring-accent/30",
        )}
      >
        <AvatarFallback className={isAssistant ? "bg-accent/15 text-accent" : ""}>
          {isUser ? (
            userInitial ? (
              <span className="text-xs font-semibold">{userInitial}</span>
            ) : (
              <UserIcon className="h-4 w-4" />
            )
          ) : (
            <Bot className="h-4 w-4" />
          )}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {isUser ? "You" : "Assistant"}
        </p>

        {isUser ? (
          <p className="whitespace-pre-wrap text-[0.95rem] leading-7 text-foreground">
            {message.content}
            {streaming ? <BlinkingCursor /> : null}
          </p>
        ) : (
          <div>
            {message.content ? (
              <Markdown>{message.content}</Markdown>
            ) : streaming ? (
              <ThinkingDots />
            ) : null}
            {streaming && message.content ? <BlinkingCursor /> : null}
          </div>
        )}
      </div>
    </div>
  );
}

function BlinkingCursor() {
  return (
    <span
      aria-hidden="true"
      className="ml-0.5 inline-block h-[1.05em] w-[2px] -translate-y-[1px] bg-foreground align-middle animate-pulse-soft"
    />
  );
}

function ThinkingDots() {
  return (
    <div className="flex items-center gap-1.5 py-1.5" aria-label="Assistant is thinking">
      <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-muted-foreground" />
      <span
        className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-muted-foreground"
        style={{ animationDelay: "0.15s" }}
      />
      <span
        className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-muted-foreground"
        style={{ animationDelay: "0.3s" }}
      />
    </div>
  );
}
