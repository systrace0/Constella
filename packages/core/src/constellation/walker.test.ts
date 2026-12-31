import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { createConstellation, DEFAULT_DESIGN, inertialPosition } from "../index.ts";
import type { CircularOrbit, ConstellationDesign } from "../index.ts";

const small: ConstellationDesign = {
  altitudeKm: 550,
  inclinationDeg: 53,
  planes: 2,
  satellitesPerPlane: 2,
  phasing: 1,
};

const degrees = (rad: number): number => (rad * 180) / Math.PI;

function assertClose(actual: number, expected: number, tolerance = 1e-9): void {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not within ${tolerance} of ${expected}`);
}

function assertAngles(orbits: CircularOrbit[], expected: [raanDeg: number, phaseDeg: number][]): void {
  assert.equal(orbits.length, expected.length);
  expected.forEach(([raanDeg, phaseDeg], index) => {
    assertClose(degrees(orbits[index]!.raanRad), raanDeg);
    assertClose(degrees(orbits[index]!.phaseRad), phaseDeg);
  });
}

describe("createConstellation", () => {
  test("2 planes x 2 satellites with phasing 1 matches the hand calculation", () => {
    assertAngles(createConstellation(small), [[0, 0], [0, 180], [180, 90], [180, 270]]);
  });

  test("3 planes x 4 satellites with phasing 2 matches the hand calculation", () => {
    const orbits = createConstellation({
      altitudeKm: 1000,
      inclinationDeg: 70,
      planes: 3,
      satellitesPerPlane: 4,
      phasing: 2,
    });
    assertAngles(orbits, [
      [0, 0], [0, 90], [0, 180], [0, 270],
      [120, 60], [120, 150], [120, 240], [120, 330],
      [240, 120], [240, 210], [240, 300], [240, 390],
    ]);
    for (const orbit of orbits) {
      assertClose(orbit.radiusKm, 7378.137);
      assertClose(degrees(orbit.inclinationRad), 70);
    }
  });

  test("phasing 0 lines the planes up", () => {
    assertAngles(createConstellation({ ...small, phasing: 0 }), [[0, 0], [0, 180], [180, 0], [180, 180]]);
  });

  test("the default design has 1,584 satellites at 550 km and 53 degrees", () => {
    const orbits = createConstellation(DEFAULT_DESIGN);
    assert.equal(orbits.length, 1584);
    for (const orbit of orbits) {
      assertClose(orbit.radiusKm, 6928.137);
      assertClose(degrees(orbit.inclinationRad), 53);
    }
  });

  test("the default design is spaced as expected", () => {
    const orbits = createConstellation(DEFAULT_DESIGN);
    const first = orbits[0]!;
    const nextInPlane = orbits[1]!;
    const nextPlane = orbits[22]!; // first satellite of plane 1
    assertClose(degrees(nextPlane.raanRad - first.raanRad), 5);
    assertClose(degrees(nextInPlane.phaseRad - first.phaseRad), 16.363636, 1e-6);
    assertClose(degrees(nextPlane.phaseRad - first.phaseRad), 0.227273, 1e-6);
  });

  test("no two default satellites start at the same position", () => {
    const positions = createConstellation(DEFAULT_DESIGN).map((orbit) => inertialPosition(orbit, 0));
    positions.forEach(([x, y, z], a) => {
      for (let b = a + 1; b < positions.length; b++) {
        const [x2, y2, z2] = positions[b]!;
        assert.ok(Math.hypot(x - x2, y - y2, z - z2) > 1e-6, `satellites ${a} and ${b} overlap`);
      }
    });
  });

  const invalid: [field: keyof ConstellationDesign, value: number][] = [
    ["altitudeKm", 0],
    ["altitudeKm", -1],
    ["altitudeKm", Number.NaN],
    ["altitudeKm", Number.POSITIVE_INFINITY],
    ["inclinationDeg", Number.NaN],
    ["planes", 0],
    ["planes", 1.5],
    ["satellitesPerPlane", 0],
    ["satellitesPerPlane", 2.5],
    ["phasing", -1],
    ["phasing", 0.5],
    ["phasing", small.planes],
  ];
  for (const [field, value] of invalid) {
    test(`rejects ${field} = ${value}`, () => {
      assert.throws(
        () => createConstellation({ ...small, [field]: value }),
        (error: unknown) =>
          error instanceof RangeError &&
          error.message.startsWith(`${field} must`) &&
          error.message.endsWith(`got ${value}`),
      );
    });
  }
});
