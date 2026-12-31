# Constella: Project Rules

Constella finds the smallest satellite constellation that covers a place, then lets you try to break it.

The approved design is `docs/superpowers/specs/2026-12-31-constella-design.md`. If a task spec conflicts with it, stop and report the conflict.

## Rules

- **English only** in code, comments, docs, commits, and pull requests.
- **Never commit to `main`.** One task, one branch, one pull request. Only the owner merges.
- **Stay in scope.** Build what the task spec says. Report other ideas or problems instead of acting on them.
- **Agents write the code; the owner steers and evaluates.** Orbital period, satellite position, and coverage radius are the core functions: write them to be read and explained, with comments on the physics.
- **Report honestly.** Say what failed, what was skipped, and what was not measured. Never weaken or delete a test to make it pass.

## Code

- `packages/core` is plain functions that take time as an input. No clock, no DOM, no Three.js, no runtime dependencies.
- `packages/web` owns the clock, rendering, and controls. It holds no orbit or coverage math.
- Inside `core`: kilometers, seconds, radians. Degrees appear only in design inputs and the UI.
- Strict TypeScript. No `any`, no `@ts-ignore`.
- Keep functions small. Comments explain the physics or the reason, not the syntax.
- No new dependency unless the task spec names it.

## Reference values

| Check | Expected |
|---|---|
| Period at 550 km | 95.6 ± 0.1 min |
| Ground-track shift per orbit at 550 km | 24.0° ± 0.1° west |
| Coverage radius at 550 km, 25° elevation | 8.45° ± 0.01° |
| Highest satellite latitude, 53° inclination | 53° |
| Highest covered latitude, default design | below 61.5° |

If code disagrees with this table, treat the code as wrong until shown otherwise.

## Commands

These exist once the M0 skeleton is merged: `npm run typecheck`, `npm test`, `npm run build`, `npm run dev`.

## Workflow

1. The orchestrator (the main session) writes a spec in `docs/tasks/`.
2. `implementer` builds it on a feature branch, tests first.
3. `tester` runs every check and reports.
4. `reviewer` reviews the diff against the spec.
5. Findings go back to `implementer`. After two failed rounds, the orchestrator stops and asks the owner.
6. The orchestrator opens the pull request.
7. `tutor` explains it briefly, without questions.
8. The owner merges it once they can explain it.
