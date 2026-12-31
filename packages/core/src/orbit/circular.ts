export type Vec3 = readonly [x: number, y: number, z: number];

export interface CircularOrbit {
  readonly radiusKm: number; // from the Earth's center, not altitude
  readonly inclinationRad: number;
  readonly raanRad: number; // where the orbit crosses the equator going north
  readonly phaseRad: number; // angle along the orbit from that crossing, at t = 0
}

/**
 * Owner-written.
 * Input: radius of a circular orbit, in km from the Earth's center (not altitude).
 * Output: the time one full revolution takes, in seconds.
 */
export function orbitalPeriodSeconds(radiusKm: number): number {
  throw new Error("Owner-written: not implemented yet");
}

/**
 * Owner-written.
 * Input: a circular orbit (radius in km, angles in radians) and the time in seconds since t = 0.
 * Output: the satellite's position [x, y, z] in km, in the inertial (non-rotating) frame.
 * Z points to the north pole; X points to latitude 0, longitude 0 as it was at t = 0.
 */
export function inertialPosition(orbit: CircularOrbit, timeSeconds: number): Vec3 {
  throw new Error("Owner-written: not implemented yet");
}
