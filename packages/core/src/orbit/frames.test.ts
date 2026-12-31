import assert from "node:assert/strict";
import { test } from "node:test";
import {
  EARTH_RADIUS_KM,
  EARTH_ROTATION_RAD_PER_S,
  earthFixedPosition,
  inertialPosition,
  latitudeRad,
  longitudeRad,
  orbitalPeriodSeconds,
} from "../index.ts";
import type { Vec3 } from "../index.ts";

const r = EARTH_RADIUS_KM + 550;

function assertClose(actual: number, expected: number, tolerance = 1e-9): void {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not within ${tolerance} of ${expected}`);
}

function assertPosition(actual: Vec3, expected: Vec3): void {
  for (const axis of [0, 1, 2] as const) assertClose(actual[axis], expected[axis], 1e-6);
}

test("at t = 0 the Earth-fixed position equals the inertial one", () => {
  assertPosition(earthFixedPosition([1000, 2000, 3000], 0), [1000, 2000, 3000]);
});

test("after a quarter turn of the Earth, a point on X appears on -Y", () => {
  const quarterTurn = Math.PI / 2 / EARTH_ROTATION_RAD_PER_S;
  assertPosition(earthFixedPosition([r, 0, 0], quarterTurn), [0, -r, 0]);
});

test("after a quarter turn of the Earth, a point on Y appears on X", () => {
  const quarterTurn = Math.PI / 2 / EARTH_ROTATION_RAD_PER_S;
  assertPosition(earthFixedPosition([0, r, 0], quarterTurn), [r, 0, 0]);
});

test("latitude is +90 and -90 degrees at the poles", () => {
  assertClose(latitudeRad([0, 0, r]), Math.PI / 2);
  assertClose(latitudeRad([0, 0, -r]), -Math.PI / 2);
});

test("latitude is accurate near the pole", () => {
  assertClose(latitudeRad([r * 1e-8, 0, r]), Math.PI / 2 - 1e-8, 1e-9);
});

test("longitude is positive to the east", () => {
  assertClose(longitudeRad([0, 1, 0]), Math.PI / 2);
  assertClose(longitudeRad([0, -1, 0]), -Math.PI / 2);
});

test("after one period the ground track has shifted west", () => {
  const orbit = { radiusKm: r, inclinationRad: (53 * Math.PI) / 180, raanRad: 0, phaseRad: 0 };
  const period = orbitalPeriodSeconds(r);
  const position = earthFixedPosition(inertialPosition(orbit, period), period);
  assertClose((longitudeRad(position) * 180) / Math.PI, -23.978, 0.01);
});
