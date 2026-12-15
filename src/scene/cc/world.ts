/**
 * Harborview world layout: one source of truth for the terrain shape,
 * the shoreline, the walkable bounds and the "keep clear" zones that
 * scatter (trees, grass, rocks) must avoid.
 *
 * Axes: north = -Z (the Student Success Hall), south = +Z (the harbour & promenade).
 * The player spawns at (0, 27.5) right by the sparkling waterfront promenade,
 * looking north through the grand Welcome Archway into the coastal campus!
 */
import type { ObstacleBox, WorldBounds } from '../PlayerController';

export const WALK_BOUNDS: WorldBounds = { minX: -52, maxX: 52, minZ: -48, maxZ: 54 };

/** Sea surface height (the player always walks at y = 0). */
export const WATER_Y = -0.7;

/** Seawall face (the promenade's sea edge) runs along this Z. */
export const SEAWALL_Z = 33.2;
/** The seawall + promenade run between these X values; west of it is the beach. */
export const SEAWALL_MIN_X = -13;
export const SEAWALL_MAX_X = 46;
/** Where the sand of the beach meets the water. */
export const BEACH_WATERLINE_Z = 40;

/** The pier: a 3 m wide deck heading straight out to sea. */
export const PIER = { minX: 16, maxX: 19, startZ: 29, endZ: 52 };

/** Boardwalk path through the dunes down to the beach. */
export const DUNE_PATH = { minX: -27.2, maxX: -24.8 };
export const DUNES = { minX: -39, maxX: -15, minZ: 23, maxZ: 31 };

/** Lighthouse point (east headland). */
export const LIGHTHOUSE_XZ: [number, number] = [70, 84];

// ---------------------------------------------------------------- helpers

export function smoothstep(e0: number, e1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

/** Cheap deterministic value noise (no Math.random, so the land never moves). */
function hash2(ix: number, iz: number) {
  let h = ix * 374761393 + iz * 668265263;
  h = (h ^ (h >>> 13)) * 1274126177;
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967295;
}

export function valueNoise(x: number, z: number) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

export function fbm(x: number, z: number) {
  return (
    valueNoise(x, z) * 0.55 +
    valueNoise(x * 2.1 + 17, z * 2.1 - 9) * 0.3 +
    valueNoise(x * 4.3 - 31, z * 4.3 + 5) * 0.15
  );
}

/** Seeded PRNG (mulberry32). Use for every scatter so the layout is stable. */
export function makeRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- shoreline

/** Z of the coastline at a given X (land is north of it, z < shoreZ). */
export function shoreZ(x: number) {
  if (x < SEAWALL_MIN_X) {
    // Beach, curling south into the spruce-covered west headland.
    return BEACH_WATERLINE_Z + 34 * smoothstep(-44, -64, x);
  }
  // Seawall, then the east headland running out to the lighthouse point.
  const out = SEAWALL_Z + 58 * smoothstep(44, 62, x);
  return out - 52 * smoothstep(80, 104, x);
}

export type Ground = 'grass' | 'sand' | 'rock' | 'seabed' | 'forest';

export interface GroundSample {
  h: number;
  ground: Ground;
}

/** Distance (m) outside the walkable land rectangle. */
function outsideLand(x: number, z: number) {
  const dx = Math.max(WALK_BOUNDS.minX - x, x - WALK_BOUNDS.maxX, 0);
  const dz = Math.max(WALK_BOUNDS.minZ - z, 0);
  return Math.hypot(dx, dz);
}

function duneHeight(x: number, z: number) {
  if (x < DUNES.minX - 3 || x > DUNES.maxX + 3 || z < DUNES.minZ - 2 || z > DUNES.maxZ + 2) {
    return 0;
  }
  const ex = smoothstep(DUNES.minX - 3, DUNES.minX + 2, x) * (1 - smoothstep(DUNES.maxX - 2, DUNES.maxX + 3, x));
  const ez = smoothstep(DUNES.minZ - 2, DUNES.minZ + 2.5, z) * (1 - smoothstep(DUNES.maxZ - 2, DUNES.maxZ + 1.5, z));
  // Keep the path corridor flat.
  const pathMid = (DUNE_PATH.minX + DUNE_PATH.maxX) / 2;
  const gap = smoothstep(1.4, 3.6, Math.abs(x - pathMid));
  const n = 0.55 + 0.75 * valueNoise(x * 0.22 + 3, z * 0.3 - 7);
  return 1.25 * ex * ez * gap * n;
}

/** Terrain height and surface type at world (x, z). */
export function sampleGround(x: number, z: number): GroundSample {
  const shore = shoreZ(x);
  const inland = shore - z; // > 0 on land
  const out = outsideLand(x, z);
  const onBeach = x < SEAWALL_MIN_X;

  // ---- Sea floor
  if (inland < 0) {
    if (onBeach && x > -46) {
      // Sand keeps sloping gently under the water.
      const t = (z - 28) / 12;
      return { h: Math.max(-0.75 * t * t, -3.2), ground: 'seabed' };
    }
    const depth = Math.min(1.2 + -inland * 0.18, 4);
    return { h: WATER_Y - depth, ground: 'seabed' };
  }

  // ---- Hills / headlands beyond the walkable land
  const hillNoise = fbm(x * 0.028 + 11, z * 0.028 - 4);
  const hills =
    smoothstep(2, 28, out) * (5 + 9 * hillNoise) + smoothstep(25, 80, out) * (6 + 6 * hillNoise);

  // Headland cliffs: land right at the waterline outside the walk area.
  const coastal = out > 0 && inland < 10;
  if (onBeach && x > -46 && z > 28) {
    // Beach sand, sloping into the water.
    const t = (z - 28) / 12;
    const sand = -0.75 * t * t;
    const h = sand + hills * smoothstep(0, 6, inland);
    return { h, ground: out > 3 && h > 0.8 ? 'rock' : 'sand' };
  }

  let h = hills;
  if (coastal) {
    const cliff = (3 + 4 * hillNoise) * smoothstep(1, 9, out);
    h = Math.max(h * smoothstep(0, 7, inland), cliff * smoothstep(-0.5, 2.5, inland)) + WATER_Y * (1 - smoothstep(0, 2.5, inland));
  }

  // Seawall strip: dip under the promenade so the wall face hides the step.
  if (!onBeach && x <= SEAWALL_MAX_X && inland < 1.6 && out < 3) {
    h = Math.min(h, WATER_Y * (1 - smoothstep(0, 1.6, inland)));
  }

  h += duneHeight(x, z);

  let ground: Ground = 'grass';
  if (duneHeight(x, z) > 0.15) ground = 'sand';
  else if (coastal && h > 0.4 && inland < 5) ground = 'rock';
  else if (out > 4) ground = 'forest';
  return { h, ground };
}

export function heightAt(x: number, z: number) {
  return sampleGround(x, z).h;
}

// ---------------------------------------------------------------- keep-clear zones

export interface Rect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/** Areas where no tree / tuft / rock may be scattered (buildings, paths, lots). */
export const KEEP_CLEAR: Rect[] = [
  // Student Success Hall + outdoor study pergola & terrace (North)
  { minX: -18, maxX: 18, minZ: -41, maxZ: -21 },
  // Health Sciences + clinical ambulance bay (West)
  { minX: -44, maxX: -22, minZ: -18, maxZ: 10 },
  // Applied Tech Center + outdoor maker/fabrication yard (East)
  { minX: 22, maxX: 45, minZ: -23, maxZ: 6 },
  // Central Coastal Commons, walkways & grand arrival avenue
  { minX: -24, maxX: 24, minZ: -22, maxZ: 16 },
  // Waterfront arrival avenue, archway, shuttle, café, boathouse & promenade strip
  { minX: -20, maxX: 48, minZ: 16, maxZ: 34 },
  // Commuter Parking lot (East)
  { minX: 30, maxX: 49, minZ: 5.5, maxZ: 21.5 },
  // Picnic area (West)
  { minX: -43, maxX: -24, minZ: 6, maxZ: 19 },
  // Dune path
  { minX: DUNE_PATH.minX - 1, maxX: DUNE_PATH.maxX + 1, minZ: 14, maxZ: 34 },
  // Outer north loop path
  { minX: -44, maxX: 44, minZ: -44, maxZ: -40 },
];

export function inRect(x: number, z: number, r: Rect, pad = 0) {
  return x > r.minX - pad && x < r.maxX + pad && z > r.minZ - pad && z < r.maxZ + pad;
}

export function isClear(x: number, z: number, pad = 0) {
  for (const r of KEEP_CLEAR) if (inRect(x, z, r, pad)) return false;
  return true;
}

/** Water + dune collision so the player can never walk into the sea. */
export const SHORE_OBSTACLES: ObstacleBox[] = [
  // Beach waterline (west of the seawall)
  { minX: -80, maxX: SEAWALL_MIN_X, minZ: BEACH_WATERLINE_Z - 1.4, maxZ: 120 },
  // Seawall, from the beach steps to the pier
  { minX: SEAWALL_MIN_X, maxX: PIER.minX, minZ: SEAWALL_Z, maxZ: 120 },
  // Seawall, east of the pier
  { minX: PIER.maxX, maxX: 80, minZ: SEAWALL_Z, maxZ: 120 },
  // Rock groyne between beach and seawall
  { minX: SEAWALL_MIN_X - 1.2, maxX: SEAWALL_MIN_X + 0.4, minZ: SEAWALL_Z - 0.4, maxZ: 120 },
  // Dunes either side of the boardwalk path (you cross them on the path)
  { minX: DUNES.minX - 2, maxX: DUNE_PATH.minX, minZ: DUNES.minZ + 1.2, maxZ: DUNES.maxZ - 0.6 },
  { minX: DUNE_PATH.maxX, maxX: DUNES.maxX - 0.5, minZ: DUNES.minZ + 1.2, maxZ: DUNES.maxZ - 0.6 },
];
