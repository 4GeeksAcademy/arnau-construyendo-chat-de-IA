# CraftChat — Design System (Retro Minecraft)

Interfaz de chat con historial de mensajes y barra lateral de consumo de tokens, inspirada en la GUI clásica de Minecraft: bloques pixelados, biseles duros, sombras de texto y cero suavizado.

## Principios

1. **Pixel perfecto**: sin `border-radius`, sin desenfoques, sin degradados suaves. Todo son bloques y bordes de 2–3 px.
2. **Bisel de GUI**: los paneles parecen inventarios (luz arriba-izquierda, sombra abajo-derecha).
3. **Metáforas del juego**: corazones = presupuesto, barra de XP = tokens acumulados, esmeraldas = coste.
4. **Movimiento escalonado**: animaciones con `steps()`, nunca curvas easing. Se desactivan con `prefers-reduced-motion`.

## Colores

| Token | Hex | Uso |
|---|---|---|
| `--stone` | `#8b8b8b` | Fondo de slots (stats) |
| `--stone-dark` | `#373737` | Borde sombra de slot |
| `--stone-light` | `#c6c6c6` | Fondo de paneles GUI |
| `--night` | `#1d1d1d` | Fondos oscuros |
| `--grass` | `#5d9c3b` | Franja superior del header |
| `--grass-dark` | `#3e6b25` | Sombra de la franja de hierba |
| `--dirt` | `#7a5534` | Fondo de página / header |
| `--dirt-dark` | `#593c24` | Patrón ajedrezado de tierra |
| `--gold` | `#fcdb4a` | Título, nombre del bot, tokens de salida, foco |
| `--xp` | `#80ff20` | Barra XP, contador de tokens, estado online |
| `--text` | `#ffffff` | Texto sobre fondos oscuros |
| `--shadow` | `#3f3f3f` | Sombra de texto / texto sobre paneles claros |

Acentos adicionales: `#55ffff` (cian — usuario y tokens de entrada), `#e3242b` (corazón lleno), `#3a0d0d` (corazón vacío), `#7e88c9` (hover de botón, azul de botón seleccionado de Minecraft).

## Tipografía

- **Press Start 2P** — títulos, cabeceras de sección, botones, valores numéricos. Tamaños: 8 / 10 / 11 / 12 / 13 / 16 px.
- **VT323** — cuerpo de texto, mensajes, etiquetas. Base 20 px; mensajes 21 px; meta 16 px.
- Sombra de texto: `2px 2px 0 #3f3f3f` (o `#000` sobre XP).

## Superficies

```css
/* Panel GUI (inventario) */
.panel {
  background: #c6c6c6;
  border: 3px solid #000;
  box-shadow: inset 3px 3px 0 #fff, inset -3px -3px 0 #555;
}

/* Slot de inventario */
.slot {
  background: #8b8b8b;
  border: 2px solid;
  border-color: #373737 #fff #fff #373737;
}

/* Slot oscuro (historial, burbujas, input, gráfico) */
.dark-slot {
  background: rgba(0,0,0,.72);
  border: 3px solid #000;
  box-shadow: inset 2px 2px 0 #2a2a2a, inset -2px -2px 0 #4a4a4a;
}
```

**Fondo de página**: patrón ajedrezado de tierra, dos `linear-gradient(45deg…)` de 32×32 px con `image-rendering: pixelated`.

**Header**: bloque de tierra con franja de hierba creada por `inset 0 10px 0 grass, inset 0 14px 0 grass-dark`.

## Componentes

### Botón (estilo botón de menú de Minecraft)
- Gris `#6f6f6f`, borde negro 3 px, bisel `inset 3px 3px 0 #aaa, inset -3px -4px 0 #4a4a4a`.
- Hover/focus: fondo `#7e88c9`, texto `#ffffa0`.
- Active: bisel invertido.
- Altura mínima 44 px (táctil); variante `small` 32 px.

### Mensaje
- Avatar 40×40 px dibujado con CSS (Steve para usuario, Creeper para bot).
- Burbuja `.dark-slot`. Meta: `<Nombre>` estilo chat del juego · hora · `N tk` en verde XP.
- Usuario alineado a la derecha, nombre en cian; bot a la izquierda, nombre en oro.
- Indicador de escritura: 3 cuadrados blancos parpadeando con desfase.

### Barra lateral de tokens
1. **Consumo**: grid 2 columnas de slots (Entrada, Salida, Mensajes, Media/msg) + slot ancho de coste en esmeraldas (oro).
2. **Presupuesto**: 10 corazones SVG pixel (`shape-rendering: crispEdges`, lleno/medio/vacío) + barra XP segmentada (`repeating-linear-gradient` 18px verde / 2px oscuro) + "Nivel N" (cada 250 tokens).
3. **Por mensaje**: barras apiladas de los últimos 12 turnos; entrada cian, salida oro.

## Layout

- Contenedor máx. 1200 px, padding y gap de 12 px.
- Grid: header + contenido. Contenido `1fr 320px` a partir de 860 px; una columna en móvil (historial `max-height: 60vh`).
- Flexbox dentro del chat y la barra lateral.

## Movimiento

- Aparición de mensaje: `translateY(6px) → 0` en `.18s steps(3)`.
- Parpadeo de estado: `1.2s steps(2)`.
- Barra XP: `width .4s steps(8)`.

## Accesibilidad

- Historial con `role="log"` y `aria-live="polite"`.
- Corazones y gráfico con `role="img"` y `aria-label` dinámico.
- Label oculto para el textarea; anillo de foco dorado de 3 px.
- Enter envía (respetando composición IME), Shift+Enter salto de línea.
