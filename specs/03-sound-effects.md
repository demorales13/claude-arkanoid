# SPEC 03 — Sonido de rebote y rotura de bloques

> **Status:** Implemented
> **Depends on:** SPEC 01 — MVP Arkanoid jugable, SPEC 02 — Animación de destrucción de bloques
> **Date:** 2026-07-17
> **Objective:** Añadir efecto de sonido de rebote (paredes/paleta) y efecto de sonido de rotura de bloque, con una tecla de silenciar/activar (S), reutilizando los archivos de audio ya existentes en `assets/sounds/`.

## Scope

**In:**

- Efecto de sonido `assets/sounds/ball-bounce.mp3` al rebotar la bola contra las paredes laterales, el techo y la paleta.
- Efecto de sonido `assets/sounds/break-sound.mp3` al destruir un bloque (en el mismo impacto en que se rompe, sin sonido de rebote adicional en ese evento).
- Volumen fijo moderado (0.5) para ambos efectos, sin control de volumen en UI.
- Reproducción con `HTMLAudioElement` (`new Audio(...)`), permitiendo solapamiento entre efectos concurrentes (varios bloques rotos casi a la vez, o rebote justo tras rotura).
- Tecla **S** que alterna un flag global `GameState.muted`; con el mute activo no se reproduce ningún efecto nuevo. Funciona en cualquier pantalla (`start`, `playing`, `paused`, `win`, `gameover`).
- Indicador textual pequeño en el HUD (durante `'playing'`/`'paused'`) que muestra el estado del sonido (ej. "Sonido: ON"/"Sonido: OFF").
- La lógica de reproducción vive directamente en `ball.js` (rebotes) y `blocks.js` (rotura), sin un módulo nuevo dedicado a sonido.

**Out of scope (para specs futuras):**

- Control de volumen ajustable por el usuario (slider, teclas +/-).
- Música de fondo o loops continuos.
- Sonidos para otros eventos (perder una vida, victoria, game over, pausa).
- Persistencia de la preferencia de mute entre recargas (localStorage).
- Precarga/gestión avanzada de audio (Web Audio API, buffers, pool de instancias reutilizables) — se usa `new Audio()` simple por evento.

## Data model

```js
// game.js — nuevo flag global de silenciado
GameState.muted = false;

// ball.js — sonido de rebote, ya existente el resto de Ball
const BOUNCE_SOUND_SRC = 'assets/sounds/ball-bounce.mp3';
const SOUND_VOLUME = 0.5;

function playBounceSound() {
  if ( GameState.muted ) return;
  const audio = new Audio( BOUNCE_SOUND_SRC );
  audio.volume = SOUND_VOLUME;
  audio.play();
}

// blocks.js — sonido de rotura
const BREAK_SOUND_SRC = 'assets/sounds/break-sound.mp3';

function playBreakSound() {
  if ( GameState.muted ) return;
  const audio = new Audio( BREAK_SOUND_SRC );
  audio.volume = SOUND_VOLUME;
  audio.play();
}
```

Convenciones:

- Cada llamada crea una nueva instancia `Audio`, así que los efectos se pueden solapar sin cortar al anterior (no hay pool ni reutilización).
- `SOUND_VOLUME` (0.5) se define una vez por archivo y se reutiliza en cada instancia creada.
- `GameState.muted` es la única fuente de verdad de silenciado; se consulta al inicio de cada `playXxxSound()`, antes de crear el `Audio`.
- En la colisión bola-bloque (`checkBlockCollision` en `ball.js`), solo se llama a `playBreakSound()` — no se llama a `playBounceSound()` para ese mismo impacto, aunque la bola también rebote físicamente.

## Implementation plan

1. **Flag de mute y tecla `S`.** En `game.js`, añadir `GameState.muted = false` y, en `handleKeyDown`, un caso para `e.key === 's' || e.key === 'S'` que alterne `GameState.muted`, funcionando sin importar `GameState.screen`. *Prueba manual:* pulsar `S` en cualquier pantalla y confirmar por consola (log temporal) que el flag alterna entre `true`/`false`.

2. **Indicador en el HUD.** En `drawHUD` (`game.js`), añadir un texto pequeño (ej. `Sonido: ON` / `Sonido: OFF`) en una esquina libre del HUD, visible durante `'playing'` y `'paused'`. *Prueba manual:* iniciar partida, ver el indicador en "ON"; pulsar `S` y ver que cambia a "OFF" en tiempo real.

3. **Sonido de rebote.** En `ball.js`, añadir `BOUNCE_SOUND_SRC`, `SOUND_VOLUME` y `playBounceSound()`, y llamarla en los tres puntos de rebote contra paredes/techo dentro de `updateBall` y al final de `checkPaddleCollision` (tras el rebote válido en la paleta). *Prueba manual:* jugar y confirmar que se oye el sonido al rebotar en paredes laterales, techo y paleta; con mute activo (`S`), confirmar que no suena nada.

4. **Sonido de rotura.** En `blocks.js`, añadir `BREAK_SOUND_SRC` y `playBreakSound()`; en `ball.js`, dentro de `checkBlockCollision`, llamar a `playBreakSound()` junto a `spawnExplosion` (sin llamar a `playBounceSound()` en ese mismo impacto). *Prueba manual:* romper un bloque y confirmar que solo suena el efecto de rotura (no el de rebote) en ese impacto; romper varios bloques seguidos y confirmar que los sonidos se solapan sin cortarse.

## Acceptance criteria

- [X] Al rebotar la bola contra una pared lateral, el techo o la paleta, se reproduce `ball-bounce.mp3`.
- [X] Al destruir un bloque, se reproduce `break-sound.mp3` y **no** se reproduce `ball-bounce.mp3` en ese mismo impacto.
- [X] Ambos efectos usan volumen fijo 0.5.
- [X] Romper varios bloques en rápida sucesión (o encadenar rebotes rápidos) reproduce los sonidos solapados, sin cortar al anterior.
- [X] Pulsar `S` silencia todos los efectos de sonido nuevos (rebote y rotura) hasta volver a pulsar `S`.
- [X] La tecla `S` funciona en cualquier pantalla (`start`, `playing`, `paused`, `win`, `gameover`).
- [X] El HUD muestra el estado del sonido ("Sonido: ON"/"Sonido: OFF") durante `'playing'` y `'paused'`, actualizado en tiempo real al pulsar `S`.
- [X] La física de la bola, el score y las explosiones existentes (SPEC 01, SPEC 02) no cambian de comportamiento.
- [X] El juego sigue cargando sin errores en la consola.

## Decisions

- **Sí:** al romper un bloque solo suena `break-sound.mp3`, no también `ball-bounce.mp3`. Es un requisito explícito del usuario, evita solapar dos efectos distintos en el mismo impacto.
- **Sí:** sonido de rebote cubre paredes + techo + paleta. Es el comportamiento clásico de Arkanoid — todo golpe "elástico" de la bola suena igual.
- **No:** sonido de rebote solo en la paleta. Dejaría las paredes en silencio, una experiencia incompleta.
- **Sí:** `new Audio(...)` (HTMLAudioElement) por cada reproducción, sin pool. Cero dependencias, coherente con el resto del proyecto; el coste de crear instancias es despreciable para efectos cortos y poco frecuentes.
- **No:** Web Audio API. Añade complejidad de carga asíncrona (`decodeAudioData`) que no aporta nada a este alcance.
- **Sí:** permitir solapamiento de sonidos en lugar de reiniciar/cortar el anterior. Con varios bloques rotos casi a la vez, cortar sonidos se sentiría "picado"; solapar es la sensación arcade esperada.
- **Sí:** lógica de sonido dentro de `ball.js` y `blocks.js` (no un `sounds.js` nuevo). Mantiene el sonido junto al evento que lo dispara, sin introducir una capa de indirección para solo dos efectos.
- **Sí:** flag `GameState.muted` centralizado en `game.js`. Es el único estado global compartido entre `ball.js` y `blocks.js`; evita duplicar el flag en cada módulo.
- **Sí:** tecla `S` para mute, sin persistencia en localStorage. El mute es una preferencia de sesión; persistirla es una mejora para otra spec si se pide.
- **Sí:** volumen fijo 0.5 sin UI de ajuste. Evita añadir un control nuevo para un caso de uso no pedido.
- **No:** indicador visual del mute (se descartó inicialmente y luego se decidió incluirlo). Se incluye un texto pequeño en el HUD porque sin feedback visual el jugador no sabría si el mute está activo tras pulsar `S`.

## Identified risks

- **`audio.play()` devuelve una promesa que puede rechazarse** (ej. si el navegador bloquea la reproducción por política de autoplay). Sin manejarla, aparecería un "Uncaught (in promise)" en consola, violando el criterio de "sin errores en consola". Mitigación: encadenar `.catch(() => {})` (silencioso) en cada `playBounceSound()`/`playBreakSound()`.
- **Acumulación de instancias `Audio`.** Crear una instancia nueva por evento sin pool podría, en teoría, acumular objetos si el navegador no libera memoria a tiempo. Mitigación: el riesgo es despreciable para la cadencia de eventos de este juego (rebotes/roturas puntuales, no continuos); no se introduce pool a menos que se observe un problema real.

## What is **not** in this spec

- Control de volumen ajustable por el usuario (slider, teclas +/-).
- Música de fondo o loops continuos.
- Sonidos para otros eventos (perder una vida, victoria, game over, pausa).
- Persistencia de la preferencia de mute entre recargas (localStorage).
- Precarga/gestión avanzada de audio (Web Audio API, pool de instancias reutilizables).

Cada uno de estos, si se implementa, va en su propia spec.
