# Task M1-02: Constellation

**Branch:** `feat/m1-02-constellation`
**Design sections:** Model (Constellation, Default design), Error handling, M1

## Goal

Turn a constellation design into the list of satellite orbits it describes, using a Walker delta pattern: planes spread evenly around the Earth, satellites spread evenly in each plane, and neighboring planes slightly offset.

## Interface

`packages/core/src/constellation/walker.ts`

```ts
export interface ConstellationDesign {
  readonly altitudeKm: number;         // above the ground
  readonly inclinationDeg: number;
  readonly planes: number;
  readonly satellitesPerPlane: number;
  readonly phasing: number;            // Walker F: whole number, 0 to planes - 1
}

export const DEFAULT_DESIGN: ConstellationDesign; // 550 km, 53 deg, 72 x 22, phasing 1

export function createConstellation(design: ConstellationDesign): CircularOrbit[];
```

All are exported from `packages/core/src/index.ts`.

- Degrees are converted to radians here, and only here.
- Order: all satellites of plane 0, then plane 1, and so on.
- For plane `p` and satellite `s`: RAAN is `p * 360 / planes` degrees, and phase is `s * 360 / satellitesPerPlane + p * phasing * 360 / (planes * satellitesPerPlane)` degrees.
- Phase is not wrapped to 360°; the orbit math does not need it.
- Invalid designs throw a `RangeError` whose message names the field and the value: any non-finite number, altitude not above 0, counts that are not positive whole numbers, phasing that is not a whole number from 0 to `planes - 1`.

## Tests

`walker.test.ts`, angles to within 1e-9 degrees unless stated:

- **Worked by hand:** 2 planes x 2 satellites, phasing 1, gives (RAAN, phase) in degrees: (0, 0), (0, 180), (180, 90), (180, 270).
- **Larger phasing, worked by hand:** 3 planes x 4 satellites, phasing 2, 1,000 km, 70°. Every radius is 7378.137 km and every inclination 70°. Phases in degrees: RAAN 0 has 0, 90, 180, 270; RAAN 120 has 60, 150, 240, 330; RAAN 240 has 120, 210, 300, 390.
- **Phasing 0:** the same design gives phases 0, 180, 0, 180.
- **Default design:** 1,584 orbits, all with radius 6928.137 km (within 1e-9) and inclination 53°.
- **Default spacing:** neighboring planes are 5° apart, neighbors in a plane are 16.363636° apart (within 1e-6), and the first satellites of neighboring planes differ in phase by 0.227273° (within 1e-6).
- **No overlaps:** at `t = 0`, all 1,584 positions are different.
- **Invalid designs:** each case below throws a `RangeError` whose message starts with `<field> must` and ends with `got <value>`: altitude 0, -1, `NaN`, and `Infinity`; inclination `NaN`; planes 0 and 1.5; satellites per plane 0 and 2.5; phasing -1, 0.5, and equal to `planes`.

## Acceptance criteria

- All tests, `npm run typecheck`, and `npm run build` pass.
- No new dependency. No clock or DOM.
- Comments let a beginner see what planes, spacing, and phasing mean.

## Out of scope

Minimum elevation (M2), slider limits, rendering, other patterns.
