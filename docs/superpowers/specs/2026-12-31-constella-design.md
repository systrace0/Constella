# Constella: Design

Status: approved by the owner on 2026-12-31

Items marked **(call)** were decided by the Orchestrator, not the project owner, and are open to correction.

## Intent

**Constella finds the smallest satellite constellation that covers a place, then lets you try to break it.**

It is an interactive, browser-based simulator for Starlink-like satellite constellations, with coverage analysis and a design search.

It exists for three reasons:

1. The owner wants to learn agentic coding: specs, small tasks, pull requests, and verification of agent-written work.
2. The owner is interested in space technology and wants to understand how constellations behave.

3. It should be a strong resume project for general software engineering roles.

All three favor small, readable, verifiable steps over feature count.

## Goals

- Define a constellation (altitude, inclination, planes, satellites per plane) and watch it orbit a rotating Earth.
- See which areas are covered right now.
- See how well a design covers the Earth over a full day.
- Pick a place and find the fewest satellites, among the designs searched, that keep it covered all day.
- Remove satellites or whole planes and see where gaps open.
- A public demo that anyone can open from a link.
- Our own orbit math, not a library, in small, explained functions, tested against known values.
- Every milestone ends with something to open and play with.

## Non-goals (for now)

- Tracking real satellites (TLE data, SGP4).
- J2 nodal precession, drag, or eccentric orbits.
- Capacity, bandwidth, or user modeling; ground stations.
- Laser links and routing between satellites. This is the preferred expansion after M4.
- Side-by-side comparison of two designs.
- Accounts, a backend, saved designs.
- A UI framework or a linter.

The project may grow later. That is not a reason to add extension points now.

## Anti-goals

The project has failed, even if it runs, when:

- the orbit math is hidden in a library or too dense to learn from;
- coverage can only be computed with a browser or a render loop;
- a pull request is too large for the owner to read and understand;
- the owner cannot explain how the core functions work;
- the app claims more than it has shown, such as a proven minimum.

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
├── .github/workflows/
│   ├── ci.yml                 # type check, tests, build on every pull request
│   └── deploy.yml             # GitHub Pages, on merge to main (from M1)
├── LICENSE                    # MIT, copyright systrace0
├── docs/
│   ├── findings.md            # the M4 write-up
│   ├── milestones.md
│   ├── tasks/                 # one spec per Implementer task
│   └── superpowers/specs/     # design documents
├── packages/
│   ├── core/
│   │   └── src/
│   │       ├── orbit/         # period, position, Earth rotation
│   │       ├── constellation/ # design -> satellites
│   │       ├── coverage/      # footprint, live, over time
│   │       └── search/        # fewest satellites for a place (M4)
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

The design search checks one place instead of the whole grid and drops a design at its first gap. In a throwaway calculation on the owner's laptop (550 km, 25°, a place at 50° latitude), about 4,700 designs took under 0.1 seconds.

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
- The demo is public on GitHub Pages and updates on every merge to `main`.

### M2: Design it and see live coverage

Controls change the design, and the globe shades the area covered at the current moment.

Control ranges **(call)**: altitude 300–2,000 km, inclination 0–100°, planes 1–72, satellites per plane 1–60, phasing 0 to planes − 1, minimum elevation 5–40°. The 40° cap keeps the longest possible pass above one analysis step at every altitude.

- At 550 km and 25°, the coverage radius is 8.45° ± 0.01°, about 940 km.
- A satellite directly over a point covers it; a point just outside the circle is not covered. Tests include circles that cross the poles and the 180° meridian.
- With the default design, no cell center beyond 61.5° latitude is covered.
- The view updates while a control is being changed.
- Coverage tests run in Node without a browser.

### M3: Analyze a full day

A heat map shows percentage of time covered or longest gap.

- The default design finishes in under 10 seconds on the owner's laptop, both in Node and in the browser.
- The analysis runs in a Web Worker. The page stays responsive, shows progress, and can cancel. Larger designs may take longer.
- On a small case, results equal those of a brute-force check of every satellite, cell, and sample.
- For the default design, all cells beyond 61.5° latitude are reported as never covered.
- Summary numbers are global area-weighted coverage and the longest gap among cells that are covered at least once.
- Real-world check: the original Globalstar design (48 satellites, 8 planes, 1,414 km, 52°) is available as a preset. With a 10° minimum elevation and `F = 1`, it has no gaps up to 65° latitude and gaps appear by 75°. Published descriptions give service to about ±68–70°. The 10° and `F = 1` values are assumptions, not sourced figures, and the test says so.

### M4: Find the smallest, then break it

**Find:** the user picks a place on the globe. Using the current altitude and minimum elevation, the app searches inclination, planes, satellites per plane, and phasing, starting with the fewest satellites **(call)**. The winner loads into the live view.

**Break it:** the user removes single satellites or whole planes, and the live view and full-day analysis update to show the gaps. A reset restores the design.

- Results are labeled "fewest among the designs searched", and the searched ranges are shown.
- The search uses one-minute samples, then rechecks each candidate winner at 10-second steps. A design that fails the recheck is skipped and the search continues.
- At 550 km and 25°, a place on the equator needs at most 22 satellites (one equatorial plane).
- At 550 km and 25°, a place at 50° latitude needs at most 92 satellites. A throwaway calculation found 4 planes × 23 at 53°.
- If no searched design works, the app says so.
- The search runs in the Web Worker with progress and cancel, and takes under 30 seconds for the two cases above.
- Removing satellites never increases coverage, and removing all of them gives zero.
- `docs/findings.md` answers "How few satellites give nonstop coverage at 50° latitude?", with a chart, the method, its limits, and what happens when satellites fail. It explains that one satellite in view is not the same as enough capacity, which is one reason real constellations are far larger.

M4 is the finish line. Anything after it is optional.

## Error handling

`core` rejects invalid designs (non-finite numbers, non-positive altitude, counts that are not positive integers, phasing out of range) with a clear error. `web` limits its controls to valid ranges. A failed analysis shows a message instead of leaving the progress indicator running.

## Agent workflow

- The Orchestrator writes task specs in `docs/tasks/`. Each states the goal, files, function signatures, test values, and what is out of scope.
- The Implementer agent does one task per branch and pull request, tests first, and does not widen the scope.
- **Agents write all the code; the owner steers and evaluates.** Orbital period, satellite position, and coverage radius are the core functions. They are written to be read, and the Tutor explains the physics behind them. (Changed by the owner on 2026-12-31; the first version had the owner write these three.)
- The owner merges only pull requests they can explain.
- The README states openly that the owner directed AI agents, and links to the specs and pull requests. It leads with the pitch and the demo link.
- Each pull request explains the idea behind the change in plain words, so the owner can learn from it.

## Left to the builder

Visual style, control layout, color scales, file names within the folders above, and how nearby grid cells are found. The Earth image must be free to redistribute, such as NASA Blue Marble, and is stored in the repository.

## Decided repository settings

- License: MIT, copyright systrace0.
- After the M0 pull request merges, `main` is protected: changes need a pull request and passing CI. No approving review is required, because a sole owner cannot approve their own pull requests **(call)**.
- GitHub Pages is enabled in M1.
