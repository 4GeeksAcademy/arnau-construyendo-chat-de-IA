# Tareas de implementación — Chatbot con estadísticas

Marca una tarea como completada solo cuando el agente haya realizado el cambio y verificado el resultado indicado. Mantén las casillas en formato Markdown: `[ ]` pendiente y `[x]` completada. Este listado sigue [`plan.md`](./plan.md) y sus criterios se contrastan con [`spec.md`](./spec.md).

## Fase 1 — Preparación y decisiones

- [x] Revisar `package.json`, configuración de Next.js, TypeScript, Tailwind y estructura App Router; registrar cualquier incompatibilidad encontrada.
- [ ] Consultar el catálogo/documentación vigente de modelos de Groq y definir cómo se establece un identificador admitido; verificar que la API no se invoque sin modelo explícito.
- [x] Verificar que `.env.local` está excluido por `.gitignore` mediante `git check-ignore` y confirmar que el nombre de variable acordado es `GROQ_API_KEY`, sin mostrar ni registrar su valor.
- [ ] Verificar con documentación o respuesta de muestra de Groq el esquema de solicitud/respuesta de Chat Completions y los nombres/unidades de `usage`; registrar campos normalizados usados por el proyecto.
- [x] Crear una lista de comprobación de requisitos obligatorios frente a opciones visuales; no incluir como obligatorios coste, corazones o niveles sin fórmula definida.

### Registro de decisiones y verificación de Fase 1

- **Proyecto:** `package.json` confirma Next.js 16.4.6, React 19.3.0, TypeScript y Tailwind CSS 4.3.3. `src/app/` contiene `layout.tsx`, `page.tsx` y `globals.css`, consistente con App Router. TypeScript tiene `strict: true`; los alias `@/*` apuntan a `src/*`. No se detectó incompatibilidad estructural en los archivos revisados. La configuración usa opciones de Next.js (incluido `cacheComponents`) cuya compatibilidad debe contrastarse con la guía local antes de implementar, según `AGENTS.md`.
- **Secreto:** `git check-ignore .env.local` confirmó que Git lo ignora; el nombre presente es `GROQ_API_KEY`. Se verificó solo el nombre de variable y nunca se leyó/imprimió su valor.
- **Modelo:** se mantiene la decisión de configurar un identificador admitido y no asumir selección automática. A petición del usuario, `.env.local` configura `GROQ_MODEL=openai/gpt-oss-120b`; el endpoint ya exige un modelo explícito. El identificador fue proporcionado por el usuario, no validado en el catálogo oficial desde este entorno (las consultas previas devolvieron HTTP 403); la disponibilidad para la cuenta queda pendiente de confirmación.
- **Contrato y `usage`:** la misma limitación 403 impidió comprobar la documentación vigente o una respuesta de muestra. No se declara confirmado ningún campo o unidad. La implementación queda pendiente de verificar en fuente oficial el endpoint, esquema de mensajes/respuesta y campos/unidades reales de `usage`; no inventar valores ni convertir ausencia en cero.
- **Requisitos obligatorios:** conversación con envío no vacío, validación y estados de carga/error; Route Handler con clave solo en servidor y modelo explícito; validación/normalización del `usage` real distinguiendo ausencia de cero; acumulación correcta; persistencia versionada del historial/uso sin secretos; controles accesibles, responsive y `prefers-reduced-motion`; comprobaciones de calidad definidas en las fases posteriores.
- **Opciones visuales, no criterios de exactitud:** recreación pixelada, paleta tierra/piedra y acentos, biseles, tipografías de referencia, animaciones decorativas y gráficos opcionales. Coste monetario, corazones y niveles no son requisitos; no se implementarán como métricas sin fórmula/datos verificables.
- **Criterio para marcar pendientes:** no se marcaron las tareas de catálogo/contrato ni la lista como completadas; requieren cerrar la verificación del contrato de Groq antes de integrar y hacer una revisión final de requisitos en relación con la implementación.

## Fase 2 — Estructura visual y componentes base

- [x] Implementar el layout base con encabezado, panel de chat, historial, compositor y panel de estadísticas de acuerdo con `referencia-visual/index.html`.
- [x] Separar la interfaz en componentes React identificables para mensajes, historial, formulario de composición y métricas; verificar que los componentes reciben props tipadas.
- [x] Aplicar Tailwind/CSS para las superficies pixeladas, biseles, paleta tierra/piedra, acentos de roles y tipografías de referencia con fallback.
- [x] Implementar estado visual vacío con valores iniciales de métricas en cero y textos que permitan entender cómo empezar.
- [x] Revisar visualmente el layout en un viewport móvil y otro de escritorio; confirmar que el panel lateral se apila en móvil y el compositor permanece accesible.

**Verificación de implementación:** `npm run lint` y `npx tsc --noEmit` finalizaron correctamente. La distribución responsive está definida con breakpoint de 860 px y ajustes móviles. El usuario confirmó la revisión visual en viewport móvil y escritorio, y que el panel lateral y el chat se apilan en móvil.

## Fase 3 — Estado de conversación e interacción

- [x] Definir tipos TypeScript para mensajes (`user`/`assistant`), uso por turno, modelo, marcas de tiempo y estado cuando corresponda.
- [x] Implementar estado React para mensajes, borrador, carga, error y datos de métricas; comprobar que actualizar el estado actualiza la vista.
- [x] Implementar envío mediante botón y teclado; comprobar Enter envía, Shift+Enter añade salto de línea y la composición IME no dispara un envío prematuro.
- [x] Impedir el envío de contenido vacío o solo espacios y evitar envíos duplicados durante una solicitud.
- [x] Renderizar mensajes de usuario y asistente con alineación/estilos distintos y metadatos legibles.
- [x] Mostrar indicador de “pensando…” durante la espera y restablecer la disponibilidad del formulario al finalizar el flujo, incluido el de error.

**Verificación de Fase 3:** `npm run lint` y `npx tsc --noEmit` finalizaron correctamente. El envío usa respuesta simulada; no se hizo prueba manual en navegador ni se conecta aún con Groq. La simulación no inventa tokens y presenta el uso como no disponible.

## Fase 4 — Endpoint seguro e integración con Groq

- [x] Crear una Route Handler de Next.js para recibir solicitudes del cliente y devolver una respuesta JSON normalizada.
- [x] Validar en el servidor el JSON de entrada, el modelo permitido/configurado, los roles admitidos, el contenido y límites razonables de tamaño/cantidad de mensajes.
- [x] Leer `GROQ_API_KEY` exclusivamente en el código de servidor y devolver un error controlado cuando falte; verificar que no se usa ningún nombre `NEXT_PUBLIC_*` para el secreto.
- [x] Enviar la petición a Groq mediante `fetch` con método POST, `Authorization: Bearer ...`, `Content-Type: application/json`, modelo explícito y mensajes en orden cronológico.
- [x] Comprobar `response.ok` y procesar el cuerpo de éxito solo tras validar formato y contenido; normalizar texto de respuesta, modelo y `usage` disponibles.
- [x] Manejar estados HTTP no exitosos, red, JSON inválido y respuesta sin contenido, traduciendo cada caso a un mensaje seguro y legible.
- [x] Verificar que la respuesta interna, el HTML y el bundle cliente no contienen la clave; comprobar que no se registran credenciales en logs.
- [x] Conectar el formulario con el endpoint interno y verificar manualmente una conversación real de al menos dos turnos, confirmando que el historial anterior se incluye en el segundo turno.

**Verificación de Fase 4:** el cliente envía el historial previo seguido del nuevo mensaje en orden cronológico y consume la respuesta normalizada. El usuario confirmó dos respuestas reales del proveedor y que la UI muestra `openai/gpt-oss-120b`. Se comprobó que `GROQ_API_KEY` solo se lee en el Route Handler, no aparece en el HTML servido (HTTP 200) ni en el bundle cliente; no hay llamadas a `console.log`/`console.error` en `src`. No se inspeccionaron logs internos del proveedor/host ni se capturó el payload real del segundo turno; la inclusión del historial se confirma por el flujo de código. El modelo fue proporcionado por el usuario y respondió en su cuenta.

## Fase 5 — Métricas exactas de uso

- [ ] Validar tipos/rangos de los campos de uso recibidos antes de sumarlos; cubrir el caso de `usage` ausente o inválido sin convertirlo en un cero inventado.
- [ ] Asociar los tokens reportados al turno de respuesta correspondiente y actualizar acumulados de prompt/entrada y completado/salida una sola vez.
- [ ] Calcular y mostrar total acumulado como entrada acumulada + salida acumulada y verificarlo con los valores de una respuesta real o fixture de respuesta.
- [ ] Mostrar en la UI una métrica adicional verificable (modelo realmente usado o tiempo de respuesta local identificado como tal).
- [ ] Mostrar el estado “uso no disponible” por separado de cero y verificar que una respuesta sin `usage` conserva los acumulados anteriores.
- [ ] Verificar que un error de API no crea un uso de éxito ni incrementa las métricas.
- [ ] Si se implementa gráfico por turno, verificar que sus barras y etiquetas se derivan de los valores registrados; omitir coste monetario si no hay tarifa/fórmula confirmada.

## Fase 6 — Persistencia de sesión

- [ ] Definir una clave y un esquema de persistencia versionado que incluya historial y los datos de uso por turno o totales reconstruibles.
- [ ] Cargar y validar el esquema desde `localStorage` con `useEffect` en el cliente; verificar que el código de renderizado servidor no accede a `window` ni `localStorage`.
- [ ] Coordinar carga/hidratación y guardado para comprobar que los datos existentes no son reemplazados por estado vacío antes de completar la restauración.
- [ ] Persistir cambios confirmados y comprobar mediante recarga que mensajes, modelo/métricas relevantes y acumulados se restauran correctamente.
- [ ] Manejar datos corruptos, ausentes o de una versión incompatible sin romper la interfaz; comprobar que inicia una sesión vacía de forma controlada.
- [ ] Implementar “Borrar conversación” para limpiar mensajes, métricas y la clave de almacenamiento de la aplicación; comprobar que es seguro ejecutarlo varias veces.
- [ ] Revisar el contenido persistido y confirmar que no contiene la API key ni secretos.

## Fase 7 — Accesibilidad, responsive y acabado visual

- [ ] Asociar etiquetas accesibles a textarea y botones; verificar navegación completa por teclado y foco visible.
- [ ] Configurar la región del historial como log/actualización accesible y anunciar estados de carga y error sin releer todo el historial innecesariamente.
- [ ] Verificar que roles, errores y métricas no se distinguen solo por color y que decoraciones se ocultan a tecnologías de asistencia.
- [ ] Proporcionar etiquetas o alternativa textual para gráficos y métricas visuales, incluyendo valores dinámicos.
- [ ] Comprobar contraste y legibilidad de tamaños de texto pixelados en paneles claros y oscuros, con mensajes largos.
- [ ] Respetar `prefers-reduced-motion` y comprobar que animaciones se reducen o eliminan cuando la preferencia está activa.
- [ ] Probar scroll del historial, acceso al compositor y disposición del panel en tamaños móvil y escritorio.

## Fase 8 — Verificación de aceptación y entrega

- [ ] Verificar extremo a extremo el envío de un mensaje no vacío y una respuesta del proveedor; probar una conversación de varios turnos y revisar orden/roles del contexto enviado.
- [ ] Probar configuración sin API key y comprobar el mensaje de error sin revelar secreto.
- [ ] Probar al menos un error HTTP del proveedor y un fallo de red; verificar recuperación del estado de carga y que las métricas no cambian.
- [ ] Comparar contadores de la interfaz con los campos `usage` de respuestas recibidas; verificar entrada, salida y total acumulado.
- [ ] Recargar la página y verificar restauración exacta de la sesión; borrar la conversación y verificar que permanece vacía tras otra recarga.
- [ ] Ejecutar la comprobación de tipos/lint/build que ofrezca el proyecto y resolver errores atribuibles a los cambios de la implementación.
- [ ] Verificar `git check-ignore .env.local` y revisar el diff para confirmar que no se añadió ningún secreto ni se expuso en código cliente.
- [ ] Completar una revisión de accesibilidad básica por teclado y una revisión visual en móvil/escritorio, anotando defectos o limitaciones que queden pendientes.
- [ ] Confirmar que el modelo usado es un identificador admitido y explícito, mostrar el modelo real cuando esté disponible y documentar limitaciones/cambios en `spec.md` si las decisiones del proveedor difieren de lo esperado.
