export type ChatRole = "user" | "assistant";

export type MessageUsage = {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
} | null;

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: string;
  model: string | null;
  usage: MessageUsage;
  responseTimeMs: number | null;
};

export type ChatStatus = "idle" | "loading" | "error";