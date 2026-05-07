import type { MessageDto } from "./chat";

export interface ConversationDto {
  id: string;
  title: string;
  model: string;
  systemPrompt?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  messageCount: number;
}

export interface ConversationDetailDto {
  id: string;
  title: string;
  model: string;
  systemPrompt?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  messages: MessageDto[];
}

export interface CreateConversationRequest {
  title: string;
  model?: string | null;
  systemPrompt?: string | null;
}

export interface UpdateConversationRequest {
  title: string;
}
