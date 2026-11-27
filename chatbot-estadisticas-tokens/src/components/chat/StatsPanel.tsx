import type { ChatMessage } from "./types";

type MetricSlotProps = { label: string; value: string; accent?: "cyan" | "gold" | "green" };

function MetricSlot({ label, value, accent }: MetricSlotProps) {
  return (
    <div className="metric-slot">
      <span>{label}</span>
      <strong className={accent ? `accent-${accent}` : undefined}>{value}</strong>
    </div>
  );
}

type StatsPanelProps = { messages: ChatMessage[] };

export function StatsPanel({ messages }: StatsPanelProps) {
  const userCount = messages.filter((message) => message.role === "user").length;
  const knownUsage = messages.filter((message) => message.role === "assistant" && message.usage !== null);
  const latestModel = [...messages].reverse().find((message) => message.role === "assistant" && message.model)?.model;
  const latestAssistant = [...messages].reverse().find((message) => message.role === "assistant");
  const latestResponseTime = latestAssistant?.responseTimeMs;
  const promptTokens = knownUsage.reduce((sum, message) => sum + (message.usage?.promptTokens ?? 0), 0);
  const completionTokens = knownUsage.reduce((sum, message) => sum + (message.usage?.completionTokens ?? 0), 0);
  const totalTokens = promptTokens + completionTokens;
  return (
    <aside className="stats-panel pixel-panel" aria-labelledby="stats-heading">
      <div className="section-heading">
        <h2 id="stats-heading" className="pixel-label">ESTADÍSTICAS</h2>
        <span className="stats-icon" aria-hidden="true">▦</span>
      </div>
      <section className="stats-section" aria-label="Resumen de uso">
        <h3 className="pixel-label">CONSUMO</h3>
        <div className="metrics-grid">
          <MetricSlot label="ENTRADA" value={knownUsage.length ? `${promptTokens} tk` : "—"} accent="cyan" />
          <MetricSlot label="SALIDA" value={knownUsage.length ? `${completionTokens} tk` : "—"} accent="gold" />
          <MetricSlot label="MENSAJES" value={String(userCount)} />
          <MetricSlot label="MEDIA / MSG" value={knownUsage.length ? `${Math.round(totalTokens / knownUsage.length)} tk` : "—"} />
        </div>
        <p className="usage-note" role="status" aria-live="polite">{latestAssistant
          ? latestAssistant.usage
            ? "Uso reportado por respuestas disponibles."
            : "Uso no disponible en la última respuesta; los acumulados anteriores se conservan."
          : "Uso no disponible: aún no hay una respuesta con métricas."}</p>
      </section>
      <section className="stats-section session-card">
        <h3 className="pixel-label">SESIÓN ACTUAL</h3>
        <div className="total-row" aria-label={`Total acumulado: ${totalTokens} tokens`}><span>TOTAL DE TOKENS</span><strong aria-hidden="true">{totalTokens}</strong></div>
        <p className="session-caption">El total equivale a entrada acumulada más salida acumulada.</p>
        <div className="xp-track" role="img" aria-label={`Visualización decorativa del total de tokens: ${totalTokens}`}><span /></div>
        <p className="session-caption">{latestModel ? `Modelo: ${latestModel}.` : "Modelo no disponible."} {typeof latestResponseTime === "number" ? `Tiempo local: ${latestResponseTime} ms.` : "Tiempo local no disponible."}</p>
      </section>
      <section className="stats-section">
        <h3 className="pixel-label">POR MENSAJE</h3>
        {knownUsage.length > 0 ? (
          <ol className="per-message-list" aria-label="Tokens reportados por respuesta del asistente">
            {knownUsage.map((message, index) => (
              <li className="per-message-item" key={message.id}>
                <span className="per-message-title">Respuesta {index + 1}</span>
                <span className="per-message-value accent-cyan">Entrada: {message.usage!.promptTokens} tk</span>
                <span className="per-message-value accent-gold">Salida: {message.usage!.completionTokens} tk</span>
                <strong>Total: {message.usage!.totalTokens} tk</strong>
              </li>
            ))}
          </ol>
        ) : (
          <div className="chart-empty">
            <span aria-hidden="true">▥</span>
            <p>Sin datos todavía</p>
          </div>
        )}
      </section>
      <div className="stats-legend"><span><i className="legend-cyan" /> Entrada</span><span><i className="legend-gold" /> Salida</span></div>
    </aside>
  );
}
