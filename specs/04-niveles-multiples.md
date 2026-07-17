# SPEC 04 — Niveles múltiples

> **Status:** Implemented
> **Depends on:** SPEC 01 — MVP Arkanoid jugable, SPEC 02 — Animación de destrucción de bloques
> **Date:** 2026-07-17
> **Objective:** Añadir 3 niveles fijos con distintos patrones de huecos en la cuadrícula de bloques, mostrar el nivel actual en el HUD y una pantalla de transición "Nivel X superado" entre niveles, conservando puntuación y vidas hasta un game over (que siempre reinicia desde el nivel 1).

## Scope

**In:**

- 3 niveles fijos con patrones de huecos distintos en la cuadrícula de bloques (misma cuadrícula 6x10, mismos colores por fila que hoy).
- Nuevo archivo `levels.js` con la definición de los 3 layouts y la lógica para avanzar de nivel.
- `GameState.level` (empieza en 1) que indica el nivel actual.
- La velocidad de la bola (`Ball.speed`) aumenta un 5% en cada nivel respecto al nivel anterior (nivel 1 = velocidad base actual, nivel 2 = base × 1.05, nivel 3 = base × 1.05²).
- Indicador "Nivel: X" en el HUD (`drawHUD` en `game.js`), junto a puntuación y vidas.
- Nuevo estado de pantalla `'levelup'`: al destruir todos los bloques de un nivel que **no** es el último, se muestra un overlay "Nivel X superado" (mismo estilo visual que las pantallas de victoria/game over). Se espera a que no queden explosiones activas antes de mostrarla (igual que hoy se espera para `'win'`).
- Avanzar al siguiente nivel pulsando cualquier tecla desde `'levelup'`: se regenera la cuadrícula con el layout del nuevo nivel, se aplica la nueva velocidad de bola y se reposicionan paleta y bola (`resetPaddle`/`resetBall`), conservando `score` y `lives`.
- Al destruir todos los bloques del **último** nivel (nivel 3), se pasa directamente a `'win'` (pantalla de victoria final ya existente de SPEC 01), no a `'levelup'`.
- Al llegar a `lives === 0` (game over) o pulsar "Reiniciar" desde game over o victoria, la partida completa se reinicia desde `GameState.level = 1` con la velocidad base, con `score` y `lives` a sus valores iniciales.

**Out of scope (para specs futuras):**

- Generación aleatoria o procedural de niveles.
- Más de 3 niveles o un editor/selector de niveles.
- Persistencia del nivel alcanzado entre recargas (localStorage / high scores).
- Otros cambios de dificultad entre niveles además de la velocidad de bola y los huecos (tamaño de paleta, bloques de varios impactos).
- Colores distintos por fila entre niveles (los colores de fila se mantienen fijos en los 3 niveles).
- Sonido para la transición de nivel (se integrará, si aplica, en la spec de audio).

## Data model

```js
// levels.js — nuevo archivo

// Cada nivel es un array de BLOCK_ROWS strings de longitud BLOCK_COLS.
// 'X' = bloque presente en esa celda, '.' = hueco (sin bloque).
// El color de cada fila lo sigue decidiendo ROW_COLORS (blocks.js), igual en los 3 niveles.

const LEVELS = [
  // Nivel 1 — cuadrícula completa (igual que el MVP actual)
  [
    'XXXXXXXXXX',
    'XXXXXXXXXX',
    'XXXXXXXXXX',
    'XXXXXXXXXX',
    'XXXXXXXXXX',
    'XXXXXXXXXX',
  ],
  // Nivel 2 — hueco en forma de diamante en el centro
  [
    'XXXXXXXXXX',
    'XXXX..XXXX',
    'XXX....XXX',
    'XXX....XXX',
    'XXXX..XXXX',
    'XXXXXXXXXX',
  ],
  // Nivel 3 — tablero de ajedrez (más disperso, más difícil de encadenar golpes)
  [
    'X.X.X.X.X.',
    '.X.X.X.X.X',
    'X.X.X.X.X.',
    '.X.X.X.X.X',
    'X.X.X.X.X.',
    '.X.X.X.X.X',
  ],
];

const TOTAL_LEVELS = LEVELS.length; // 3

function isLastLevel( level ) {
  return level >= TOTAL_LEVELS;
}

function goToNextLevel() {
  GameState.level += 1;
  setBallSpeedForLevel( GameState.level );
  resetPaddle();
  resetBall();
  createBlocks( GameState.level );
  GameState.screen = 'playing';
}

// ball.js — velocidad base y escalado por nivel
const BASE_BALL_SPEED = 5.6;          // velocidad del nivel 1 (igual que hoy)
const SPEED_INCREASE_PER_LEVEL = 0.05; // +5% de velocidad por cada nivel

function setBallSpeedForLevel( level ) {
  Ball.speed = BASE_BALL_SPEED * Math.pow( 1 + SPEED_INCREASE_PER_LEVEL, level - 1 );
}

// resetBall() pasa a derivar dx/dy de Ball.speed (lanzamiento a 45°),
// en lugar de los valores fijos 4/-4 actuales, para reflejar la velocidad del nivel:
function resetBall() {
  Ball.x = Paddle.x + Paddle.width / 2;
  Ball.y = Paddle.y - Ball.radius;
  Ball.dx = Ball.speed * Math.SQRT1_2;
  Ball.dy = -Ball.speed * Math.SQRT1_2;
}

// game.js — nuevo campo en el estado global
const GameState = {
  screen: 'start',   // 'start' | 'playing' | 'paused' | 'levelup' | 'gameover' | 'win'
  score: 0,
  lives: 3,
  level: 1,
};
```

Convenciones:

- `createBlocks(level)` (antes `createBlocks()`, sin parámetro) lee `LEVELS[level - 1]`, recorre cada fila/columna y solo empuja un bloque a `Blocks` si el carácter es `'X'`; los `.` simplemente no generan bloque en esa celda.
- `LEVELS` es fijo y estático (sin generación aleatoria); los 3 niveles cubren `GameState.level` de 1 a `TOTAL_LEVELS`.
- `Ball.speed` ya existía como campo (usado en el rebote de paleta); ahora también determina la velocidad de lanzamiento inicial vía `resetBall()`, y se recalcula con `setBallSpeedForLevel(level)` cada vez que cambia el nivel (incluido el reinicio a nivel 1, donde vuelve a `BASE_BALL_SPEED`).
- El ángulo de lanzamiento inicial se mantiene en 45° (`Math.SQRT1_2` en ambos ejes), igual proporción que los valores fijos actuales (4, -4), solo que ahora escalado por `Ball.speed`.
- `resetGame()` (game.js) reinicia con `GameState.level = 1`, llama a `setBallSpeedForLevel(1)` y `createBlocks(1)`.
- La transición a `'levelup'` (no último nivel) o a `'win'` (último nivel) ocurre en el mismo punto donde hoy se decide `'win'`: cuando `allBlocksDestroyed() && Explosions.length === 0`.

## Implementation plan

1. **Crear `levels.js` y adaptar `createBlocks` a un nivel.** Crear el archivo con `LEVELS`, `TOTAL_LEVELS` e `isLastLevel(level)` (ver modelo de datos), añadiendo `<script src="levels.js"></script>` en `index.html` antes de `blocks.js`. En `game.js`, añadir `GameState.level = 1`. En `blocks.js`, cambiar `createBlocks()` por `createBlocks(level)`: usa `LEVELS[level - 1]` y solo empuja un bloque a `Blocks` cuando la celda es `'X'` (las `'.'` no generan bloque). Actualizar las llamadas existentes (`handleKeyDown` al iniciar partida y `resetGame()`) para pasar `GameState.level`. *Prueba manual:* iniciar partida y comprobar que la cuadrícula se ve igual que antes (nivel 1 = grid completo, sin huecos), sin errores en consola.

2. **Mostrar el nivel en el HUD.** En `drawHUD` (`game.js`), añadir el texto "Nivel: X" (usando `GameState.level`) junto a puntuación y vidas. *Prueba manual:* iniciar partida y ver "Nivel: 1" en el HUD.

3. **Velocidad de bola escalada por nivel.** En `ball.js`, añadir `BASE_BALL_SPEED = 5.6`, `SPEED_INCREASE_PER_LEVEL = 0.05` y `setBallSpeedForLevel(level)`; cambiar `resetBall()` para derivar `dx`/`dy` de `Ball.speed` a 45° (`Math.SQRT1_2`) en vez de los valores fijos `4`/`-4`. Llamar a `setBallSpeedForLevel(GameState.level)` al arrancar la partida (`handleKeyDown` desde `'start'`) y en `resetGame()`. *Prueba manual:* jugar el nivel 1 y confirmar que la bola se comporta igual que antes (misma velocidad base, lanzamiento a 45°), sin errores.

4. **Detectar fin de nivel y mostrar transición.** En `update()` (`game.js`), cuando `allBlocksDestroyed() && Explosions.length === 0`: si `isLastLevel(GameState.level)` pasar a `'win'` (como hoy); si no, pasar a `'levelup'`. Añadir `drawLevelUpScreen(ctx)` (mismo estilo que `drawWinScreen`, sin botón) con el texto "Nivel X superado", invocada desde `draw()` cuando `screen === 'levelup'`. *Prueba manual:* reducir temporalmente el nivel 1 a pocos bloques, destruirlos todos y comprobar que aparece "Nivel 1 superado" en vez de ir directo a la pantalla de victoria.

5. **Avanzar al siguiente nivel.** En `levels.js`, añadir `goToNextLevel()` (ver modelo de datos). En `handleKeyDown` (`game.js`), añadir un caso para `screen === 'levelup'` que llama a `goToNextLevel()` con cualquier tecla. *Prueba manual:* desde "Nivel 1 superado", pulsar cualquier tecla y comprobar que aparece el nivel 2 con su patrón en diamante, la bola se nota más rápida (+5%), paleta y bola se reposicionan, y que puntuación/vidas se mantienen.

6. **Reinicio completo siempre a nivel 1.** En `resetGame()` (`game.js`), fijar `GameState.level = 1`, llamar a `setBallSpeedForLevel(1)` y `createBlocks(1)`. *Prueba manual:* avanzar hasta el nivel 2 o 3, perder todas las vidas (o pulsar "Reiniciar" desde victoria/game over), y comprobar que la partida siguiente arranca en "Nivel: 1", con la cuadrícula completa y la velocidad base.

## Acceptance criteria

- [X] El juego tiene 3 niveles fijos, cada uno con un patrón de huecos distinto en la cuadrícula de bloques (nivel 1 sin huecos, nivel 2 en diamante, nivel 3 en tablero de ajedrez), usando siempre los mismos colores por fila.
- [X] El HUD muestra "Nivel: X" durante `'playing'`/`'paused'`, actualizado al cambiar de nivel.
- [X] La velocidad de la bola aumenta un 5% en cada nivel respecto al anterior (nivel 2 = base × 1.05, nivel 3 = base × 1.05²); en el nivel 1 la velocidad es idéntica a la del MVP actual.
- [X] Al destruir todos los bloques de un nivel que no es el último, se muestra la pantalla "Nivel X superado" (no la de victoria) solo después de que termine la última animación de explosión.
- [X] Pulsar cualquier tecla desde "Nivel X superado" genera el siguiente nivel, reposiciona paleta y bola, aplica la nueva velocidad de bola, y conserva la puntuación y las vidas actuales.
- [X] Al destruir todos los bloques del nivel 3 (el último), se muestra la pantalla de victoria final existente (SPEC 01), no la de "Nivel X superado".
- [x] Al llegar a 0 vidas, o al pulsar "Reiniciar" desde game over o victoria, la partida siguiente arranca siempre en el nivel 1, con velocidad base y la cuadrícula completa, y puntuación/vidas reiniciadas.
- [X] La física de la bola, el sistema de puntuación (10 puntos fijos por bloque) y las animaciones de explosión (SPEC 02) siguen funcionando igual, salvo por el aumento de velocidad entre niveles.
- [X] El juego sigue cargando sin errores en la consola durante toda la progresión de los 3 niveles.

## Decisions

- **Sí:** 3 niveles fijos con layouts hardcodeados en `levels.js` (sin generación aleatoria/procedural). Mantiene el alcance controlado y predecible.
- **No:** generación aleatoria o procedural de niveles. Añade complejidad de balanceo que no se ha pedido.
- **Sí:** los colores por fila (`ROW_COLORS`) se mantienen fijos en los 3 niveles; solo cambian los huecos y la velocidad de la bola. Mantiene el modelo de datos simple y coherente visualmente entre niveles.
- **No:** colores distintos por nivel. Añadiría una dimensión de datos extra sin aportar al objetivo pedido.
- **Sí:** la velocidad de la bola (`Ball.speed`) aumenta un 5% por nivel, derivada mediante `setBallSpeedForLevel()` en vez de los valores fijos `dx=4`/`dy=-4` de hoy. Es un requisito explícito del usuario y reutiliza el campo `Ball.speed` que ya existía (usado en el rebote de paleta).
- **Sí:** los 3 niveles usan la misma cuadrícula 6x10 (`BLOCK_ROWS`/`BLOCK_COLS` sin cambios), representada como strings `'X'`/`'.'` por fila. Mantiene estable el posicionamiento/centrado ya validado en el MVP.
- **No:** variar filas/columnas por nivel. Complicaría `createBlocks` y el centrado del grid sin aportar variedad relevante frente a simplemente usar huecos.
- **Sí:** nuevo archivo `levels.js` separado de `blocks.js`/`game.js`. Sigue la convención existente de módulos por entidad y aísla los datos de nivel de la lógica de colisión/dibujo.
- **Sí:** la pantalla "Nivel X superado" se avanza con cualquier tecla, igual que la pantalla de inicio. Mantiene consistencia con el flujo de teclado ya usado y evita duplicar la lógica de detección de clicks del botón "Reiniciar".
- **No:** botón "Continuar" clicable en la pantalla de nivel. Añadiría una segunda vía de interacción para el mismo propósito sin necesidad.
- **Sí:** perder todas las vidas o pulsar "Reiniciar" siempre vuelve al nivel 1. Es el comportamiento más simple: un game over es "empezar de cero", no "reintentar el nivel actual".
- **No:** "Reiniciar" mantiene el nivel alcanzado. Complicaría el estado persistido entre partidas sin que se haya pedido persistencia (fuera de alcance).
- **Sí:** paleta y bola se reposicionan (`resetPaddle`/`resetBall`) al empezar cada nivel nuevo, igual que al reiniciar partida completa. Da un punto de partida predecible en cada nivel, sin arrastrar posición/ángulo del nivel anterior.

## Identified risks

- **`Ball.speed` sin inicializar antes del primer `resetBall()`.** Si `setBallSpeedForLevel(1)` no se llama antes del primer lanzamiento de la bola, `resetBall()` calcularía `dx`/`dy` a partir de un `Ball.speed` no definido. Mitigación: el paso 3 del plan llama explícitamente a `setBallSpeedForLevel(GameState.level)` en el mismo punto donde hoy arranca la partida (`handleKeyDown` desde `'start'`) y en `resetGame()`, antes de cualquier `resetBall()`.
- **El patrón de nivel 3 (tablero de ajedrez) puede alargar mucho la partida.** Al estar los bloques aislados por huecos, encadenar impactos es más difícil, lo que podría hacer el nivel sensiblemente más largo que los otros dos. Mitigación: es un riesgo de diseño de dificultad, no de correctitud; si tras probarlo se siente desbalanceado, se ajusta el patrón de `LEVELS[2]` sin tocar el resto del sistema.
- **Olvidar resetear `GameState.level`/`Ball.speed` en algún camino de reinicio.** Si `resetGame()` no fijara `level = 1` y `setBallSpeedForLevel(1)`, un "Reiniciar" desde game over o victoria arrancaría con la velocidad/nivel del intento anterior. Mitigación: el paso 6 del plan y el criterio de aceptación correspondiente verifican explícitamente que todo camino de reinicio vuelve al nivel 1 con velocidad base.
