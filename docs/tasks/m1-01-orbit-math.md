# Task M1-01: Orbit math

**Branch:** `feat/m1-01-orbit-math`, from `main` after M0 is merged
**Design sections:** Model, M1

## Goal

Given a circular orbit and a time, compute where the satellite is, first in the inertial frame and then over the rotating Earth. Everything later in the project builds on this.

## Who writes what

| Function | Author |
|---|---|
| `orbitalPeriodSeconds`, `inertialPosition` | **The owner.** Agents write the signature, comment, and tests, never the body. |
| `earthFixedPosition`, `latitudeRad`, `longitudeRad` | Implementer |

## Interfaces

`packages/core/src/orbit/circular.ts`

```ts
export type Vec3 = readonly [x: number, y: number, z: number];

export interface CircularOrbit {
  readonly radiusKm: number;       // from the Earth's center, not altitude
  readonly inclinationRad: number;
  readonly raanRad: number;        // where the orbit crosses the equator going north
  readonly phaseRad: number;       // angle along the orbit from that crossing, at t = 0
}

export function orbitalPeriodSeconds(radiusKm: number): number;                     // owner
export function inertialPosition(orbit: CircularOrbit, timeSeconds: number): Vec3;  // owner, km
```

`packages/core/src/orbit/frames.ts`

```ts
export function earthFixedPosition(inertial: Vec3, timeSeconds: number): Vec3;
export function latitudeRad(position: Vec3): number;   // -PI/2 to PI/2
export function longitudeRad(position: Vec3): number;  // -PI to PI, east positive
```

All are exported from `packages/core/src/index.ts`. Constants come from `orbit/earth.ts` (M0). Returning small tuples is fine: a throwaway test computed 2.28 million positions this way in well under a second.

## Steps

1. **Implementer:** write all tests below. Add the two owner functions with a comment on inputs, units, and output, and a body of only `throw new Error("Owner-written: not implemented yet")`.
2. **Implementer:** write `frames.ts`. Tests that need no owner function pass; the rest fail with the message above. Commit, report, and stop.
3. **Owner:** write the two bodies, with `tutor` coaching.
4. **Tester and reviewer:** as usual. The pull request opens once everything passes.

## Tests

In these, `r = EARTH_RADIUS_KM + 550`, `i = 53°` in radians, and RAAN and phase are 0 unless stated. Positions are compared to within 1e-6 km.

**`circular.test.ts`**
- Period at `r` is 5738.993 s ± 0.01 (95.65 minutes).
- Period at 35,786 km altitude is 86,163.99 s ± 0.01, one rotation of the Earth.
- At `t = 0`, position is `[r, 0, 0]`.
- At a quarter period, position is `[0, r cos i, r sin i]`: about `[0, 4169.457, 5533.056]`.
- With RAAN 90° at `t = 0`, position is `[0, r, 0]`.
- With phase 90° at `t = 0`, position equals the quarter-period position.
- After one full period, position returns to the start.
- Sampled every 10 s for one period, distance from the center stays `r`, latitude stays within ±53°, and the highest sample is within 0.01° of 53°.

**`frames.test.ts`**
- At `t = 0`, position is unchanged.
- After a quarter turn of the Earth (`PI / 2 / EARTH_ROTATION_RAD_PER_S`), `[r, 0, 0]` becomes `[0, -r, 0]`.
- Latitude is ±90° at the poles, including when rounding pushes `z / length` just past 1.
- Longitude of `[0, 1, 0]` is +90°, and of `[0, -1, 0]` is −90°.
- After one period, the ground track of the default orbit has shifted from longitude 0 to −23.978° ± 0.01.

## Acceptance criteria

- All tests, `npm run typecheck`, and `npm run build` pass.
- No clock, DOM, or new dependency.
- The owner can explain both of their functions.

## Out of scope

Constellation generation, coverage, input validation of whole designs, rendering.
