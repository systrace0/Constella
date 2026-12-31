# Constella

Constella finds the smallest satellite constellation that covers a place, then lets you try to break it.

## Status

Milestone 0: the project skeleton. There is no simulator yet; it arrives in Milestone 1. Today the web page is a placeholder and `core` holds only the Earth constants.

## How it works

The design of the simulation:

```
design --> satellites --> positions at time t --> coverage at time t
                                                    |          |
                              live view: once per frame      full day: in a loop
```

`packages/core` holds plain functions that take time as an input, and `packages/web` owns the clock, rendering, and controls. `core` never touches the browser, so the same code can run in Node tests and in the page; its TypeScript config omits the DOM library, so browser usage fails the type check.

## Getting started

You need Node 26 or newer.

```sh
npm ci
npm run dev
```

Checks:

```sh
npm run typecheck
npm test
npm run build
```

## Milestones

Details and acceptance criteria are in [docs/milestones.md](docs/milestones.md).

- M0: Skeleton. Workspaces, checks, and CI.
- M1: Watch it fly. The default constellation orbits a rotating Earth.
- M2: Design it and see live coverage.
- M3: Analyze a full day of coverage.
- M4: Find the smallest constellation for a place, then break it.

## How it is built

The owner directs AI agents and writes the core orbit functions (orbital period, satellite position, coverage radius) themselves. See the [design](docs/superpowers/specs/2026-12-31-constella-design.md), the [task specs](docs/tasks/), and the [agent definitions](.claude/agents/).

## License

[MIT](LICENSE)
