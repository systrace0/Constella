import { EARTH_MU_KM3_PER_S2 } from "./earth.ts";

export type Vec3 = readonly [x: number, y: number, z: number];

export interface CircularOrbit {
  readonly radiusKm: number; // from the Earth's center, not altitude
  readonly inclinationRad: number;
  readonly raanRad: number; // where the orbit crosses the equator going north
  readonly phaseRad: number; // angle along the orbit from that crossing, at t = 0
}

/**
 * Input: radius of a circular orbit, in km from the Earth's center (not altitude).
 * Output: the time one full revolution takes, in seconds.
 */
export function orbitalPeriodSeconds(radiusKm: number): number {
  // In a circular orbit, gravity (mu / r^2) is exactly the pull needed to keep turning (speed^2 / r).
  // So the speed is sqrt(mu / r): farther out, gravity is weaker and the satellite moves slower.
  const speedKmPerS = Math.sqrt(EARTH_MU_KM3_PER_S2 / radiusKm);
  // A bigger orbit is also a longer way round. Longer path and lower speed both add time,
  // so the period grows as r^1.5 (Kepler's third law).
  const circumferenceKm = 2 * Math.PI * radiusKm;
  return circumferenceKm / speedKmPerS;
}

/**
 * Input: a circular orbit (radius in km, angles in radians) and the time in seconds since t = 0.
 * Output: the satellite's position [x, y, z] in km, in the inertial (non-rotating) frame.
 * Z points to the north pole; X points to latitude 0, longitude 0 as it was at t = 0.
 */
export function inertialPosition(orbit: CircularOrbit, timeSeconds: number): Vec3 {
  const { radiusKm, inclinationRad, raanRad, phaseRad } = orbit;

  // 1. Where along its circle is the satellite? It moves at a steady rate, one full turn per period.
  //    The angle is counted from the northbound equator crossing.
  const turnsSinceStart = timeSeconds / orbitalPeriodSeconds(radiusKm);
  const angle = phaseRad + 2 * Math.PI * turnsSinceStart;

  // 2. Draw that circle flat in the equator plane, with the crossing on the X axis.
  const alongX = radiusKm * Math.cos(angle);
  const acrossX = radiusKm * Math.sin(angle);

  // 3. Tilt the circle by the inclination, hinged on the X axis. The part across the hinge
  //    is split into a part that stays level (y) and a part that rises toward the north pole (z).
  const tiltedY = acrossX * Math.cos(inclinationRad);
  const z = acrossX * Math.sin(inclinationRad);

  // 4. Turn the tilted circle about the north-south axis by RAAN, which moves the crossing
  //    from the X axis to its place on the equator. Turning about Z leaves the height unchanged.
  const x = alongX * Math.cos(raanRad) - tiltedY * Math.sin(raanRad);
  const y = alongX * Math.sin(raanRad) + tiltedY * Math.cos(raanRad);

  return [x, y, z];
}
