"use client";

import { useRef, useState } from "react";
import { ChatComposer } from "./ChatComposer";
import { MessageHistory } from "./MessageHistory";
import { StatsPanel } from "./StatsPanel";
import type { ChatMessage, ChatStatus } from "./types";

export function ChatInterface() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const requestInProgress = useRef(false);

  async function sendMessage() {
    const content = draft.trim();
    if (!content || requestInProgress.current) return;

    requestInProgress.current = true;
    setStatus("loading");
    setError(null);
    setDraft("");
    setMessages((current) => [...current, {
      id: crypto.randomUUID(), role: "user", content,
      timestamp: new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }),
      model: null, usage: null,
    }]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, { role: "user", content }].map(({ role, content: messageContent }) => ({
            role,
            content: messageContent,
          })),
        }),
      });
      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        throw new Error("El servidor devolvió una respuesta no válida.");
      }
      if (!response.ok) {
        const message = payload && typeof payload === "object" && "error" in payload
          && typeof payload.error === "string"
          ? payload.error
          : "No se pudo completar la solicitud. Inténtalo de nuevo.";
        throw new Error(message);
      }
      if (!payload || typeof payload !== "object" || !("content" in payload)
        || typeof payload.content !== "string" || !payload.content.trim()) {
        throw new Error("El servidor devolvió una respuesta sin contenido.");
      }
      const result = payload as { content: string; model?: unknown; usage?: ChatMessage["usage"] };
      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: result.content,
        timestamp: new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }),
        model: typeof result.model === "string" ? result.model : null,
        usage: result.usage ?? null,
      };
      setMessages((current) => [...current, assistantMessage]);
      setStatus("idle");
    } catch (cause) {
      setStatus("error");
      setError(cause instanceof Error ? cause.message : "No se pudo completar la solicitud. Inténtalo de nuevo.");
    } finally {
      requestInProgress.current = false;
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar pixel-panel">
        <div>
          <p className="eyebrow">CRAFTCHAT // TOKEN MINER</p>
          <h1 className="pixel-heading">CraftChat</h1>
          <p className="topbar-subtitle">Tu estación de conversación con IA</p>
        </div>
        <div className="connection-status" aria-label="Interfaz lista">
          <span className="status-dot" aria-hidden="true" />
          <span>{status === "loading" ? "CONECTANDO" : "CHAT DISPONIBLE"}</span>
        </div>
      </header>

      <div className="workspace-grid">
        <section className="chat-panel pixel-panel" aria-labelledby="chat-heading">
          <div className="section-heading">
            <h2 id="chat-heading" className="pixel-label">CHAT</h2>
            <span className="session-badge">{status === "loading" ? "EN CURSO" : "SESIÓN ACTIVA"}</span>
          </div>
          <MessageHistory messages={messages} />
          {error && <p className="chat-error" role="alert">{error}</p>}
          <ChatComposer value={draft} onChange={setDraft} onSend={sendMessage} disabled={status === "loading"} />
        </section>
        <StatsPanel messages={messages} />
      </div>
      <footer className="page-footer">UN BLOQUE A LA VEZ · RESPUESTAS Y USO REPORTADOS POR EL MODELO</footer>
    </main>
  );
}
