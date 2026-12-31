# Constella: Design

Status: draft, awaiting approval

Items marked **(call)** were decided by the Orchestrator, not the project owner, and are open to correction.

## Intent

Constella is an interactive, browser-based simulator for Starlink-like satellite constellations, with coverage analysis.

It exists for two reasons:

1. The owner wants to learn agentic coding: specs, small tasks, pull requests, and verification of agent-written work.
2. The owner is interested in space technology and wants to understand how constellations behave.

Both reasons favor small, readable, verifiable steps over feature count.

## Goals

- Define a constellation (altitude, inclination, planes, satellites per plane) and watch it orbit a rotating Earth.
- See which areas are covered right now.
- See how well a design covers the Earth over a full day, and compare two designs.
- Hand-written orbit math in small, explained functions, tested against known values.
- Every milestone ends with something to open and play with.

## Non-goals (for now)

- Tracking real satellites (TLE data, SGP4).
- J2 nodal precession, drag, or eccentric orbits.
- Capacity, bandwidth, or user modeling; inter-satellite links; ground stations.
- Accounts, a backend, saved designs, deployment.
- A UI framework or a linter.

The project may grow later. That is not a reason to add extension points now.

## Anti-goals

The project has failed, even if it runs, when:

- the orbit math is hidden in a library or too dense to learn from;
- coverage can only be computed with a browser or a render loop;
- a pull request is too large for the owner to read and understand.

## Constraints

- English only, for all code, comments, docs, commits, and pull requests.
- All changes after the initial commit reach `main` through a pull request with passing CI. The owner merges.
- `packages/core` has no runtime dependencies and no browser access. Its TypeScript config omits the DOM library, so browser usage fails the type check.

## Approaches

| Approach | Trade-off |
|---|---|
| **A. Three.js (chosen by the owner)** | Small and flexible, and our own math moves everything. We build the globe, camera setup, and coverage overlay. |
| B. CesiumJS | Accurate Earth, maps, and time controls built in. Much larger, and its time and coordinate systems overlap the math the owner wants to learn. |

A was chosen because the goal is to understand constellations, not to display map data.

The owner mentioned a separate `packages/sim`. Simulation code lives in `packages/core` instead, since the no-browser rule already gives the required separation. **(call)**

## Structure

```
Constella/
├── .github/workflows/ci.yml   # type check, tests, build on every pull request
├── docs/
│   ├── milestones.md
│   ├── tasks/                 # one spec per Implementer task
│   └── superpowers/specs/     # design documents
├── packages/
│   ├── core/
│   │   └── src/
│   │       ├── orbit/         # period, position, Earth rotation
│   │       ├── constellation/ # design -> satellites
│   │       └── coverage/      # footprint, live, over time
│   └── web/                   # Three.js + Vite, plain HTML controls
├── package.json               # npm workspaces
└── tsconfig.base.json
```

Tooling **(call)**: npm workspaces, strict TypeScript, Vite for `web`, and Node's built-in test runner. Node runs TypeScript directly, so `core` needs no build step; `web` imports its source. Node 26 is used locally and in CI.

## The central rule

Simulation code is plain functions that take a time as input. They never read a clock.

```
design --> satellites --> positions at time t --> coverage at time t
                                                    |          |
                              live view: once per frame      full day: in a loop
```

`web` owns the clock, rendering, and controls. It holds no orbit or coverage math.

## Model

- **Time:** seconds since the simulation start. At `t = 0` the inertial and Earth-fixed frames are aligned.
- **Frames:** positions are computed in an inertial frame, then rotated into the Earth-fixed frame. Z points to the north pole; X points to latitude 0, longitude 0. Units are kilometers, seconds, and radians inside `core`; degrees appear only in design inputs and in the UI.
- **Earth:** a sphere of radius 6378.137 km, gravitational parameter 398600.4418 km³/s², rotation rate 7.2921159e-5 rad/s.
- **Orbits:** circular, constant altitude and inclination.
- **Constellation (call):** a Walker delta pattern. Planes are spread evenly over 360°, satellites evenly within a plane. An integer phasing value `F` offsets neighboring planes by `F × 360° / total satellites`.
- **Default design:** 550 km, 53°, 72 planes × 22 satellites (1,584 total), 25° minimum elevation. `F = 1` **(call)**; it is not claimed to match Starlink's real phasing.
- **Covered:** a point is covered when at least one satellite is at or above the minimum elevation angle. On a sphere this is a circle around the point beneath the satellite, with angular radius `acos(R cos(e) / (R + h)) - e`.
- **Grid (call):** 2° × 2° latitude/longitude cells (90 × 180), judged at the cell center. Global percentages are weighted by cell area.
- **Full day (call):** 1,440 samples, one per minute from `t = 0`, covering 24 hours. For the default design, a satellite takes up to about 4.5 minutes to cross a point's view, so one-minute steps catch all but grazing passes. For low orbits with a high minimum elevation, passes shrink to about 1.5 minutes and more short ones are missed. Results there are approximate, and the UI says so when the longest possible pass is under 3 minutes.
- **Longest gap:** the longest run of consecutive uncovered samples, in minutes. Runs are cut off at the start and end of the day. A cell with no covered samples is reported as "never covered".

### Performance

Testing every satellite against every cell for every minute takes about 37 billion checks. A default satellite covers about 0.54% of the Earth, so the code visits only cells near each satellite: about 200 million updates. The 10-second target below is not yet measured.

## Milestones

### M0: Skeleton

README, workspaces, TypeScript config, `.gitignore`, CI, `docs/milestones.md`, and the first M1 task spec. No simulation code.

- `npm ci`, `npm run typecheck`, `npm test`, and `npm run build` pass locally and in CI.
- `npm run dev` opens a placeholder page.
- Browser usage in `core` fails the type check.

### M1: Watch it fly

The default constellation orbits a rotating, textured Earth. The user can orbit and zoom the camera, pause, and pick a speed (1×, 10×, 60×, 600×; default 60×) **(call)**.

- The period at 550 km is 95.6 ± 0.1 minutes.
- Orbit radius stays constant, and satellite latitude never exceeds 53° for the default design.
- Each orbit's ground track shifts 24.0° ± 0.1° west.
- The default design yields 1,584 satellites with the expected plane and in-plane spacing.
- A satellite at latitude 0, longitude 0 is drawn over the Gulf of Guinea.
- All 1,584 satellites animate at about 60 fps on the owner's laptop.

### M2: Design it and see live coverage

Controls change the design, and the globe shades the area covered at the current moment.

Control ranges **(call)**: altitude 300–2,000 km, inclination 0–100°, planes 1–72, satellites per plane 1–60, phasing 0 to planes − 1, minimum elevation 5–40°. The 40° cap keeps the longest possible pass above one analysis step at every altitude.

- At 550 km and 25°, the coverage radius is 8.45° ± 0.01°, about 940 km.
- A satellite directly over a point covers it; a point just outside the circle is not covered. Tests include circles that cross the poles and the 180° meridian.
- With the default design, no cell center beyond 61.5° latitude is covered.
- The view updates while a control is being changed.
- Coverage tests run in Node without a browser.

### M3: Analyze a full day

A heat map shows percentage of time covered or longest gap. The user can store two designs as A and B, see their summary numbers side by side, and switch the globe between them **(call)**.

- The default design finishes in under 10 seconds on the owner's laptop, both in Node and in the browser.
- The analysis runs in a Web Worker. The page stays responsive, shows progress, and can cancel. Larger designs may take longer.
- On a small case, results equal those of a brute-force check of every satellite, cell, and sample.
- For the default design, all cells beyond 61.5° latitude are reported as never covered.
- Summary numbers are global area-weighted coverage and the longest gap among cells that are covered at least once.

## Error handling

`core` rejects invalid designs (non-finite numbers, non-positive altitude, counts that are not positive integers, phasing out of range) with a clear error. `web` limits its controls to valid ranges. A failed analysis shows a message instead of leaving the progress indicator running.

## Agent workflow

- The Orchestrator writes task specs in `docs/tasks/`. Each states the goal, files, function signatures, test values, and what is out of scope.
- The Implementer agent does one task per branch and pull request, tests first, and does not widen the scope.
- Each pull request explains the idea behind the change in plain words, so the owner can learn from it.

## Left to the builder

Visual style, control layout, color scales, file names within the folders above, and how nearby grid cells are found. The Earth image must be free to redistribute, such as NASA Blue Marble, and is stored in the repository.

## Open

- License. MIT is proposed; the owner decides.
- Whether to enforce pull requests and CI through GitHub branch protection on `main`. Proposed, but it changes repository settings, so the owner decides.
