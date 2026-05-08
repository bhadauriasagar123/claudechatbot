/** Matches `Guid.Empty` serialized from the API (e.g. error stream chunks). */
export const NIL_UUID = "00000000-0000-0000-0000-000000000000";

export function isPersistedConversationId(
  id: string | null | undefined,
): id is string {
  if (id == null || id === "") return false;
  return id.toLowerCase() !== NIL_UUID;
}
