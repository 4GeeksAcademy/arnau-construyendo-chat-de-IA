import type { ChatRole, MessageUsage } from "@/components/chat/types";

const GROQ_CHAT_COMPLETIONS_URL = "https://api.groq.com/openai/v1/chat/completions";
const MAX_MESSAGES = 30;
const MAX_CONTENT_LENGTH = 8_000;

type IncomingMessage = { role: ChatRole; content: string };

function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

function isIncomingMessage(value: unknown): value is IncomingMessage {
  if (!value || typeof value !== "object") return false;
  const message = value as Record<string, unknown>;
  return (message.role === "user" || message.role === "assistant")
    && typeof message.content === "string"
    && message.content.trim().length > 0
    && message.content.length <= MAX_CONTENT_LENGTH;
}

function parseUsage(value: unknown): MessageUsage {
  if (!value || typeof value !== "object") return null;
  const usage = value as Record<string, unknown>;
  const promptTokens = usage.prompt_tokens;
  const completionTokens = usage.completion_tokens;
  const totalTokens = usage.total_tokens;
  if (![promptTokens, completionTokens, totalTokens].every(
    (tokenCount) => Number.isSafeInteger(tokenCount) && Number(tokenCount) >= 0,
  )) return null;

  const normalizedPrompt = promptTokens as number;
  const normalizedCompletion = completionTokens as number;
  const normalizedTotal = totalTokens as number;
  if (normalizedPrompt + normalizedCompletion !== normalizedTotal) return null;

  return {
    promptTokens: normalizedPrompt,
    completionTokens: normalizedCompletion,
    totalTokens: normalizedTotal,
  };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("El cuerpo de la solicitud no contiene JSON válido.", 400);
  }

  if (!body || typeof body !== "object" || !Array.isArray((body as Record<string, unknown>).messages)) {
    return jsonError("La solicitud debe incluir una lista de mensajes.", 400);
  }
  const messages = (body as { messages: unknown[] }).messages;
  if (messages.length === 0 || messages.length > MAX_MESSAGES || !messages.every(isIncomingMessage)) {
    return jsonError(`Envía entre 1 y ${MAX_MESSAGES} mensajes válidos (máximo ${MAX_CONTENT_LENGTH} caracteres cada uno).`, 400);
  }

  const apiKey = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL?.trim();
  if (!apiKey || !model) {
    return jsonError("El servicio de chat no está configurado en el servidor.", 503);
  }

  let upstream: Response;
  try {
    upstream = await fetch(GROQ_CHAT_COMPLETIONS_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: messages.map(({ role, content }) => ({ role, content })),
      }),
    });
  } catch {
    return jsonError("No se pudo conectar con el servicio de chat. Inténtalo de nuevo.", 502);
  }

  if (!upstream.ok) {
    return jsonError("El servicio de chat no pudo completar la solicitud.", 502);
  }

  let responseBody: unknown;
  try {
    responseBody = await upstream.json();
  } catch {
    return jsonError("El servicio de chat devolvió una respuesta no válida.", 502);
  }
  if (!responseBody || typeof responseBody !== "object") {
    return jsonError("El servicio de chat devolvió una respuesta no válida.", 502);
  }

  const data = responseBody as Record<string, unknown>;
  const choices = data.choices;
  const firstChoice = Array.isArray(choices) ? choices[0] : null;
  const message = firstChoice && typeof firstChoice === "object"
    ? (firstChoice as Record<string, unknown>).message
    : null;
  const content = message && typeof message === "object"
    ? (message as Record<string, unknown>).content
    : null;
  if (typeof content !== "string" || content.trim().length === 0) {
    return jsonError("El servicio de chat devolvió una respuesta sin contenido.", 502);
  }

  return Response.json({
    content,
    model: typeof data.model === "string" ? data.model : model,
    usage: parseUsage(data.usage),
  });
}