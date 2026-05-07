export interface AiModel {
  /** OpenAI model id sent to the backend. */
  id: string;
  /** Human-readable label shown in the UI. */
  label: string;
  /** Short helper-text shown under the label in the picker. */
  description: string;
  /** Optional badge (e.g. "Default", "Fast"). */
  badge?: string;
}

export const AVAILABLE_MODELS: AiModel[] = [
  {
    id: "gpt-4o-mini",
    label: "GPT-4o mini",
    description: "Fast, low-cost. Best for everyday chat.",
    badge: "Default",
  },
  {
    id: "gpt-4o",
    label: "GPT-4o",
    description: "Most capable multimodal model.",
  },
  {
    id: "gpt-4-turbo",
    label: "GPT-4 Turbo",
    description: "Strong reasoning, larger context.",
  },
  {
    id: "gpt-3.5-turbo",
    label: "GPT-3.5 Turbo",
    description: "Legacy. Cheap and fast.",
  },
];

export const DEFAULT_MODEL_ID = AVAILABLE_MODELS[0].id;

export function findModel(id: string | null | undefined): AiModel {
  if (!id) return AVAILABLE_MODELS[0];
  return AVAILABLE_MODELS.find((m) => m.id === id) ?? AVAILABLE_MODELS[0];
}
