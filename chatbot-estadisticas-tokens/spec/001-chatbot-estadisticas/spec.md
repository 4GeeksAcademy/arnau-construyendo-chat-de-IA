# Especificación funcional y técnica — Chatbot con estadísticas de tokens

## 1. Propósito y alcance

Construir un prototipo web de chat en el que una persona pueda conversar con un modelo de IA servido por Groq, consultar el uso de tokens real informado por la API y recuperar su conversación tras recargar la página.

La aplicación utilizará TypeScript, Next.js con App Router, componentes React y Tailwind CSS. Las solicitudes al proveedor se realizarán con `fetch` desde el servidor de Next.js, sin SDK de Groq ni librerías envoltorio.

### Incluido

- Interfaz de conversación con historial, composición y envío de mensajes.
- Integración autenticada con la API de chat de Groq.
- Estados de carga y errores legibles.
- Métricas de uso por respuesta y acumuladas durante la sesión.
- Persistencia local del historial y de los datos necesarios para reconstruir estadísticas.
- Diseño responsive inspirado en las referencias visuales suministradas.

### Fuera del alcance inicial

- Registro de usuarios, autenticación propia o sincronización entre dispositivos.
- Persistencia remota en base de datos.
- Gestión de múltiples conversaciones o exportación de datos.
- Garantizar que el modelo/proveedor esté siempre disponible; los errores del servicio deben tratarse con claridad.

## 2. Usuarios y necesidades

### Usuario del chat

Necesita escribir mensajes, recibir respuestas, entender cuándo la IA está procesando, revisar el consumo de tokens y conservar su sesión si recarga la pestaña.

### Desarrollador/evaluador

Necesita configurar una clave privada de Groq, verificar el flujo completo y comprobar que los datos de tokens mostrados se derivan de la respuesta de la API y no de estimaciones del cliente.

## 3. Tecnologías y responsabilidades

- **TypeScript:** define tipos para mensajes, solicitudes, respuestas y uso de tokens; ayuda a detectar inconsistencias al desarrollar.
- **Next.js App Router:** organiza la aplicación y permite implementar una Route Handler de servidor que actúe como intermediaria segura hacia Groq.
- **React:** construye la interfaz en componentes y actualiza la vista a partir del estado de la conversación.
- **Tailwind CSS:** aplica estilos utilitarios responsive. El resultado debe seguir el sistema visual indicado por las referencias.
- **`fetch`:** realiza la petición HTTP a la API de Groq desde el servidor, con método, cabeceras y cuerpo JSON explícitos.
- **`async/await`:** permite esperar la petición y el procesamiento de la respuesta en orden, gestionar carga y capturar errores con `try/catch`.
- **`useState`:** mantiene estado reactivo del cliente: mensajes, borrador del textarea, carga, error y métricas.
- **`useEffect`:** carga los datos persistidos de `localStorage` al montar la parte cliente de la aplicación y sincroniza cambios posteriores.
- **`localStorage`:** conserva en el navegador el historial y el uso registrado para restaurar la misma sesión en recargas. No es una base de datos ni sincroniza dispositivos.
- **Groq Chat Completions API:** recibe el contexto de mensajes y devuelve una respuesta, el modelo y un objeto `usage` cuando esté disponible.

## 4. Selección del modelo

La aplicación no queda limitada a `qwen/qwen3.6-27b` ni a una familia concreta. El modelo debe poder ajustarse según los modelos que Groq ofrezca y habilite para la cuenta en el momento de uso. La especificación y la implementación no deben asumir que un identificador, disponibilidad o condiciones del plan gratuito serán permanentes.

La API de chat de Groq requiere que cada solicitud indique un identificador de modelo admitido; no se debe asumir que Groq elegirá uno automáticamente si no se especifica. Por tanto, el servidor enviará el modelo configurado o seleccionado mediante una política explícita basada en los modelos disponibles. Si se implementa selección automática o fallback, debe basarse en identificadores admitidos y documentarse; no se cambiará de modelo silenciosamente tras un error. La interfaz mostrará el modelo efectivamente utilizado cuando la respuesta lo informe.

## 5. Arquitectura y límites de confianza

### Cliente

- Presenta la conversación y las estadísticas.
- Envía el historial relevante al endpoint interno de Next.js.
- Persiste el estado de sesión no secreto en `localStorage`.
- Nunca recibe ni almacena la API key.

### Servidor Next.js

- Expone una Route Handler interna para solicitudes de chat.
- Valida el cuerpo de entrada y la existencia de `GROQ_API_KEY`.
- Construye la petición a Groq con `Authorization: Bearer ...` y `Content-Type: application/json`.
- Devuelve al cliente la respuesta normalizada y los datos de uso necesarios, sin revelar la clave.
- Convierte errores del proveedor en respuestas controladas; no expone secretos ni trazas internas.

### Configuración secreta

- Variable requerida: `GROQ_API_KEY` en `.env.local` durante desarrollo y en el almacén de variables del entorno de despliegue.
- El Bearer token que autoriza las llamadas a la API externa es el valor de `GROQ_API_KEY`. En desarrollo se guarda en `.env.local` y Next.js lo lee en el entorno del servidor (por ejemplo, mediante `process.env.GROQ_API_KEY`) para construir la cabecera `Authorization: Bearer ...`. Que el servidor pueda acceder a la variable no significa que el cliente pueda hacerlo: no debe devolverse en respuestas, insertarse en HTML ni formar parte del bundle del navegador.
- No utilizar `NEXT_PUBLIC_GROQ_API_KEY` ni escribir credenciales en código, HTML, logs o almacenamiento del navegador.
- El `.gitignore` del proyecto debe seguir excluyendo `.env*`; nunca se debe subir la clave a GitHub.

## 6. Requisitos funcionales

### RF-01 — Composición y envío

- Debe existir un campo accesible para redactar mensajes y un botón de envío.
- Un mensaje vacío o compuesto solo por espacios no debe enviarse.
- El envío podrá hacerse con el botón. Como interacción de teclado, Enter envía y Shift+Enter inserta un salto de línea; la composición IME no debe provocar envíos accidentales.
- Durante una solicitud, se debe evitar el envío duplicado accidental y mostrar un indicador de actividad o “pensando…”.

### RF-02 — Contexto de conversación

- Cada solicitud debe incluir los turnos previos de usuario y asistente que formen parte de la conversación actual, además del nuevo mensaje, en el formato aceptado por la API.
- Solo se envían roles y contenido necesarios para el chat; no se envía estado visual ni información de la API key.
- El comportamiento ante conversaciones extensas (recorte/resumen del contexto) queda para una decisión futura; no debe alterar silenciosamente el historial visible ni las estadísticas acumuladas.

### RF-03 — Respuesta de IA

- La respuesta válida del proveedor se agrega al historial como mensaje del asistente.
- La interfaz diferencia visualmente el emisor usuario del emisor IA.
- La respuesta puede incluir datos auxiliares como modelo y duración; la duración, si se muestra, se mide localmente desde el inicio de la petición hasta la respuesta y se identifica como tiempo de respuesta, no como dato facturado por Groq.

### RF-04 — Gestión de errores

- Si falta configuración de servidor, la interfaz recibe un error claro que indique que el servicio no está configurado, sin revelar el valor de la clave.
- Para estados HTTP no exitosos, fallo de red, JSON inesperado o respuesta sin contenido utilizable, se muestra un mensaje de error comprensible.
- El error no se contabiliza como una respuesta exitosa y no incrementa métricas de uso.
- El estado de carga se libera tanto en éxito como en error; el usuario puede corregir el problema y volver a intentar.
- No se debe crear un mensaje de asistente falso en una solicitud fallida. El mensaje del usuario enviado puede conservarse en el historial, marcándolo de forma clara si se decide ofrecer reintento.

### RF-05 — Uso y métricas

- Tras una respuesta válida, leer de la respuesta de Groq los campos de uso disponibles, principalmente tokens de prompt/entrada y tokens de completado/salida.
- El panel muestra como mínimo: tokens de entrada acumulados, tokens de salida acumulados y suma total acumulada.
- Para cada respuesta, los incrementos se calculan a partir de los campos devueltos por esa respuesta. Acumulado = acumulado anterior + uso válido del turno; total = entrada acumulada + salida acumulada.
- No contar tokens estimados por caracteres ni sumar dos veces el mismo turno.
- Mostrar al menos una métrica adicional: nombre del modelo (preferido, usando el nombre real informado o configurado) o tiempo de respuesta. Tokens por segundo solo se incluirán si se dispone de una medición definida y consistente.
- La referencia visual propone también mensajes, media por mensaje, gráfico por turno, nivel/barra XP y coste en esmeraldas. Son elementos visuales opcionales; no presentar coste monetario como oficial si no se ha definido una tarifa verificable. Las metáforas de presupuesto/nivel no deben inducir a creer que son límites reales de Groq.
- Si `usage` no viene o sus campos no son válidos, no inventar valores. Mostrar uso como no disponible para ese turno y conservar acumulados previos; documentar el estado de degradación en la interfaz.

### RF-06 — Persistencia y restauración

- Al iniciar la experiencia cliente, cargar de `localStorage` el historial y la información necesaria para los totales y métricas.
- Guardar cambios confirmados después de interacciones exitosas y conservar también el uso por turno o totales acumulados suficientes para restaurar exactamente las estadísticas.
- Los datos guardados deben tener una versión de esquema o validación defensiva; datos corruptos o incompatibles no deben romper el renderizado. En ese caso, iniciar una sesión vacía y mostrar un comportamiento seguro.
- La persistencia es local al navegador/origen y no equivale a autenticación, respaldo ni sincronización.
- El botón “Borrar conversación” limpia historial, métricas y clave de persistencia de esta aplicación. Debe estar disponible incluso cuando no haya mensajes y ser seguro al repetirse.

### RF-07 — Consistencia entre estado y persistencia

- La interfaz debe actualizar de forma coherente el estado React y el almacenamiento local.
- Evitar sobrescribir la sesión guardada con valores iniciales vacíos antes de terminar la carga inicial.
- La hidratación no debe provocar errores por acceder a `window`/`localStorage` en el servidor ni diferencias de contenido que causen errores de hidratación.

## 7. Modelo de datos conceptual

Una representación conceptual (los nombres concretos pueden adaptarse en la implementación):

```ts
type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  model?: string;
  responseTimeMs?: number;
  status?: "complete" | "error";
};

type PersistedChatSession = {
  version: number;
  messages: ChatMessage[];
};
```

Los campos `usage` se asocian al turno/respuesta del asistente. El acumulado se deriva sumando los valores válidos de los turnos completados o se persiste junto con datos suficientes para comprobarlo. Si la API devuelve un campo equivalente con otro nombre, el servidor puede normalizarlo conservando fidelidad al valor de origen.

## 8. Contrato conceptual de la API interna

### Solicitud

- Método: `POST` a una Route Handler del proyecto.
- Cuerpo JSON: identificador del modelo admitido seleccionado/configurado y lista validada de mensajes `{ role, content }` necesaria para el turno. La clave no forma parte del cuerpo enviado por el cliente.
- El cliente no envía credenciales del proveedor.

### Operación del servidor

- Verifica método/datos/configuración.
- Ejecuta `fetch` a `https://api.groq.com/openai/v1/chat/completions` con cabeceras de autorización y JSON, y solicita explícitamente un identificador de modelo admitido y el formato requerido por la API.
- Comprueba `response.ok` antes de interpretar éxito; procesa con seguridad el cuerpo JSON.

### Respuesta interna de éxito

Devuelve los campos mínimos normalizados para UI: contenido del asistente, modelo y uso cuando estén presentes. Puede incluir duración medida por servidor o cliente siempre que se etiquete correctamente.

### Respuesta interna de error

Devuelve un estado HTTP apropiado y un mensaje seguro y legible. Los detalles sensibles/técnicos completos se reservan para diagnóstico seguro en el servidor; nunca se incluye la API key.

## 9. Estados de interfaz

- **Inicial/carga de sesión:** restaura almacenamiento local antes de sincronizarlo con el estado.
- **Vacío:** conversación sin mensajes, métricas en cero y orientación breve para empezar.
- **Listo:** acepta un mensaje nuevo.
- **Enviando:** mensaje de usuario incorporado, indicador de IA activa y controles duplicados temporalmente deshabilitados.
- **Éxito:** respuesta insertada, estadísticas incrementadas y sesión persistida.
- **Error:** aviso legible, composer recuperable y métricas sin incremento por la petición fallida.
- **Uso no disponible:** respuesta visible, pero datos no disponibles diferenciados de cero.
- **Borrado:** limpia estado y almacenamiento y vuelve al estado vacío.

## 10. Interfaz y dirección visual

La referencia es la GUI retro de bloques inspirada en Minecraft descrita en `referencia-visual/design.md` y representada en `referencia-visual/index.html` dentro de esta carpeta (`spec/001-chatbot-estadisticas/referencia-visual/`).

### Estructura

- Encabezado de marca/estado.
- Área principal de chat con título del historial, mensajes y compositor.
- Panel lateral de estadísticas en pantallas amplias; disposición en una columna en móvil.
- El historial debe poder desplazarse sin ocultar permanentemente el compositor.

### Tratamiento visual

- Superficies cuadradas, pixeladas, con bordes marcados, biseles y sombras duras; evitar radios redondeados, blur y degradados suaves.
- Paleta aproximada: tierra/marrón para el fondo, grises piedra para paneles, verde para XP/estado, oro para títulos y cian para identidad/entrada del usuario.
- Tipografías de referencia: Press Start 2P para títulos/valores y VT323 para mensajes/etiquetas. Si las fuentes externas no cargan, usar fuentes monoespaciadas de reserva.
- Mensajes usuario alineados a la derecha y respuestas IA a la izquierda, con identidad y metadatos; el texto debe seguir siendo legible a distintas anchuras.
- Botones con foco, hover, activo y deshabilitado perceptibles; objetivos táctiles principales de al menos 44 px.
- En escritorio, la referencia propone contenedor de hasta 1200 px y layout chat + panel lateral de aproximadamente 320 px desde 860 px. En móvil se apila el panel y el historial puede limitarse aproximadamente a 60vh.
- Las animaciones pueden ser escalonadas con `steps()` y deben reducirse/eliminarse bajo `prefers-reduced-motion`.

La implementación debe respetar la intención, no necesariamente copiar literalmente el HTML. Tailwind puede expresar estilos y breakpoints; estilos adicionales son admisibles si son necesarios para reproducir patrones, biseles o fuentes.

## 11. Accesibilidad y adaptación

- Controles nativos con nombres accesibles y etiquetas asociadas.
- Historial anunciado como región de mensajes (`role="log"` y `aria-live="polite"` o equivalente apropiado) sin leer de nuevo toda la conversación en cada cambio.
- Estados de carga y error comunicados a tecnologías de asistencia.
- No depender únicamente del color para diferenciar roles, errores o métricas.
- Indicador de foco visible, orden de teclado lógico y posibilidad de usar el chat sin ratón.
- Gráficos/decoraciones deben incluir alternativa textual/etiquetas; las formas decorativas se ocultan a lectores de pantalla.
- Contraste legible sobre paneles claros y oscuros; comprobar las fuentes pixeladas de tamaño pequeño y ofrecer tamaños legibles.
- Respetar `prefers-reduced-motion`.
- Layout funcional en móvil y escritorio, incluyendo mensajes largos, teclado virtual y scroll del historial.

## 12. Criterios de aceptación

1. La aplicación permite escribir y enviar un mensaje no vacío y muestra la respuesta de Groq.
2. La conversación previa se incluye en una nueva petición, manteniendo roles y orden cronológico.
3. La clave se lee en el servidor desde `GROQ_API_KEY`, no tiene prefijo `NEXT_PUBLIC_`, no aparece en el bundle/solicitud cliente y `.env.local` permanece ignorado por Git.
4. La integración usa `fetch` y cabeceras `Authorization: Bearer <clave>` y `Content-Type: application/json` en el servidor, sin SDK de Groq.
5. Durante una petición se informa carga y se previene el doble envío; al terminar se habilita de nuevo la interfaz.
6. Errores HTTP y de red se presentan con lenguaje comprensible, no dejan la aplicación bloqueada ni aumentan estadísticas.
7. Después de cada éxito con `usage` válido, los contadores de entrada, salida y total aumentan de acuerdo con los valores reportados y el total coincide con entrada + salida acumuladas.
8. La UI muestra al menos una métrica adicional y distingue claramente datos reales, datos ausentes y cualquier medición local.
9. Tras recargar, se restaura el historial y las estadísticas equivalen a las de antes de la recarga.
10. “Borrar conversación” elimina el historial y las estadísticas tanto de la UI como de `localStorage`; al recargar, la sesión continúa vacía.
11. La interfaz se adapta a móvil/escritorio y ofrece interacción por teclado, foco visible, etiquetas accesibles y movimiento reducido respetado.
12. El modelo no está fijado a Qwen ni a Llama 3: el sistema usa explícitamente un identificador admitido por Groq, configurable conforme a la disponibilidad vigente, y muestra el modelo realmente utilizado cuando sea posible. No se presupone selección automática por parte de Groq sin enviar un identificador.

## 13. Sección pedagógica: qué hace cada tecnología y recurso

### TypeScript

Añade tipos al JavaScript. En este proyecto ayuda a representar mensajes, roles (`user`/`assistant`), datos de uso y respuestas del backend. Por ejemplo, permite detectar durante el desarrollo que una función que suma tokens reciba números y no texto. Los tipos no validan por sí solos los datos que llegan en tiempo de ejecución desde una API o `localStorage`; esos datos aún deben comprobarse.

### Next.js App Router

Es la estructura de rutas de Next.js basada en carpetas y archivos. Permite separar páginas y componentes, y crear endpoints de servidor (Route Handlers). Para el chat, un endpoint interno sirve de intermediario: el navegador se comunica con la aplicación y el servidor de Next.js se comunica con Groq usando la clave secreta.

### Componentes de React

Son piezas reutilizables de interfaz. El chat puede dividirse conceptualmente en encabezado, historial, mensaje, compositor y panel de estadísticas. Separarlos facilita entender y mantener la interfaz; no obliga a que cada pieza tenga su propio archivo o estado.

### Tailwind CSS

Es un sistema de clases CSS utilitarias que permite definir presentación directamente en el marcado del componente: color, espaciado, tipografía, bordes y breakpoints responsive. Se utilizará para implementar el diseño pixelado descrito por las referencias, pudiendo complementarse con CSS cuando una regla especial (por ejemplo, un bisel o un patrón) sea más clara allí.

### `fetch`

Es una función web para realizar solicitudes HTTP. En el servidor se usará para enviar a Groq un `POST` con cabeceras de autenticación y contenido JSON, incluyendo el modelo y los mensajes. `fetch` no considera automáticamente un HTTP 4xx/5xx como excepción: hay que comprobar `response.ok`, interpretar la respuesta y tratar los fallos explícitamente. En este diseño se ejecuta en el servidor para proteger la API key.

### `async/await`

Es sintaxis de JavaScript para trabajar con operaciones asíncronas como `fetch`. `await` espera el resultado sin bloquear el navegador o servidor; `async` permite usar esa sintaxis dentro de una función. Junto con `try/catch/finally` permite mostrar carga, procesar éxito, presentar errores y liberar siempre el estado de carga.

### `useState`

Es un hook de React para guardar estado local reactivo de un componente cliente. Cuando el estado cambia, React vuelve a renderizar lo necesario. Aquí permitirá guardar el borrador, los mensajes, el indicador de carga, el error y/o las métricas visibles. No persiste por sí mismo tras cerrar o recargar la pestaña.

### Objeto `usage`

Es el bloque de metadatos de uso que puede incluir la respuesta de chat de Groq. Según el contrato de la API y el modelo, contiene valores como tokens usados en el prompt, tokens generados en la respuesta y total del turno. No es una estadística que deba adivinar la interfaz: se lee del resultado, se valida, se asocia a la respuesta correspondiente y se suma para obtener acumulados de la sesión. Los nombres exactos y disponibilidad deben verificarse contra la respuesta vigente de la API; si falta, la aplicación muestra “no disponible” y no inventa un cero.

### `useEffect`

Es un hook de React para ejecutar efectos secundarios después de renderizar el componente cliente. En este proyecto permite cargar datos de `localStorage` al iniciar la experiencia y sincronizar cambios relevantes. Como `localStorage` solo existe en el navegador, no debe leerse durante el renderizado de servidor. La carga inicial debe coordinarse con el guardado para no reemplazar una sesión existente con un estado vacío antes de restaurarla.

### `localStorage`

Es almacenamiento clave-valor del navegador, persistente entre recargas para el mismo origen y perfil del navegador. Guarda una representación JSON del historial y de los datos de uso. No debe almacenar la API key ni datos secretos. Puede borrarse por el usuario/navegador, es específico del dispositivo y tiene capacidad limitada; por eso la aplicación debe tratar contenido ausente, inválido o antiguo y ofrecer una acción explícita para eliminarlo.

## 14. Supuestos y decisiones por resolver

- Definir cómo se configura/selecciona el identificador de modelo admitido según la oferta vigente de Groq y si se requiere fallback; el proveedor no debe considerarse responsable de elegirlo automáticamente salvo que la API lo documente expresamente.
- Confirmar la forma exacta de los campos `usage` de la respuesta Groq elegida y normalizarlos en el backend.
- El brief exige persistir historial; para satisfacer acumulados precisos tras recarga, esta especificación también persiste los datos de uso asociados o totales verificables.
- Definir si una petición fallida conserva el mensaje del usuario y cómo se ofrece reintento. La conservación no debe alterar métricas.
- La referencia incluye coste estimado, presupuesto de corazones y nivel XP; mostrar coste requiere una fórmula/tarifa definida y actual. Hasta entonces, esos elementos son solo propuestas visuales y no deben simular cifras financieras oficiales.
