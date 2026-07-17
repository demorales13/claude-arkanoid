# SPEC 02 — Animación de destrucción de bloques

> **Status:** Implemented
> **Depends on:** SPEC 01 — MVP Arkanoid jugable
> **Date:** 2026-07-17
> **Objective:** Añadir una animación de explosión cosmética de 4 frames (~150ms) al destruir cada bloque, reutilizando `EXPLOSION_FRAMES` del spritesheet, sin alterar la física, la puntuación ni las condiciones de victoria/derrota ya existentes.

## Scope

**In:**

- Animación de explosión de 4 frames por bloque destruido, reutilizando `EXPLOSION_FRAMES` y `EXPLOSION_DURATION` (150ms) de `assets/spritesheet.js` vía `drawFrame`.
- La explosión se dibuja en la posición y tamaño del bloque destruido, con el color correspondiente a su fila.
- Nuevo array `Explosions` en `blocks.js` que guarda las explosiones activas y su tiempo de inicio.
- Modelo de tiempo basado en timestamp: `main.js` pasa el `timestamp` de `requestAnimationFrame` al `update`, y se calcula el frame de cada explosión a partir del tiempo transcurrido.
- Las explosiones se congelan durante `'paused'` (no avanzan mientras el juego está pausado).
- La transición a `'win'` se retrasa hasta que no queden explosiones activas, para que se vea explotar el último bloque.
- Limpieza automática: una explosión se elimina del array cuando termina su animación.

**Out of scope (para specs futuras):**

- Sonido de rotura (`break-sound.mp3`) — sigue en su propia spec de audio.
- Cualquier cambio en la física de la bola, el rebote o los puntos por bloque (10 fijos).
- Partículas, sacudida de pantalla (screen shake), destellos u otros efectos más allá de los 4 frames del spritesheet.
- Animaciones para otros eventos (rebote en paleta, pérdida de vida, aparición de bloques).
- Bloques de varios impactos o que dejen escombros persistentes.

## Data model

```js
// blocks.js — nuevo estado para explosiones activas
let Explosions = [];

// Una explosión individual (se crea al destruir un bloque)
// {
//   x, y,              // esquina superior-izquierda (misma que el bloque)
//   width, height,     // BLOCK_WIDTH x BLOCK_HEIGHT
//   color,             // color de la fila del bloque (clave de EXPLOSION_FRAMES)
//   startTime,         // timestamp (ms) en que empezó la explosión
// }

// spritesheet.js (ya existente, se reutiliza tal cual):
//   EXPLOSION_FRAMES[color] -> array de 4 frames { sx, sy, sw, sh }
//   EXPLOSION_DURATION = 150  // ms totales de la animación (~37.5ms por frame)
```

Convenciones:

- Cada explosión dura `EXPLOSION_DURATION` (150ms) repartida entre los 4 frames de `EXPLOSION_FRAMES[color]`.
- El frame activo se calcula por tiempo transcurrido: `frameIndex = floor((now - startTime) / (EXPLOSION_DURATION / 4))`, acotado a `[0, 3]`.
- Una explosión se considera terminada cuando `now - startTime >= EXPLOSION_DURATION`, y entonces se elimina de `Explosions`.
- `Explosions` se vacía en `createBlocks()` (reinicio de partida) para que no queden explosiones colgando entre partidas.
- El avance por tiempo se congela en pausa desplazando `startTime` (o no acumulando tiempo mientras `screen === 'paused'`), de modo que la animación no salte al reanudar.

## Implementation plan

1. **Propagar el tiempo al bucle.** En `main.js`, `requestAnimationFrame` ya recibe un `timestamp`; pasarlo a `update(timestamp)` (y conservarlo accesible para el `draw`). En `game.js`, `update` acepta el parámetro de tiempo aunque todavía no lo use nadie más. *Prueba manual:* el juego sigue funcionando igual que antes, sin errores en consola (log temporal del timestamp para confirmar que llega).

2. **Crear la explosión al destruir un bloque.** En `blocks.js`, añadir `Explosions = []`, vaciarlo en `createBlocks()`, y una función `spawnExplosion(block, now)` que empuja una explosión con la posición/tamaño/color del bloque y `startTime = now`. En `ball.js`, dentro de `checkBlockCollision`, tras marcar `block.alive = false` y sumar puntos, llamar a `spawnExplosion(block, now)` (pasando el tiempo actual). *Prueba manual:* romper un bloque y comprobar por log que `Explosions` crece con los datos correctos (el bloque desaparece igual que antes).

3. **Dibujar y actualizar las explosiones.** En `blocks.js`, añadir `updateExplosions(now)` (elimina las que ya superaron `EXPLOSION_DURATION`) y `drawExplosions(ctx, now)` (calcula el `frameIndex` por tiempo y usa `drawFrame` con `EXPLOSION_FRAMES[color][frameIndex]`). Llamar a `updateExplosions` desde `update` y a `drawExplosions` desde `draw`, en los estados `'playing'` y `'paused'`. *Prueba manual:* romper varios bloques y ver la animación de explosión de 4 frames reproducirse en su sitio y desaparecer sola.

4. **Congelar las explosiones en pausa.** Ajustar `update`/el paso de tiempo para que, mientras `screen === 'paused'`, el tiempo transcurrido no avance para las explosiones (desplazando `startTime` por el delta pausado, o no llamando a `updateExplosions` y compensando al reanudar). *Prueba manual:* romper un bloque, pausar de inmediato con `P`, comprobar que la explosión queda congelada en un frame; reanudar y ver que continúa desde donde estaba, no saltada al final.

5. **Retrasar la victoria hasta que terminen las explosiones.** En `update` (`game.js`), la transición a `'win'` solo ocurre cuando `allBlocksDestroyed()` **y** `Explosions.length === 0`. *Prueba manual:* destruir el último bloque (reduciendo la cuadrícula temporalmente si hace falta) y comprobar que la pantalla de victoria aparece justo después de que se vea explotar el último bloque, no antes.

## Acceptance criteria

- [ ] Al destruir un bloque, se reproduce en su posición una animación de explosión de 4 frames usando `EXPLOSION_FRAMES` del color de su fila.
- [ ] La explosión dura aproximadamente 150ms (`EXPLOSION_DURATION`) y luego desaparece sola, sin dejar residuos en pantalla.
- [ ] La animación mantiene la misma duración con independencia de los FPS (modelo basado en timestamp, no en conteo de frames).
- [ ] El bloque deja de colisionar y suma sus 10 puntos en el mismo frame del impacto: la física y la puntuación son idénticas a las del MVP.
- [ ] Se pueden reproducir varias explosiones a la vez sin errores ni interferencias entre ellas.
- [ ] Al pausar con `P` durante una explosión, la animación se congela; al reanudar, continúa desde donde se quedó (no salta al final ni se reinicia).
- [ ] La pantalla de victoria solo aparece cuando ya no queda ninguna explosión activa, de modo que se ve explotar el último bloque.
- [ ] Al reiniciar la partida no quedan explosiones colgando de la partida anterior.
- [ ] El juego sigue cargando sin errores en la consola.

## Decisions

- **Sí:** la explosión es puramente cosmética; el bloque muere y puntúa en el frame del impacto. Mantiene intacta la física ya validada del MVP y desacopla lo visual de la jugabilidad.
- **No:** mantener el bloque colisionable/vivo durante la animación. Cambiaría el feel del juego y reabriría la física de colisiones sin aportar nada.
- **Sí:** modelo de tiempo basado en el `timestamp` de `requestAnimationFrame` (delta-time). La animación dura 150ms reales aunque baje el framerate.
- **No:** avance por conteo de frames asumiendo 60fps. Se acelera o ralentiza si el framerate varía; es una fuente de bugs sutiles.
- **Sí:** array `Explosions` separado en `blocks.js`, independiente de `Blocks`. Mantiene limpia la lógica de colisión y facilita futuros efectos.
- **No:** guardar el estado de la explosión como campos en el propio bloque. Acopla animación y colisión en la misma estructura y ensucia `Blocks`.
- **Sí:** retrasar la transición a `'win'` hasta que `Explosions` esté vacío. Sin esto, la pantalla de victoria taparía la animación del último bloque.
- **Sí:** las explosiones se congelan en pausa. Coherente con el resto del juego, que ya se congela por completo en `'paused'`.
- **Sí:** sonido de rotura (`break-sound.mp3`) sigue fuera de alcance. Se integrará junto al resto del audio en su propia spec, para no mezclar sistemas.
- **Sí:** reutilizar `drawFrame` y `EXPLOSION_FRAMES` del spritesheet existente en lugar de cargar nuevas imágenes o dibujar partículas propias. Es justo el asset previsto para esto en el MVP.

## Identified risks

- **Congelado en pausa mal calculado.** Si el tiempo pausado no se compensa bien, al reanudar todas las explosiones activas saltarían directamente a su frame final (o desaparecerían). Mitigación: el paso 4 desplaza `startTime` por el delta pausado en lugar de usar tiempo absoluto sin compensar; se verifica con el criterio de pausa.
- **Introducir `timestamp` altera la física por accidente.** El MVP usa velocidades en px/frame; la spec solo usa el tiempo para las explosiones, no para mover bola/paleta. Mitigación: la decisión deja claro que la física no se toca; el criterio de aceptación lo cubre.
- **Frame fuera de rango.** Redondeos en el límite de los 150ms podrían pedir un frame índice 4. Mitigación: acotar `frameIndex` a `[0, 3]` explícitamente (ya recogido en el modelo de datos).
