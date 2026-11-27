# Contexto del proyecto

## Objetivo

Crear un prototipo de chatbot web que permita conversar con un modelo de inteligencia artificial servido por Groq y consultar, durante la sesión, el consumo de tokens generado por las interacciones. La aplicación se construirá con TypeScript, Next.js App Router, componentes de React y Tailwind CSS.

El documento de especificación detallada (`spec.md`) definirá posteriormente la arquitectura, los flujos, los estados, las reglas de datos y los criterios de aceptación concretos. Este contexto fija la intención general y las restricciones principales.

## Usuarios

- **Usuario final:** escribe mensajes, recibe respuestas de la IA, revisa el uso acumulado de tokens y puede continuar su conversación tras recargar la página.
- **Desarrollador o evaluador:** configura la aplicación y la credencial de Groq, y comprueba que las respuestas y métricas se presenten correctamente.

## Componentes principales

- **Interfaz de chat:** historial con mensajes del usuario y de la IA visualmente diferenciados, área de composición y controles para enviar mensajes y borrar la conversación.
- **Integración con Groq:** comunicación con la API de chat para enviar el contexto de la conversación y recibir una respuesta junto con los datos de uso disponibles.
- **Panel de métricas:** visualización de tokens de entrada, tokens de salida y total acumulado de la sesión, además de al menos una métrica adicional de la respuesta, como modelo o tiempo de respuesta.
- **Persistencia de sesión:** restauración del historial y de la información necesaria para mantener las métricas acumuladas después de recargar la página; opción para borrar los datos guardados.
- **Capa de servidor:** intermediario de Next.js para realizar solicitudes autenticadas a Groq sin exponer la API key al navegador.

## Comportamiento general

1. El usuario redacta y envía un mensaje desde la interfaz.
2. La aplicación incorpora el mensaje al contexto de conversación y solicita una respuesta a Groq mediante el backend de Next.js.
3. La credencial se obtiene de una variable de entorno privada y se adjunta a la petición desde el servidor. Nunca debe incluirse en código enviado al cliente.
4. Mientras espera, la interfaz informa que la solicitud está en curso; si ocurre un error, presenta una explicación legible y mantiene la aplicación operativa.
5. Al recibir una respuesta, la aplicación muestra el mensaje de la IA, procesa el objeto `usage` y actualiza las métricas acumuladas.
6. El historial y los datos necesarios para reconstruir los totales se guardan en `localStorage` y se cargan al iniciar la aplicación.
7. Al borrar la conversación, se limpian tanto el estado visible como los datos persistidos de esa sesión.

## Calidad y restricciones generales

- **Seguridad:** la API key se almacena en `.env.local` como variable privada (por ejemplo, `GROQ_API_KEY`), no se usa el prefijo `NEXT_PUBLIC_` y el archivo no se sube a GitHub. Las llamadas autenticadas a Groq se realizan desde el servidor.
- **Precisión:** los valores mostrados se basan en los datos de uso devueltos por la API y se acumulan sin perderse al recargar. La interfaz diferencia claramente los tokens de entrada, salida y total.
- **Actualidad:** las métricas se actualizan después de cada respuesta recibida y reflejan la sesión actual.
- **Usabilidad:** estados de carga y errores son comprensibles; las acciones principales son accesibles y el diseño funciona en pantallas pequeñas y grandes.
- **Mantenibilidad:** responsabilidades separadas entre interfaz, gestión de conversación, persistencia e integración con el servicio; código tipado con TypeScript y componentes de React.
- **Requisitos técnicos:** Next.js con App Router, TypeScript y Tailwind CSS. Las llamadas a la API deben usar `fetch`, según el brief, sin SDK de terceros ni librerías envoltorio.
- **Modelo:** el brief contiene una discrepancia entre `qwen/qwen3.6-27b` y un modelo Llama 3. El modelo definitivo debe confirmarse antes de especificar o implementar la integración.

## Referencias visuales

La carpeta [`spec/referencia-visual/`](spec/referencia-visual/) contiene los materiales visuales que servirán de referencia para una etapa posterior:

- [`spec/referencia-visual/index.html`](spec/referencia-visual/index.html): prototipo visual de la interfaz de chat y panel de consumo.
- [`spec/referencia-visual/design.md`](spec/referencia-visual/design.md): guía de diseño con estilo pixel-art inspirado en la interfaz clásica de Minecraft, paleta, tipografía, superficies, componentes, adaptación responsive, movimiento y accesibilidad.

Estas referencias orientan la apariencia, pero no sustituyen los requisitos funcionales ni la especificación detallada que se documentará en `spec.md`.
