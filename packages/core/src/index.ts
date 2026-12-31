export { EARTH_MU_KM3_PER_S2, EARTH_RADIUS_KM, EARTH_ROTATION_RAD_PER_S } from "./orbit/earth.ts";
export { inertialPosition, orbitalPeriodSeconds } from "./orbit/circular.ts";
export type { CircularOrbit, Vec3 } from "./orbit/circular.ts";
export { earthFixedPosition, latitudeRad, longitudeRad } from "./orbit/frames.ts";
export { createConstellation, DEFAULT_DESIGN } from "./constellation/walker.ts";
export type { ConstellationDesign } from "./constellation/walker.ts";
