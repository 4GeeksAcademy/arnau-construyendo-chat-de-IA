# Plan de implementación — Chatbot con estadísticas

Este plan organiza el trabajo en fases incrementales. Cada fase debe revisarse antes de avanzar a la siguiente. La implementación detallada se guiará por [`spec.md`](./spec.md), el contexto general de [`context.md`](../../context.md) y las referencias visuales [`referencia-visual/design.md`](./referencia-visual/design.md) y [`referencia-visual/index.html`](./referencia-visual/index.html).

## Fase 1 — Preparación y decisiones

**Objetivo:** confirmar los datos necesarios para comenzar sin suposiciones que afecten la integración.

**Actividades:**
- Revisar el estado inicial del proyecto Next.js, App Router, TypeScript y Tailwind.
- Confirmar el modelo de Groq que se utilizará o definir cómo se configurará un identificador admitido por Groq.
- Comprobar que `.env.local` está ignorado por Git y que el secreto se denomina `GROQ_API_KEY`.
- Confirmar el contrato actual de Groq Chat Completions, incluidos el formato de mensajes, el modelo y la estructura de `usage`.
- Identificar los criterios obligatorios de `spec.md` frente a elementos visuales opcionales.

**Criterio de salida:** modelo/configuración y campos de uso comprendidos; ninguna clave secreta incluida en documentación versionable o código cliente.

## Fase 2 — Estructura visual y componentes base

**Objetivo:** construir la interfaz estática y adaptable antes de conectar la API.

**Actividades:**
- Crear la composición general: encabezado, chat, historial, compositor y panel de estadísticas.
- Separar componentes React según responsabilidades (por ejemplo, mensaje, lista de mensajes, formulario y métricas).
- Aplicar Tailwind CSS para recrear la dirección visual de las referencias: bloques pixelados, paneles biselados, paleta tierra/piedra, acentos verde/oro/cian y tipografías con alternativas.
- Preparar estados iniciales vacíos y valores de estadísticas en cero.
- Revisar el diseño en anchos móviles y de escritorio.

**Criterio de salida:** interfaz navegable y responsive, sin integración todavía, con estructura alineada al prototipo visual.

## Fase 3 — Estado de conversación e interacción

**Objetivo:** permitir redactar, enviar y representar mensajes en la interfaz.

**Actividades:**
- Definir tipos TypeScript para mensajes y estado de conversación.
- Gestionar mensajes, borrador, carga y error mediante estado React (`useState`).
- Implementar envío por botón y teclado (Enter para enviar, Shift+Enter para nueva línea, respetando composición IME).
- Rechazar mensajes vacíos y evitar envíos duplicados mientras hay una solicitud activa.
- Mostrar mensajes usuario/asistente diferenciados y un indicador de actividad accesible.

**Criterio de salida:** el flujo de interacción puede probarse con respuestas simuladas sin confundir mensajes de usuario y asistente ni bloquear la interfaz.

## Fase 4 — Endpoint seguro e integración con Groq

**Objetivo:** conectar el chat con el modelo elegido manteniendo la API key en el servidor.

**Actividades:**
- Crear una Route Handler de Next.js para recibir la conversación desde el cliente.
- Validar método, roles, contenido y tamaño razonable de la entrada.
- Leer `GROQ_API_KEY` exclusivamente del entorno servidor (`.env.local` en desarrollo).
- Usar `fetch` y `async/await` para llamar a Groq con `Authorization: Bearer ...`, `Content-Type: application/json`, modelo configurado y contexto de mensajes.
- Verificar códigos HTTP, interpretar la respuesta y normalizar contenido, modelo y `usage` sin exponer secretos.
- Traducir fallos de configuración, red, HTTP o formato a errores controlados y legibles.

**Criterio de salida:** un mensaje enviado desde la UI recibe una respuesta real; la clave no aparece en el navegador, las respuestas ni logs expuestos.

## Fase 5 — Métricas exactas de uso

**Objetivo:** mostrar y acumular datos de tokens reportados por Groq.

**Actividades:**
- Validar los campos de `usage` recibidos y asociarlos con la respuesta/turno correspondiente.
- Actualizar tokens de prompt/entrada, completado/salida y el total acumulado sin sumar dos veces.
- Mostrar al menos una métrica adicional, preferiblemente el modelo real utilizado o el tiempo de respuesta claramente identificado como medición local.
- Diferenciar “sin datos de uso” de un valor real cero; no estimar ni inventar consumo.
- Si se implementa gráfico o visualización por turno, derivarla de los datos registrados.
- No mostrar coste monetario como cifra oficial sin tarifa y fórmula verificables.

**Criterio de salida:** los contadores corresponden a los datos de cada respuesta válida, el total cuadra con entrada + salida y una respuesta fallida no incrementa el consumo.

## Fase 6 — Persistencia de sesión

**Objetivo:** restaurar historial y métricas al volver a cargar la página.

**Actividades:**
- Definir una estructura versionada para persistir historial y uso por turno (o valores acumulados verificables).
- Cargar desde `localStorage` con `useEffect`, validar datos y manejar almacenamiento ausente, corrupto o incompatible.
- Coordinar hidratación y guardado para no sobrescribir una sesión válida con valores iniciales vacíos.
- Guardar cambios confirmados y mantener estadísticas precisas después de una recarga.
- Implementar “Borrar conversación” para reiniciar estado y eliminar la entrada persistida.
- Confirmar que no se persisten la API key ni otros secretos.

**Criterio de salida:** después de recargar se recuperan mensajes y totales; después de borrar, una recarga continúa mostrando una sesión vacía.

## Fase 7 — Accesibilidad, responsive y acabado visual

**Objetivo:** completar los requisitos de calidad y acercar la interfaz al sistema visual de referencia.

**Actividades:**
- Revisar etiquetas, foco visible, navegación por teclado y anuncios de historial/carga/error.
- Añadir texto alternativo/etiquetas accesibles a gráficos y ocultar elementos puramente decorativos a tecnologías de asistencia.
- Verificar contraste y legibilidad de fuentes pixeladas, mensajes largos y estadísticas.
- Respetar `prefers-reduced-motion`; aplicar movimiento escalonado solo cuando sea apropiado.
- Ajustar layout móvil/escritorio, scroll del historial y acceso al compositor.

**Criterio de salida:** interfaz usable con teclado y en móvil/escritorio, sin depender solo del color y con movimiento reducido respetado.

## Fase 8 — Verificación de aceptación y entrega

**Objetivo:** comprobar el comportamiento integrado frente a los criterios de `spec.md`.

**Actividades:**
- Validar manualmente envío de varios turnos y que el historial completo se envíe al endpoint.
- Comprobar errores de API key ausente, respuesta no exitosa y fallo de red sin filtrar secretos.
- Comparar contadores UI con `usage` de respuestas y verificar persistencia, restauración y borrado.
- Revisar que `.env.local` siga ignorado por Git y que la API key solo esté en el servidor.
- Probar tamaños de pantalla, estados de carga/error, navegación por teclado y movimiento reducido.
- Resolver únicamente defectos relacionados con los criterios acordados y documentar limitaciones conocidas.

**Criterio de salida:** se satisfacen los criterios de aceptación aplicables de `spec.md`; limitaciones del modelo/proveedor quedan documentadas.

## Dependencias y orden

Las fases se realizan en orden: la integración real depende del contrato de datos/modelo definido en la fase 1; las métricas dependen de la integración de la fase 4; la persistencia debe conservar los datos de uso de la fase 5; la verificación final cubre el sistema integrado.
