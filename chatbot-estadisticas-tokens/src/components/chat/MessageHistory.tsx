import type { ChatMessage } from "./types";

type MessageHistoryProps = {
  messages?: ChatMessage[];
};

export function MessageHistory({ messages = [] }: MessageHistoryProps) {
  if (messages.length === 0) {
    return (
      <div className="message-history dark-slot" role="log" aria-live="polite" aria-relevant="additions" aria-atomic="false" aria-label="Historial de conversación">
        <div className="empty-state">
          <div className="empty-cube" aria-hidden="true">✦</div>
          <h3>¡Bienvenido, explorador!</h3>
          <p>Escribe un mensaje abajo para iniciar tu aventura. Aquí aparecerá la conversación.</p>
          <span className="empty-hint">TU PRIMER MENSAJE TE ESPERA</span>
        </div>
      </div>
    );
  }

  return (
    <div className="message-history dark-slot" role="log" aria-live="polite" aria-relevant="additions" aria-atomic="false" aria-label="Historial de conversación">
      {messages.map((message) => (
        <article className={`message-row ${message.role}`} key={message.id}>
          <div className={`avatar ${message.role === "user" ? "steve" : "bot"}`} aria-hidden="true" />
          <div className="message-content">
            <div className="message-meta">
              <strong>{message.role === "user" ? "TÚ" : "CRAFTBOT"}</strong>
              <time>{message.timestamp}</time>
              <span>{message.role === "assistant"
                ? message.usage
                  ? `${message.usage.totalTokens} tk${typeof message.responseTimeMs === "number" ? ` · ${message.responseTimeMs} ms local` : ""}`
                  : "uso no disponible"
                : "mensaje enviado"}</span>
            </div>
            <p className="message-bubble dark-slot">{message.content}</p>
          </div>
        </article>
      ))}
      {messages.some((message) => message.role === "user") && messages[messages.length - 1]?.role === "user" && (
        <div className="message-row assistant" role="status" aria-live="polite" aria-label="CraftBot está pensando">
          <div className="avatar bot" aria-hidden="true" />
          <div className="message-bubble dark-slot thinking-indicator">CRAFTBOT ESTÁ PENSANDO<span aria-hidden="true">...</span></div>
        </div>
      )}
    </div>
  );
}
