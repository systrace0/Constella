# Milestones

Acceptance criteria from the [design](superpowers/specs/2026-12-31-constella-design.md). Items marked **(call)** were decided by the Orchestrator, not the project owner, and are open to correction.

## M0: Skeleton

README, workspaces, TypeScript config, `.gitignore`, CI, `docs/milestones.md`, and the first M1 task spec. No simulation code.

- [ ] `npm ci`, `npm run typecheck`, `npm test`, and `npm run build` pass locally and in CI.
- [ ] `npm run dev` opens a placeholder page.
- [ ] Browser usage in `core` fails the type check.

## M1: Watch it fly

First task: [M1-01: Orbit math](tasks/m1-01-orbit-math.md).

The default constellation orbits a rotating, textured Earth. The user can orbit and zoom the camera, pause, and pick a speed (1×, 10×, 60×, 600×; default 60×) **(call)**.

- [ ] The period at 550 km is 95.6 ± 0.1 minutes.
- [ ] Orbit radius stays constant, and satellite latitude never exceeds 53° for the default design.
- [ ] Each orbit's ground track shifts 24.0° ± 0.1° west.
- [ ] The default design yields 1,584 satellites with the expected plane and in-plane spacing.
- [ ] A satellite at latitude 0, longitude 0 is drawn over the Gulf of Guinea.
- [ ] All 1,584 satellites animate at about 60 fps on the owner's laptop.
- [ ] The demo is public on GitHub Pages and updates on every merge to `main`.

## M2: Design it and see live coverage

Controls change the design, and the globe shades the area covered at the current moment.

Control ranges **(call)**: altitude 300–2,000 km, inclination 0–100°, planes 1–72, satellites per plane 1–60, phasing 0 to planes − 1, minimum elevation 5–40°. The 40° cap keeps the longest possible pass above one analysis step at every altitude.

- [ ] At 550 km and 25°, the coverage radius is 8.45° ± 0.01°, about 940 km.
- [ ] A satellite directly over a point covers it; a point just outside the circle is not covered. Tests include circles that cross the poles and the 180° meridian.
- [ ] With the default design, no cell center beyond 61.5° latitude is covered.
- [ ] The view updates while a control is being changed.
- [ ] Coverage tests run in Node without a browser.

## M3: Analyze a full day

A heat map shows percentage of time covered or longest gap.

- [ ] The default design finishes in under 10 seconds on the owner's laptop, both in Node and in the browser.
- [ ] The analysis runs in a Web Worker. The page stays responsive, shows progress, and can cancel. Larger designs may take longer.
- [ ] On a small case, results equal those of a brute-force check of every satellite, cell, and sample.
- [ ] For the default design, all cells beyond 61.5° latitude are reported as never covered.
- [ ] Summary numbers are global area-weighted coverage and the longest gap among cells that are covered at least once.
- [ ] Real-world check: the original Globalstar design (48 satellites, 8 planes, 1,414 km, 52°) is available as a preset. With a 10° minimum elevation and `F = 1`, it has no gaps up to 65° latitude and gaps appear by 75°. Published descriptions give service to about ±68–70°. The 10° and `F = 1` values are assumptions, not sourced figures, and the test says so.

## M4: Find the smallest, then break it

**Find:** the user picks a place on the globe. Using the current altitude and minimum elevation, the app searches inclination, planes, satellites per plane, and phasing, starting with the fewest satellites **(call)**. The winner loads into the live view.

**Break it:** the user removes single satellites or whole planes, and the live view and full-day analysis update to show the gaps. A reset restores the design.

- [ ] Results are labeled "fewest among the designs searched", and the searched ranges are shown.
- [ ] The search uses one-minute samples, then rechecks each candidate winner at 10-second steps. A design that fails the recheck is skipped and the search continues.
- [ ] At 550 km and 25°, a place on the equator needs at most 22 satellites (one equatorial plane).
- [ ] At 550 km and 25°, a place at 50° latitude needs at most 92 satellites. A throwaway calculation found 4 planes × 23 at 53°.
- [ ] If no searched design works, the app says so.
- [ ] The search runs in the Web Worker with progress and cancel, and takes under 30 seconds for the two cases above.
- [ ] Removing satellites never increases coverage, and removing all of them gives zero.
- [ ] `docs/findings.md` answers "How few satellites give nonstop coverage at 50° latitude?", with a chart, the method, its limits, and what happens when satellites fail. It explains that one satellite in view is not the same as enough capacity, which is one reason real constellations are far larger.

M4 is the finish line. Anything after it is optional.

