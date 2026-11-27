import type { ChatMessage, MessageUsage } from "./types";

export const CHAT_SESSION_STORAGE_KEY = "craftchat.session.v1";
const SESSION_VERSION = 1;
const MAX_STORED_MESSAGES = 2_000;
const MAX_STORED_CONTENT_LENGTH = 20_000;

type StoredSession = {
  version: typeof SESSION_VERSION;
  messages: ChatMessage[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isUsage(value: unknown): value is MessageUsage {
  if (value === null) return true;
  if (!isRecord(value)) return false;
  const { promptTokens, completionTokens, totalTokens } = value;
  return [promptTokens, completionTokens, totalTokens].every(
    (count) => Number.isSafeInteger(count) && Number(count) >= 0,
  ) && (promptTokens as number) + (completionTokens as number) === totalTokens;
}

function isChatMessage(value: unknown): value is ChatMessage {
  if (!isRecord(value)) return false;
  const role = value.role;
  return typeof value.id === "string"
    && value.id.length > 0
    && (role === "user" || role === "assistant")
    && typeof value.content === "string"
    && value.content.length <= MAX_STORED_CONTENT_LENGTH
    && typeof value.timestamp === "string"
    && (typeof value.model === "string" || value.model === null)
    && isUsage(value.usage)
    && (typeof value.responseTimeMs === "number"
      ? Number.isFinite(value.responseTimeMs) && value.responseTimeMs >= 0
      : value.responseTimeMs === null);
}

export function parseStoredSession(value: unknown): ChatMessage[] | null {
  if (!isRecord(value) || value.version !== SESSION_VERSION || !Array.isArray(value.messages)) {
    return null;
  }
  if (value.messages.length > MAX_STORED_MESSAGES || !value.messages.every(isChatMessage)) {
    return null;
  }
  return value.messages;
}

export function serializeSession(messages: ChatMessage[]): string {
  const session: StoredSession = { version: SESSION_VERSION, messages };
  return JSON.stringify(session);
}

export function readStoredSession(): ChatMessage[] {
  try {
    const raw = window.localStorage.getItem(CHAT_SESSION_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return parseStoredSession(parsed) ?? [];
  } catch {
    return [];
  }
}

export function writeStoredSession(messages: ChatMessage[]): void {
  try {
    window.localStorage.setItem(CHAT_SESSION_STORAGE_KEY, serializeSession(messages));
  } catch {
    // Storage can be unavailable or full; the in-memory chat remains usable.
  }
}

export function removeStoredSession(): void {
  try {
    window.localStorage.removeItem(CHAT_SESSION_STORAGE_KEY);
  } catch {
    // Keep the UI usable when browser storage is unavailable.
  }
}
