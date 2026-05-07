import { config } from "../config";
import { openSseStream, readSse } from "../streaming";
import type { ChatStreamChunk, SendMessageRequest } from "@/types/chat";

/**
 * POSTs `/api/chat/stream` and yields parsed `ChatStreamChunk` events
 * as the assistant produces them.
 *
 * The async generator naturally lets the caller `break` to cancel — but
 * for an explicit cancel button you should pass an `AbortSignal`.
 */
export async function* streamChat(
  request: SendMessageRequest,
  opts: { token?: string | null; signal?: AbortSignal } = {},
): AsyncGenerator<ChatStreamChunk, void, void> {
  const response = await openSseStream<SendMessageRequest>(
    `${config.apiUrl}/api/chat/stream`,
    request,
    opts,
  );

  for await (const data of readSse(response, opts.signal)) {
    let chunk: ChatStreamChunk;
    try {
      chunk = JSON.parse(data) as ChatStreamChunk;
    } catch {
      continue; // Ignore malformed lines defensively
    }
    yield chunk;
  }
}
