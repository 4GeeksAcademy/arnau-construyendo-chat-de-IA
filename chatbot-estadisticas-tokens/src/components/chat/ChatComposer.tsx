type ChatComposerProps = {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  disabled: boolean;
};

export function ChatComposer({ value, onChange, onSend, disabled }: ChatComposerProps) {
  return (
    <form className="composer" onSubmit={(event) => { event.preventDefault(); onSend(); }}>
      <label className="sr-only" htmlFor="chat-message">Escribe tu mensaje</label>
      <textarea
        id="chat-message"
        aria-describedby="composer-hint"
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            onSend();
          }
        }}
        placeholder="Escribe tu mensaje aquí..."
        rows={2}
        disabled={disabled}
      />
      <button className="pixel-button" type="submit" disabled={disabled}>
        <span aria-hidden="true">➤</span> ENVIAR
      </button>
      {disabled && <p className="composer-status" role="status" aria-live="polite">Esperando respuesta del asistente…</p>}
      <p id="composer-hint" className="composer-hint">Enter para enviar · Shift + Enter para nueva línea</p>
    </form>
  );
}
