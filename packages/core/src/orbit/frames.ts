import type { Vec3 } from "./circular.ts";
import { EARTH_ROTATION_RAD_PER_S } from "./earth.ts";

/** Inertial position as seen from the rotating Earth, which has turned east since t = 0. */
export function earthFixedPosition(inertial: Vec3, timeSeconds: number): Vec3 {
  const turned = EARTH_ROTATION_RAD_PER_S * timeSeconds;
  const cos = Math.cos(turned);
  const sin = Math.sin(turned);
  const [x, y, z] = inertial;
  // The ground moves east, so the point appears to move west.
  return [x * cos + y * sin, y * cos - x * sin, z];
}

/** Angle above the equator, -PI/2 to PI/2. */
export function latitudeRad([x, y, z]: Vec3): number {
  // atan2 has no domain limit; asin(z / length) returns NaN if rounding passes 1.
  return Math.atan2(z, Math.hypot(x, y));
}

/** Angle from the X axis in the equator plane, -PI to PI, east positive. */
export function longitudeRad([x, y]: Vec3): number {
  return Math.atan2(y, x);
}
