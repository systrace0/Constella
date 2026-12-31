import assert from "node:assert/strict";
import { test } from "node:test";
import { EARTH_MU_KM3_PER_S2, EARTH_RADIUS_KM, EARTH_ROTATION_RAD_PER_S } from "../index.ts";

test("Earth constants match the design", () => {
  assert.equal(EARTH_RADIUS_KM, 6378.137);
  assert.equal(EARTH_MU_KM3_PER_S2, 398600.4418);
  assert.equal(EARTH_ROTATION_RAD_PER_S, 7.2921159e-5);
});

test("Earth turns once in about 23 h 56 min", () => {
  const seconds = (2 * Math.PI) / EARTH_ROTATION_RAD_PER_S;
  assert.ok(Math.abs(seconds - 86164.1) < 0.1);
});
