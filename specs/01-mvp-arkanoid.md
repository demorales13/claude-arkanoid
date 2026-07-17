# SPEC 01 — MVP Arkanoid jugable

> **Status:** Implemented
> **Depends on:** —
> **Date:** 2026-07-16
> **Objective:** Construir un juego de Arkanoid de un solo nivel, jugable de principio a fin con teclado, vidas, puntuación, pausa y pantallas de inicio/victoria/derrota, sin dependencias externas.

## Scope

**In:**

- Canvas fijo de 800x600px, centrado en la página (`index.html`).
- Movimiento de la paleta con teclado (flechas y/o A-D).
- Físicas de la bola: rebote en paredes y paleta, con ángulo de salida variable según el punto de impacto en la paleta.
- Una cuadrícula de bloques de un único nivel fijo: filas por color usando los colores del spritesheet (red, yellow, cyan, magenta, hotpink, green), sin huecos.
- Sistema de vidas: 3 vidas iniciales; perder la bola resta una vida.
- Puntuación: 10 puntos fijos por bloque destruido, mostrada en el HUD durante la partida.
- Pausa: tecla dedicada que congela el bucle del juego y muestra un overlay con el texto "PAUSA".
- Pantalla de inicio antes de arrancar la partida.
- Pantalla de victoria al destruir todos los bloques, con botón "Reiniciar".
- Pantalla de game over al quedarse sin vidas, con botón "Reiniciar".
- Reutilización del spritesheet existente (`assets/spritesheet.js` + `assets/spritesheet-breakout.png`) para dibujar paleta, bola y bloques.
- Código dividido en `index.html`, `style.css`, y los módulos `paddle.js`, `ball.js`, `blocks.js`, `game.js`, `main.js`.

**Out of scope (for future specs):**

- Sonido (uso de `ball-bounce.mp3` y `break-sound.mp3`).
- Power-ups o cápsulas que caen de los bloques.
- Múltiples niveles o generación aleatoria de bloques.
- Persistencia de puntuación (localStorage / high scores).
- Soporte táctil / móvil y control por ratón.
- Animaciones de explosión al romper bloques (`EXPLOSION_FRAMES` del spritesheet queda sin usar en este MVP).

## Data model

```js
// game.js — estado global del juego
const GameState = {
  screen: 'start',   // 'start' | 'playing' | 'paused' | 'gameover' | 'win'
  score: 0,
  lives: 3,
};

// Constantes del tablero
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

// paddle.js
const Paddle = {
  x: 340, y: 560,        // esquina superior-izquierda
  width: 120, height: 16,
  speed: 7,               // px/frame mientras se mantiene la tecla
};

// ball.js
const Ball = {
  x: 400, y: 552,
  radius: 8,
  dx: 4, dy: -4,           // velocidad en px/frame
  speed: 5.6,              // magnitud (|dx,dy|), constante durante todo el MVP
};

// blocks.js — cuadrícula fija de un único nivel
const BLOCK_ROWS = 6;
const BLOCK_COLS = 10;
const BLOCK_WIDTH = 76;
const BLOCK_HEIGHT = 26;
const BLOCK_GAP = 4;
const BLOCK_TOP_OFFSET = 60;

// Orden de filas de arriba hacia abajo (colores del spritesheet)
const ROW_COLORS = ['red', 'yellow', 'cyan', 'magenta', 'hotpink', 'green'];

// Un bloque individual
// { row, col, color, x, y, alive: true }
const BLOCK_POINTS = 10; // puntos fijos por bloque destruido
```

Convenciones:

- Origen de coordenadas: esquina superior-izquierda del canvas.
- Velocidades en píxeles/frame (bucle basado en `requestAnimationFrame`).
- `GameState.screen` controla qué se dibuja y qué inputs se aceptan en cada frame.
- El ángulo de rebote de la bola contra la paleta se recalcula en `ball.js` a partir de la distancia entre el punto de impacto y el centro de la paleta, manteniendo `speed` constante.

## Implementation plan

1. Crear el esqueleto: `index.html` con un `<canvas id="game" width="800" height="600">`, `style.css` con centrado básico de página oscura, y `main.js` que carga el spritesheet (`loadSpritesheet`) y pinta el canvas en negro. Prueba manual: abrir `index.html`, ver el canvas negro centrado sin errores en consola.

2. Implementar la máquina de estados en `game.js` (`GameState.screen`) y la pantalla de inicio: dibuja título + "Pulsa una tecla para empezar", escucha `keydown` para pasar a `'playing'`. Prueba manual: cargar la página, ver pantalla de inicio, pulsar una tecla y comprobar (por consola o cambio de fondo) que el estado pasa a `'playing'`.

3. Implementar `paddle.js`: dibuja la paleta con `drawSprite`, movimiento con flechas/A-D acotado a los bordes del canvas, integrado en el bucle de `game.js` solo cuando `screen === 'playing'`. Prueba manual: iniciar partida, mover la paleta con el teclado, verificar que no sale del canvas.

4. Implementar `ball.js`: dibuja la bola, la lanza desde encima de la paleta, se mueve cada frame y rebota en techo/paredes laterales. Si cruza el borde inferior, resta una vida y reposiciona la bola sobre la paleta. Prueba manual: ver la bola rebotar en paredes; dejarla caer y comprobar que las vidas bajan (log temporal en consola).

5. Implementar la colisión bola-paleta con ángulo de rebote variable según el punto de impacto (según el modelo de datos), manteniendo `speed` constante. Prueba manual: golpear la bola con el centro, el borde izquierdo y el derecho de la paleta, verificar que el ángulo de salida cambia.

6. Implementar `blocks.js`: generar la cuadrícula fija (`BLOCK_ROWS` x `BLOCK_COLS`, colores por fila) y dibujarla en el canvas durante `'playing'`. Prueba manual: iniciar partida, ver la cuadrícula completa de bloques de colores en la parte superior.

7. Implementar la colisión bola-bloque: al impactar, la bola rebota, el bloque pasa a `alive: false` y deja de dibujarse, y `GameState.score` suma `BLOCK_POINTS`. Prueba manual: romper un bloque, verificar que desaparece y que el score (log temporal) sube en 10.

8. Implementar el HUD durante `'playing'`: dibujar `score` y `lives` en la parte superior del canvas usando texto de canvas. Prueba manual: jugar unos segundos y ver el HUD reflejar puntuación y vidas en tiempo real.

9. Implementar la pausa: una tecla dedicada alterna `'playing'` ↔ `'paused'`, congela el bucle de actualización (la bola/paleta dejan de moverse) y dibuja un overlay semitransparente con el texto "PAUSA". Prueba manual: pulsar la tecla de pausa a mitad de partida, comprobar que todo se congela y aparece el overlay; pulsar de nuevo para reanudar.

10. Implementar la condición de victoria: cuando todos los bloques tienen `alive: false`, pasar a `screen: 'win'` y dibujar un overlay con puntuación final y botón "Reiniciar". Prueba manual: destruir todos los bloques (reduciendo temporalmente la cuadrícula si hace falta) y comprobar que aparece la pantalla de victoria.

11. Implementar la condición de game over: cuando `lives` llega a 0, pasar a `screen: 'gameover'` y dibujar un overlay con puntuación final y botón "Reiniciar". Prueba manual: perder las 3 vidas y comprobar que aparece la pantalla de game over.

12. Implementar el botón "Reiniciar" (click sobre su área en el canvas) en las pantallas de victoria y game over: reinicia `GameState`, `Paddle`, `Ball` y `blocks.js` a sus valores iniciales y pasa directamente a `screen: 'playing'`. Prueba manual: desde game over o victoria, pulsar "Reiniciar" y comprobar que la partida empieza de cero y es jugable.

## Acceptance criteria

- [X] El juego carga en el navegador sin errores en la consola.
- [X] Se muestra una pantalla de inicio antes de que empiece la partida.
- [X] La paleta se mueve con las flechas (o A-D) sin salir de los límites del canvas.
- [X] La bola rebota correctamente en las paredes laterales y el techo.
- [X] El ángulo de rebote de la bola al golpear la paleta varía según el punto de impacto.
- [X] Al destruir un bloque, este desaparece y la puntuación aumenta en 10 puntos.
- [X] La puntuación y las vidas restantes se muestran en el HUD durante la partida y se actualizan en tiempo real.
- [X] Si la bola cae por debajo de la paleta, se resta una vida y la bola se reposiciona sobre la paleta.
- [X] Al llegar a 0 vidas, se muestra la pantalla de game over con la puntuación final y un botón "Reiniciar".
- [X] Al destruir todos los bloques, se muestra la pantalla de victoria con la puntuación final y un botón "Reiniciar".
- [X] Pulsar la tecla de pausa durante la partida congela el juego y muestra el overlay "PAUSA"; pulsarla de nuevo reanuda la partida.
- [X] Pulsar "Reiniciar" desde game over o victoria reinicia paleta, bola, bloques, vidas y puntuación, y comienza una partida jugable.

## Decisions

- **Sí:** un único nivel fijo con cuadrícula completa (6 filas x 10 columnas, una por color). Simplifica el MVP; múltiples niveles queda para otra spec.
- **No:** generación aleatoria de bloques. Añade complejidad de balanceo que no aporta al MVP.
- **Sí:** ángulo de rebote variable según punto de impacto en la paleta. Es el comportamiento clásico de Arkanoid y mejora la jugabilidad sin coste alto de implementación.
- **No:** rebote especular simple. Sentiría el control plano/poco responsivo comparado con el original.
- **Sí:** sonido fuera de alcance en este MVP. Los assets (`ball-bounce.mp3`, `break-sound.mp3`) ya existen y se integrarán en una spec de audio separada.
- **No:** power-ups en este MVP. Añaden un sistema de efectos y estados temporales que merece su propia spec.
- **Sí:** sin persistencia (no localStorage). Cada recarga empieza de cero; se puede añadir high score en una spec futura sin tocar la lógica del juego.
- **Sí:** canvas de tamaño fijo (800x600px) en lugar de responsive. Simplifica la física y las colisiones; el layout responsive queda para otra spec si hace falta.
- **Sí:** puntuación fija de 10 puntos por bloque, sin variar por color/fila. Mantiene el MVP simple; se puede introducir una tabla de valores por color en una spec futura.
- **Sí:** código dividido en módulos por entidad (`paddle.js`, `ball.js`, `blocks.js`, `game.js`, `main.js`) en vez de un único archivo. Facilita extender el juego (power-ups, niveles, sonido) en specs futuras sin reescribir un archivo monolítico.
- **Sí:** el botón "Reiniciar" lleva directo a `screen: 'playing'` (no vuelve a la pantalla de inicio). El jugador ya vio la pantalla de inicio una vez; reiniciar es una acción explícita de "quiero jugar otra vez ya".

## What is **not** in this spec

- Sonido (`ball-bounce.mp3`, `break-sound.mp3`).
- Power-ups o cápsulas.
- Múltiples niveles / generación aleatoria de bloques.
- Persistencia de puntuación (localStorage / high scores).
- Soporte táctil, móvil o control por ratón.
- Canvas responsive.
- Animaciones de explosión al romper bloques.

Cada uno de estos, si se implementa, va en su propia spec.
