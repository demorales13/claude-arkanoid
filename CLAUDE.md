# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

An Arkanoid/Breakout game built with plain HTML, CSS, and JavaScript — **zero dependencies**. As of now nothing is implemented yet: the repository only contains a README, art/sound assets, and the spec-driven workflow tooling described below. There is no build system, package manager, test runner, or linter configured (and none should be introduced unless the user asks for it — this is meant to stay dependency-free).

## Workflow: spec-driven development

This repo uses a custom two-phase spec workflow implemented as Claude Code skills in `.claude/skills/`. Prefer this workflow for any non-trivial feature work instead of jumping straight into code.

- **`/spec <feature description>`** (`.claude/skills/spec/SKILL.md`) — Guided spec design. Asks clarifying questions in phases, then builds a spec section-by-section with user confirmation, and saves it to `specs/NN-slug.md` (see `.claude/skills/spec/template.md` for the exact structure: header/status, scope in/out, data model, implementation plan, acceptance criteria, decisions taken/discarded, risks). Writes **no code**. New specs are saved with `Status: Draft`.
- **`/spec-impl <NN-slug>`** (`.claude/skills/spec-impl/SKILL.md`) — Implements an approved spec. It will only proceed if the spec's status means "Approved" (in any language); otherwise it stops. It creates/switches to a git branch named `spec-NN-slug` (behavior controlled by `AutoCreateBranch` in `specs/.spec-config.yml`, default `true`), then implements the plan **one step at a time**, pausing after each step for the user to review the diff before continuing.

Since neither `specs/` nor a git repository exists yet, the first feature (likely the MVP game itself) should start with `/spec` to produce `specs/01-*.md` before any implementation begins.

## Assets

- `assets/spritesheet-breakout.png` + `assets/spritesheet.js` — the sprite sheet and its JS accessor. `spritesheet.js` defines pixel-rect lookups in `SPRITES` (paddle, ball, `blocks.<color>` for gray/red/yellow/cyan/magenta/hotpink/green) and `EXPLOSION_FRAMES` (4-frame animation per color, `EXPLOSION_DURATION = 150`ms). It loads the PNG onto an offscreen canvas (`loadSpritesheet(cb)`) and exposes `drawSprite(ctx, name, x, y, w, h)` / `drawFrame(ctx, frame, x, y, w, h)` for blitting. Block sprites are addressed as `block_<color>` (e.g. `block_red`) through `drawSprite`.
- `assets/sounds/ball-bounce.mp3`, `assets/sounds/break-sound.mp3` — sound effects for ball bounces and brick breaks.

Future game code should reuse this spritesheet module rather than loading raw image coordinates elsewhere.
