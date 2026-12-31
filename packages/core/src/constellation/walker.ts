import type { CircularOrbit } from "../orbit/circular.ts";
import { EARTH_RADIUS_KM } from "../orbit/earth.ts";

/**
 * A Walker delta constellation. All orbits have the same size and tilt. A "plane" is one tilted
 * ring that several satellites share; planes differ only in where they cross the equator.
 */
export interface ConstellationDesign {
  readonly altitudeKm: number; // above the ground
  readonly inclinationDeg: number;
  readonly planes: number;
  readonly satellitesPerPlane: number;
  readonly phasing: number; // Walker F: whole number, 0 to planes - 1
}

/** 1,584 satellites. The phasing is our choice, not a claim about Starlink's real one. */
export const DEFAULT_DESIGN: ConstellationDesign = {
  altitudeKm: 550,
  inclinationDeg: 53,
  planes: 72,
  satellitesPerPlane: 22,
  phasing: 1,
};

/** One orbit per satellite: all of plane 0, then all of plane 1, and so on. */
export function createConstellation(design: ConstellationDesign): CircularOrbit[] {
  validate(design);
  const { altitudeKm, inclinationDeg, planes, satellitesPerPlane, phasing } = design;
  const radiusKm = EARTH_RADIUS_KM + altitudeKm;
  const inclinationRad = toRadians(inclinationDeg);

  // Spacing: the planes share the full turn around the Earth, and the satellites share the full turn of their ring.
  const planeSpacingDeg = 360 / planes;
  const satelliteSpacingDeg = 360 / satellitesPerPlane;
  // Phasing: each plane starts its satellites a little further along than the plane before it,
  // by F/total of a turn, so neighboring rings are staggered instead of moving side by side.
  const phaseOffsetDeg = (phasing * 360) / (planes * satellitesPerPlane);

  const orbits: CircularOrbit[] = [];
  for (let plane = 0; plane < planes; plane++) {
    for (let satellite = 0; satellite < satellitesPerPlane; satellite++) {
      orbits.push({
        radiusKm,
        inclinationRad,
        raanRad: toRadians(plane * planeSpacingDeg),
        phaseRad: toRadians(satellite * satelliteSpacingDeg + plane * phaseOffsetDeg),
      });
    }
  }
  return orbits;
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function validate(design: ConstellationDesign): void {
  const { altitudeKm, inclinationDeg, planes, satellitesPerPlane, phasing } = design;
  const isCount = (n: number): boolean => Number.isInteger(n) && n > 0;

  check(Number.isFinite(altitudeKm) && altitudeKm > 0, "altitudeKm", altitudeKm, "a finite number above 0");
  check(Number.isFinite(inclinationDeg), "inclinationDeg", inclinationDeg, "a finite number");
  check(isCount(planes), "planes", planes, "a positive whole number");
  check(isCount(satellitesPerPlane), "satellitesPerPlane", satellitesPerPlane, "a positive whole number");
  const phasingOk = Number.isInteger(phasing) && phasing >= 0 && phasing < planes;
  check(phasingOk, "phasing", phasing, "a whole number from 0 to planes - 1");
}

function check(ok: boolean, field: keyof ConstellationDesign, value: number, rule: string): void {
  if (!ok) throw new RangeError(`${field} must be ${rule}, got ${value}`);
}
