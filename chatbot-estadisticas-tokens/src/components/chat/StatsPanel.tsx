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
        <p className="usage-note">{knownUsage.length ? "Uso reportado por respuestas disponibles." : "Uso no disponible: la demo no estima tokens."}</p>
      </section>
      <section className="stats-section session-card">
        <h3 className="pixel-label">SESIÓN ACTUAL</h3>
        <div className="total-row"><span>TOTAL DE TOKENS</span><strong>{totalTokens}</strong></div>
        <div className="xp-track" role="img" aria-label={`Progreso de tokens: ${totalTokens}`}><span /></div>
        <p className="session-caption">{latestModel ? `Modelo: ${latestModel}.` : "Modelo no disponible."} {knownUsage.length ? "Totales basados en uso reportado." : "Uso no disponible en las respuestas."}</p>
      </section>
      <section className="stats-section">
        <h3 className="pixel-label">POR MENSAJE</h3>
        <div className="chart-empty" role="img" aria-label="Aún no hay datos por mensaje">
          <span aria-hidden="true">▥</span>
          <p>Sin datos todavía</p>
        </div>
      </section>
      <div className="stats-legend"><span><i className="legend-cyan" /> Entrada</span><span><i className="legend-gold" /> Salida</span></div>
    </aside>
  );
}
