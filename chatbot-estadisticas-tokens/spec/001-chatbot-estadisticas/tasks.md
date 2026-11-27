# Tareas de implementación — Chatbot con estadísticas

Marca una tarea como completada solo cuando el agente haya realizado el cambio y verificado el resultado indicado. Mantén las casillas en formato Markdown: `[ ]` pendiente y `[x]` completada. Este listado sigue [`plan.md`](./plan.md) y sus criterios se contrastan con [`spec.md`](./spec.md).

## Fase 1 — Preparación y decisiones

- [ ] Revisar `package.json`, configuración de Next.js, TypeScript, Tailwind y estructura App Router; registrar cualquier incompatibilidad encontrada.
- [ ] Consultar el catálogo/documentación vigente de modelos de Groq y definir cómo se establece un identificador admitido; verificar que la API no se invoque sin modelo explícito.
- [ ] Verificar que `.env.local` está excluido por `.gitignore` mediante `git check-ignore` y confirmar que el nombre de variable acordado es `GROQ_API_KEY`, sin mostrar ni registrar su valor.
- [ ] Verificar con documentación o respuesta de muestra de Groq el esquema de solicitud/respuesta de Chat Completions y los nombres/unidades de `usage`; registrar campos normalizados usados por el proyecto.
- [ ] Crear una lista de comprobación de requisitos obligatorios frente a opciones visuales; no incluir como obligatorios coste, corazones o niveles sin fórmula definida.

## Fase 2 — Estructura visual y componentes base

- [ ] Implementar el layout base con encabezado, panel de chat, historial, compositor y panel de estadísticas de acuerdo con `referencia-visual/index.html`.
- [ ] Separar la interfaz en componentes React identificables para mensajes, historial, formulario de composición y métricas; verificar que los componentes reciben props tipadas.
- [ ] Aplicar Tailwind/CSS para las superficies pixeladas, biseles, paleta tierra/piedra, acentos de roles y tipografías de referencia con fallback.
- [ ] Implementar estado visual vacío con valores iniciales de métricas en cero y textos que permitan entender cómo empezar.
- [ ] Revisar visualmente el layout en un viewport móvil y otro de escritorio; confirmar que el panel lateral se apila en móvil y el compositor permanece accesible.

## Fase 3 — Estado de conversación e interacción

- [ ] Definir tipos TypeScript para mensajes (`user`/`assistant`), uso por turno, modelo, marcas de tiempo y estado cuando corresponda.
- [ ] Implementar estado React para mensajes, borrador, carga, error y datos de métricas; comprobar que actualizar el estado actualiza la vista.
- [ ] Implementar envío mediante botón y teclado; comprobar Enter envía, Shift+Enter añade salto de línea y la composición IME no dispara un envío prematuro.
- [ ] Impedir el envío de contenido vacío o solo espacios y evitar envíos duplicados durante una solicitud.
- [ ] Renderizar mensajes de usuario y asistente con alineación/estilos distintos y metadatos legibles.
- [ ] Mostrar indicador de “pensando…” durante la espera y restablecer la disponibilidad del formulario al finalizar el flujo, incluido el de error.

## Fase 4 — Endpoint seguro e integración con Groq

- [ ] Crear una Route Handler de Next.js para recibir solicitudes del cliente y devolver una respuesta JSON normalizada.
- [ ] Validar en el servidor el JSON de entrada, el modelo permitido/configurado, los roles admitidos, el contenido y límites razonables de tamaño/cantidad de mensajes.
- [ ] Leer `GROQ_API_KEY` exclusivamente en el código de servidor y devolver un error controlado cuando falte; verificar que no se usa ningún nombre `NEXT_PUBLIC_*` para el secreto.
- [ ] Enviar la petición a Groq mediante `fetch` con método POST, `Authorization: Bearer ...`, `Content-Type: application/json`, modelo explícito y mensajes en orden cronológico.
- [ ] Comprobar `response.ok` y procesar el cuerpo de éxito solo tras validar formato y contenido; normalizar texto de respuesta, modelo y `usage` disponibles.
- [ ] Manejar estados HTTP no exitosos, red, JSON inválido y respuesta sin contenido, traduciendo cada caso a un mensaje seguro y legible.
- [ ] Verificar que la respuesta interna, el HTML y el bundle cliente no contienen la clave; comprobar que no se registran credenciales en logs.
- [ ] Conectar el formulario con el endpoint interno y verificar manualmente una conversación real de al menos dos turnos, confirmando que el historial anterior se incluye en el segundo turno.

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
