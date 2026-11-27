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
      {disabled && <p className="composer-status" role="status">Preparando respuesta de demostración…</p>}
      <p className="composer-hint">ENTER PARA ENVIAR · SHIFT + ENTER PARA NUEVA LÍNEA</p>
    </form>
  );
}
