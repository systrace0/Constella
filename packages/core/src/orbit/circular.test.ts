import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { EARTH_RADIUS_KM, inertialPosition, latitudeRad, orbitalPeriodSeconds } from "../index.ts";
import type { CircularOrbit, Vec3 } from "../index.ts";

const r = EARTH_RADIUS_KM + 550;
const i = (53 * Math.PI) / 180;
const orbit: CircularOrbit = { radiusKm: r, inclinationRad: i, raanRad: 0, phaseRad: 0 };

function assertClose(actual: number, expected: number, tolerance: number): void {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not within ${tolerance} of ${expected}`);
}

function assertPosition(actual: Vec3, expected: Vec3): void {
  for (const axis of [0, 1, 2] as const) assertClose(actual[axis], expected[axis], 1e-6);
}

describe("orbitalPeriodSeconds", () => {
  test("at 550 km altitude is 95.65 minutes", () => {
    assertClose(orbitalPeriodSeconds(r), 5738.993, 0.01);
  });

  test("at 35,786 km altitude is one rotation of the Earth", () => {
    assertClose(orbitalPeriodSeconds(EARTH_RADIUS_KM + 35786), 86163.99, 0.01);
  });
});

describe("inertialPosition", () => {
  test("at t = 0 is on the X axis", () => {
    assertPosition(inertialPosition(orbit, 0), [r, 0, 0]);
  });

  test("at a quarter period is at the northernmost point", () => {
    const position = inertialPosition(orbit, orbitalPeriodSeconds(r) / 4);
    assertPosition(position, [0, r * Math.cos(i), r * Math.sin(i)]);
    // The spec's rounded values, as a check on the line above.
    assertClose(position[1], 4169.457, 0.001);
    assertClose(position[2], 5533.056, 0.001);
  });

  test("with RAAN 90 degrees starts on the Y axis", () => {
    assertPosition(inertialPosition({ ...orbit, raanRad: Math.PI / 2 }, 0), [0, r, 0]);
  });

  test("with RAAN and phase both 90 degrees turns the northern point onto -X", () => {
    assertPosition(
      inertialPosition({ ...orbit, raanRad: Math.PI / 2, phaseRad: Math.PI / 2 }, 0),
      [-r * Math.cos(i), 0, r * Math.sin(i)],
    );
  });

  test("with phase 90 degrees starts at the quarter-period position", () => {
    assertPosition(
      inertialPosition({ ...orbit, phaseRad: Math.PI / 2 }, 0),
      inertialPosition(orbit, orbitalPeriodSeconds(r) / 4),
    );
  });

  test("after one full period returns to the start", () => {
    assertPosition(inertialPosition(orbit, orbitalPeriodSeconds(r)), inertialPosition(orbit, 0));
  });

  test("keeps its distance and stays within 53 degrees latitude", () => {
    const period = orbitalPeriodSeconds(r);
    let highestDeg = 0;
    for (let t = 0; t <= period; t += 10) {
      const position = inertialPosition(orbit, t);
      assertClose(Math.hypot(...position), r, 1e-6);
      const latitudeDeg = (latitudeRad(position) * 180) / Math.PI;
      assert.ok(Math.abs(latitudeDeg) <= 53 + 1e-9, `latitude ${latitudeDeg} at t = ${t}`);
      highestDeg = Math.max(highestDeg, latitudeDeg);
    }
    assertClose(highestDeg, 53, 0.01);
  });
});
