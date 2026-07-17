# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

An Arkanoid/Breakout game built with plain HTML, CSS, and JavaScript — **zero dependencies**. There is no build system, package manager, test runner, or linter configured (and none should be introduced unless the user asks for it — this is meant to stay dependency-free). The game runs by opening `index.html` directly / serving the folder statically; scripts are loaded as plain `<script>` tags in dependency order (see `index.html`), not modules.

Implemented so far (see `specs/` for the authoritative history):

- **SPEC 01 — MVP Arkanoid jugable**: single fixed level, keyboard-controlled paddle, ball physics with variable bounce angle, 3 lives, scoring, pause, start/win/game-over screens.
- **SPEC 02 — Animación de destrucción de bloques**: 4-frame cosmetic explosion on block destruction, reusing `EXPLOSION_FRAMES` from the spritesheet.
- **SPEC 03 — Sonido de rebote y rotura de bloques**: bounce/break sound effects with a mute toggle (`S` key).
- **SPEC 04 — Niveles múltiples**: 3 fixed levels with different gap patterns, level shown in the HUD, `'levelup'` transition screen, ball speed +5% per level.

## Architecture

Plain global-scope scripts, no modules/bundler. Load order in `index.html` matters (each file assumes the previous ones' globals already exist):

1. `assets/spritesheet.js` — sprite/asset loading (see Assets below).
2. `paddle.js` — `Paddle` state, input handling, `updatePaddle`/`drawPaddle`/`resetPaddle`.
3. `ball.js` — `Ball` state, physics (wall/paddle/block collision, bounce angle), bounce sound, `setBallSpeedForLevel`.
4. `levels.js` — `LEVELS` layout data (`'X'`/`'.'` grids), `goToNextLevel`/`isLastLevel`.
5. `blocks.js` — `Blocks`/`Explosions` state, grid generation (`createBlocks`), collision-destruction side effects, break sound, explosion animation.
6. `game.js` — `GameState` (the screen state machine), HUD, all screen overlays (start/pause/levelup/win/gameover), `update`/`draw` orchestration, top-level `keydown` handling (pause, mute, restart, advance level).
7. `main.js` — canvas/context setup, `requestAnimationFrame` loop, kicks off after `loadSpritesheet`.

**Screen state machine** (`GameState.screen` in `game.js`): `'start' → 'playing' ⇄ 'paused'`, then on clearing a level either `'levelup'` (loops back to `'playing'` on the next level) or `'win'` (last level cleared) or `'gameover'` (lives reach 0). Each screen has a dedicated `draw*Screen` function in `game.js`; `update()`/`draw()` branch on `GameState.screen`. When adding a new screen or transition, follow this existing pattern rather than introducing a separate state mechanism.

**Timestamp-driven animation**: `main.js`'s `requestAnimationFrame` timestamp flows into `update(timestamp)` → `updateBall`/`updateExplosions`, so explosion frame math is derived from elapsed wall-clock time rather than frame counters. Pausing captures `pauseStartTime` and calls `shiftExplosions` on resume so explosions don't jump when unpaused.

**Sound effects**: played inline in the module that causes them (`ball.js` for bounces, `blocks.js` for breaks) via `new Audio(src)` per event — no shared sound module. Both check `GameState.muted` before playing. Follow this pattern (no new sound abstraction) unless the user asks to change it.

## Workflow: spec-driven development

This repo uses a custom two-phase spec workflow implemented as Claude Code skills in `.claude/skills/`. Use this workflow for any non-trivial feature work instead of jumping straight into code — every feature implemented so far (`specs/01`–`04`) went through it.

- **`/spec <feature description>`** (`.claude/skills/spec/SKILL.md`) — Guided spec design. Reads `CLAUDE.md` and the existing specs for context, asks clarifying questions in blocks of 3–5, then builds a spec section-by-section with user confirmation, and saves it to `specs/NN-slug.md` (see `.claude/skills/spec/template.md` for the exact structure: header/status, scope in/out, data model, implementation plan, acceptance criteria, decisions taken/discarded, risks). Writes **no code**. New specs are saved with `Status: Draft`, and reference which prior specs they depend on (see the `**Depends on:**` line in `specs/02`–`04`).
- **`/spec-impl <NN-slug>`** (`.claude/skills/spec-impl/SKILL.md`) — Implements an approved spec. It will only proceed if the spec's status means "Approved" (in any language); otherwise it stops. It creates/switches to a git branch named `spec-NN-slug` (behavior controlled by `AutoCreateBranch` in `specs/.spec-config.yml`, default `true`), then implements the plan **one step at a time**, pausing after each step for the user to review the diff before continuing. Once merged, the spec's `Status` is updated to `Implemented` (see `specs/01`–`04`) — treat that as the changelog of record instead of duplicating it here.

To add a new feature: run `/spec <description>` first to produce `specs/05-*.md`, get it to `Status: Approved`, then run `/spec-impl 05-slug`.

## Assets

- `assets/spritesheet-breakout.png` + `assets/spritesheet.js` — the sprite sheet and its JS accessor. `spritesheet.js` defines pixel-rect lookups in `SPRITES` (paddle, ball, `blocks.<color>` for gray/red/yellow/cyan/magenta/hotpink/green) and `EXPLOSION_FRAMES` (4-frame animation per color, `EXPLOSION_DURATION = 150`ms). It loads the PNG onto an offscreen canvas (`loadSpritesheet(cb)`) and exposes `drawSprite(ctx, name, x, y, w, h)` / `drawFrame(ctx, frame, x, y, w, h)` for blitting. Block sprites are addressed as `block_<color>` (e.g. `block_red`) through `drawSprite`.
- `assets/sounds/ball-bounce.mp3`, `assets/sounds/break-sound.mp3` — sound effects for ball bounces and brick breaks, played via `new Audio()` (see Architecture above).

Game code reuses this spritesheet module rather than loading raw image coordinates elsewhere — keep doing so for new sprites/animations.
