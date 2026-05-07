"use client";

import * as React from "react";
import Link from "next/link";
import { LogOut, Plus } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/theme-toggle";
import { ConversationList } from "@/components/chat/conversation-list";
import { useAuth } from "@/hooks";
import { useChatStore } from "@/store/chat-store";
import { cn } from "@/lib/utils";

interface ChatSidebarProps {
  onClose?: () => void;
  className?: string;
}

export function ChatSidebar({ onClose, className }: ChatSidebarProps) {
  const { user, logout } = useAuth();
  const select = useChatStore((s) => s.selectConversation);

  const handleNewChat = () => {
    select(null);
    onClose?.();
  };

  const handleLogout = () => {
    logout();
    toast.success("Signed out");
  };

  const initial = (user?.displayName ?? user?.email ?? "U")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <aside
      className={cn(
        "flex h-full w-72 flex-col border-r border-border bg-card",
        className,
      )}
    >
      <div className="flex items-center justify-between px-4 pt-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight"
        >
          <span className="grid h-7 w-7 place-items-center rounded-md bg-foreground text-background text-[11px] font-bold">
            C
          </span>
          <span>Claude Chatbot</span>
        </Link>
        <ThemeToggle />
      </div>

      <div className="px-3 py-3">
        <Button
          variant="primary"
          size="md"
          className="w-full justify-start"
          onClick={handleNewChat}
        >
          <Plus className="h-4 w-4" />
          New chat
        </Button>
      </div>

      <Separator />

      <div className="flex-1 overflow-y-auto px-2 py-2">
        <p className="px-2 pt-1 pb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Recent
        </p>
        <ConversationList onSelect={onClose} />
      </div>

      <Separator />

      <div className="flex items-center gap-3 px-3 py-3">
        <Avatar className="h-8 w-8">
          <AvatarFallback className="text-[11px]">{initial}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium leading-tight">
            {user?.displayName ?? "—"}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {user?.email ?? ""}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Sign out"
          onClick={handleLogout}
          className="h-8 w-8"
        >
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </aside>
  );
}
