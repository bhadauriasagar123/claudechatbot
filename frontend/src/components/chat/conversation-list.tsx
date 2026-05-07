"use client";

import * as React from "react";
import { Loader2, MessageSquare, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useConversations } from "@/hooks";
import { useChatStore } from "@/store/chat-store";
import { cn } from "@/lib/utils";

interface ConversationListProps {
  onSelect?: (id: string) => void;
}

export function ConversationList({ onSelect }: ConversationListProps) {
  const { conversations, isLoading, error, refresh, update, remove } = useConversations();
  const currentId = useChatStore((s) => s.currentConversationId);
  const select = useChatStore((s) => s.selectConversation);

  const handleSelect = (id: string) => {
    select(id);
    onSelect?.(id);
  };

  const handleRename = async (id: string) => {
    const next = window.prompt("New conversation title:");
    if (!next) return;
    try {
      await update(id, { title: next.trim() });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to rename");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this conversation? This cannot be undone.")) return;
    try {
      await remove(id);
      toast.success("Conversation deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  if (isLoading && conversations.length === 0) {
    return (
      <div className="flex items-center justify-center py-6">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error && conversations.length === 0) {
    return (
      <div className="px-3 py-3 text-xs text-destructive">
        <p>{error}</p>
        <button
          onClick={() => void refresh()}
          className="mt-1 text-foreground/80 underline-offset-2 hover:underline"
        >
          Retry
        </button>
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="px-3 py-6 text-center">
        <p className="text-xs text-muted-foreground">
          Your conversations will appear here.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-0.5">
      {conversations.map((c) => {
        const isActive = c.id === currentId;
        return (
          <li key={c.id}>
            <div
              className={cn(
                "group flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm",
                "transition-colors",
                isActive
                  ? "bg-card-muted text-foreground"
                  : "text-muted-foreground hover:bg-card-muted hover:text-foreground",
              )}
            >
              <button
                type="button"
                onClick={() => handleSelect(c.id)}
                className="flex min-w-0 flex-1 items-center gap-2 text-left"
              >
                <MessageSquare className="h-3.5 w-3.5 shrink-0 opacity-70" />
                <span className="truncate">{c.title}</span>
              </button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Conversation actions"
                    className={cn(
                      "rounded-md p-1 text-muted-foreground opacity-0 transition-opacity",
                      "hover:bg-background hover:text-foreground",
                      "group-hover:opacity-100 data-[state=open]:opacity-100",
                      isActive && "opacity-100",
                    )}
                  >
                    <MoreHorizontal className="h-3.5 w-3.5" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuItem onSelect={() => void handleRename(c.id)}>
                    <Pencil className="h-3.5 w-3.5" />
                    Rename
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => void handleDelete(c.id)}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
