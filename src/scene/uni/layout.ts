/**
 * Maplewood University grounds — the one place that says WHERE things go.
 * Coordinates: -Z is north (the clock tower / Student Center side as seen from
 * spawn at [0,0,14]), +Z is south (the main gate), +X east (track), -X west (pond).
 */
import type { ObstacleBox, WorldBounds } from '../PlayerController';
import { fbm, mulberry32, smoothstep } from './rng';

export type V2 = [number, number];

/** The walkable area. The old quad was x -24..24, z -18..22. */
export const UNI_BOUNDS: WorldBounds = { minX: -56, maxX: 58, minZ: -52, maxZ: 54 };

/** The boundary wall runs just outside the walkable rectangle. */
export const WALL_INSET = 0.5;
export const WALL = {
  minX: UNI_BOUNDS.minX - WALL_INSET,
  maxX: UNI_BOUNDS.maxX + WALL_INSET,
  minZ: UNI_BOUNDS.minZ - WALL_INSET,
  maxZ: UNI_BOUNDS.maxZ + WALL_INSET,
};
export const GATE_X = 0;
export const GATE_HALF = 3.2;

/** Distance from (x,z) to the outside of the wall rectangle (0 inside). */
export function outsideDistance(x: number, z: number) {
  const dx = Math.max(WALL.minX - x, 0, x - WALL.maxX);
  const dz = Math.max(WALL.minZ - z, 0, z - WALL.maxZ);
  return Math.hypot(dx, dz);
}

/** Ground height: flat inside the walls, rolling hills outside. */
export function terrainHeight(x: number, z: number) {
  const d = outsideDistance(x, z);
  if (d <= 0) return 0;
  const near = smoothstep(3, 28, d) * (2 + 7 * fbm(x / 21, z / 21));
  const far = smoothstep(18, 120, d) * (8 + 26 * fbm(x / 48 + 5, z / 48 - 3));
  return near + far;
}

// ---------------------------------------------------------------- paths
export interface PathDef {
  pts: V2[];
  width: number;
}

const circlePts = (cx: number, cz: number, r: number, n: number, start = 0): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = start + (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * r, cz + Math.sin(a) * r] as V2;
  });

export const GAZEBO: V2 = [1, -40];

export const PATHS: PathDef[] = [
  // Grand avenue from the quad down to the main gate
  { pts: [[0, 18], [0, 56]], width: 4.2 },
  // South-west: avenue -> dorm corner -> west bank
  { pts: [[0, 26], [-10, 27.5], [-20, 26.5], [-29, 23]], width: 2.6 },
  // West bank, between the pond and Humanities Hall, up to the library
  { pts: [[-29, 23], [-31, 12], [-30.5, 0], [-31, -10], [-33, -18], [-29, -25], [-22, -28.5]], width: 2.6 },
  // Footbridge loop around the far side of the pond
  {
    pts: [[-29, 23], [-36, 21], [-43, 20], [-49.5, 15], [-53, 4], [-53, -8], [-49.5, -17], [-41, -20.5], [-33, -18]],
    width: 2.4,
  },
  // North walk: library -> arboretum -> greenhouse -> track
  { pts: [[-22, -28.5], [-12, -29.5], [0, -31.5], [12, -29.5], [22, -31], [29, -26]], width: 2.8 },
  // East walk past the track and the orchard, back to the avenue
  { pts: [[29, -26], [29, -14], [28.5, 0], [29, 14], [27, 26], [16, 31], [0, 32]], width: 2.6 },
  // Quad corners to the north walk
  { pts: [[-11, -4], [-12, -13], [-11.5, -22], [-13, -29.5]], width: 2.2 },
  { pts: [[13, -4], [13.5, -14], [12.5, -22], [12, -29.5]], width: 2.2 },
  // Arboretum loop around the gazebo
  { pts: circlePts(GAZEBO[0], GAZEBO[1], 6.5, 18, Math.PI / 2), width: 2.0 },
  // Short approaches
  { pts: [[-22, -28.5], [-22, -33]], width: 3.2 },
  { pts: [[22, -31], [22, -35]], width: 2.6 },
  { pts: [[-20, 26.5], [-22, 36.5]], width: 2.4 },
];

// ---------------------------------------------------------------- water
export const POND = { cx: -42, cz: -8, rx: 8, rz: 7 };

/** Stream from the pond's south shore to the wall (it runs out under it). */
export const STREAM_PTS: V2[] = [
  [-42, -2],
  [-41, 6],
  [-44, 13],
  [-43, 20],
  [-40, 28],
  [-42, 38],
  [-45, 46],
  [-44, 58],
];
export const STREAM_WIDTH = 3;
export const BRIDGE = { x: -43, z: 20, length: 7, width: 2.4 };

// ---------------------------------------------------------------- buildings & sport
export const LIBRARY = { x: -22, z: -39, w: 16, d: 10, h: 7.5 };
export const GREENHOUSE = { x: 22, z: -39, w: 12, d: 7 };
export const DORM = { x: -22, z: 41, w: 14, d: 8, h: 8.4 };
export const TRACK = { cx: 45, cz: 0, halfLen: 14, rOuter: 10, rInner: 6 };
export const BLEACHERS = { x: 32.5, z: 0, w: 3, len: 18 };
export const PUMPKIN_PATCH = { x: 35.5, z: -40, w: 8.5, d: 9.5 };

// ---------------------------------------------------------------- gardens
export interface Rect {
  x: number;
  z: number;
  w: number;
  d: number;
}

export const FLOWER_BEDS: Rect[] = [
  { x: -27.5, z: -31.3, w: 6, d: 1.6 },
  { x: -16.5, z: -31.3, w: 6, d: 1.6 },
  { x: 16.8, z: -33.9, w: 5, d: 1.4 },
  { x: 27.2, z: -33.9, w: 5, d: 1.4 },
  { x: -5.5, z: 50.5, w: 5, d: 2 },
  { x: 5.5, z: 50.5, w: 5, d: 2 },
  { x: -5.2, z: 21.6, w: 3.2, d: 2 },
  { x: 5.2, z: 21.6, w: 3.2, d: 2 },
  { x: -28.2, z: 35.4, w: 5, d: 1.4 },
  { x: -15.8, z: 35.4, w: 5, d: 1.4 },
  { x: -35, z: 26, w: 3, d: 2.2 },
];

/** Hedges as line segments [x0,z0,x1,z1]. */
export const HEDGES: [number, number, number, number][] = [
  [-32, -33, -32, -44.5],
  [-12, -33, -12, -44.5],
  [-30, 47, -14, 47],
  [15, -34.5, 15, -43.5],
  [29, -34.5, 29, -43.5],
  [-3.5, 41, -3.5, 49],
  [3.5, 41, 3.5, 49],
];
export const HEDGE_W = 0.9;

// ---------------------------------------------------------------- props
export const LAMPS: [number, number][] = [
  // existing quad lamps
  [-2.8, 9.5], [2.8, 9.5], [-2.8, -9.5], [2.8, -9.5], [-10.5, -4.5], [10.5, -4.5],
  // avenue
  [-3, 24], [3, 24], [-3, 33], [3, 33], [-3, 42], [3, 42], [-3, 51], [3, 51],
  // around the grounds
  [-10, 29], [-30, 26], [-32.8, 4], [-28.9, -13], [-37.5, 22.6], [-47.6, 23.8],
  [-12, -31.6], [-4, -33.4], [6, -33.4], [12, -27.4], [31, -14], [31, 14],
  [26.5, 28.5], [10, 33.6], [-55, 4], [-42.5, -23.2],
];

/** [x, z, rotationY] — the bench model's seat faces +Z at rotation 0. */
export const BENCHES: [number, number, number][] = [
  // existing quad benches
  [-4.5, 4.5, Math.PI * 0.75], [4.5, 4.5, -Math.PI * 0.75], [-4.5, -5.8, Math.PI * 0.25], [4.5, -5.8, -Math.PI * 0.25],
  // pond overlook
  [-52.6, -14, 1.06], [-46, -21.4, 0.29],
  [-33.4, 0, -Math.PI / 2],
  // gazebo / arboretum
  [GAZEBO[0] - 9, GAZEBO[1], Math.PI / 2], [GAZEBO[0] + 9, GAZEBO[1], -Math.PI / 2],
  // avenue
  [-3.6, 29, Math.PI / 2], [3.6, 29, -Math.PI / 2], [-3.6, 38, Math.PI / 2], [3.6, 38, -Math.PI / 2],
  // track side
  [30.6, -20, -Math.PI / 2], [30.6, 20, -Math.PI / 2],
];

// ---------------------------------------------------------------- helpers
function distToSeg(px: number, pz: number, a: V2, b: V2) {
  const vx = b[0] - a[0];
  const vz = b[1] - a[1];
  const len2 = vx * vx + vz * vz || 1;
  const t = Math.max(0, Math.min(1, ((px - a[0]) * vx + (pz - a[1]) * vz) / len2));
  return Math.hypot(px - (a[0] + vx * t), pz - (a[1] + vz * t));
}

export function distToPolyline(px: number, pz: number, pts: V2[]) {
  let d = Infinity;
  for (let i = 0; i < pts.length - 1; i++) d = Math.min(d, distToSeg(px, pz, pts[i], pts[i + 1]));
  return d;
}

function insideBox(x: number, z: number, b: ObstacleBox, m: number) {
  return x > b.minX - m && x < b.maxX + m && z > b.minZ - m && z < b.maxZ + m;
}

export function inPond(x: number, z: number, margin = 0) {
  const dx = (x - POND.cx) / (POND.rx + margin);
  const dz = (z - POND.cz) / (POND.rz + margin);
  return dx * dx + dz * dz < 1;
}

// ---------------------------------------------------------------- obstacles
function rectBox(cx: number, cz: number, w: number, d: number): ObstacleBox {
  return { minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2 };
}

function pondBoxes(): ObstacleBox[] {
  const out: ObstacleBox[] = [];
  const slices = 8;
  const shrink = 0.35;
  const rx = POND.rx - shrink;
  for (let i = 0; i < slices; i++) {
    const x0 = POND.cx - rx + (i / slices) * rx * 2;
    const x1 = POND.cx - rx + ((i + 1) / slices) * rx * 2;
    const xm = (x0 + x1) / 2 - POND.cx;
    const hz = (POND.rz - shrink) * Math.sqrt(Math.max(0, 1 - (xm / rx) ** 2));
    out.push({ minX: x0, maxX: x1, minZ: POND.cz - hz, maxZ: POND.cz + hz });
  }
  return out;
}

/** Sample the stream centre line (Catmull-Rom through STREAM_PTS). */
export function sampleStream(step = 1): V2[] {
  return sampleCurve(STREAM_PTS, step);
}

export function sampleCurve(pts: V2[], step: number): V2[] {
  if (pts.length < 3) {
    // straight segments
    const out: V2[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
      for (let k = 0; k < n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  const out: V2[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function streamBoxes(): ObstacleBox[] {
  const pts = sampleStream(2);
  const hw = STREAM_WIDTH / 2 - 0.35;
  const out: ObstacleBox[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const minZ = Math.min(a[1], b[1]);
    const maxZ = Math.max(a[1], b[1]);
    // leave the footbridge crossing open
    if (maxZ > BRIDGE.z - BRIDGE.width / 2 - 0.2 && minZ < BRIDGE.z + BRIDGE.width / 2 + 0.2) continue;
    if (minZ > UNI_BOUNDS.maxZ + 1) continue;
    out.push({
      minX: Math.min(a[0], b[0]) - hw,
      maxX: Math.max(a[0], b[0]) + hw,
      minZ,
      maxZ,
    });
  }
  return out;
}

function hedgeBoxes(): ObstacleBox[] {
  return HEDGES.map(([x0, z0, x1, z1]) => ({
    minX: Math.min(x0, x1) - HEDGE_W / 2,
    maxX: Math.max(x0, x1) + HEDGE_W / 2,
    minZ: Math.min(z0, z1) - HEDGE_W / 2,
    maxZ: Math.max(z0, z1) + HEDGE_W / 2,
  }));
}

export const BUILDING_BOXES: ObstacleBox[] = [
  // Library (body + portico steps)
  rectBox(LIBRARY.x, LIBRARY.z, LIBRARY.w + 0.6, LIBRARY.d + 0.6),
  rectBox(LIBRARY.x, LIBRARY.z + LIBRARY.d / 2 + 1.1, 8.6, 2.2),
  rectBox(GREENHOUSE.x, GREENHOUSE.z, GREENHOUSE.w + 0.6, GREENHOUSE.d + 0.6),
  rectBox(DORM.x, DORM.z, DORM.w + 0.6, DORM.d + 0.6),
  rectBox(BLEACHERS.x, BLEACHERS.z, BLEACHERS.w, BLEACHERS.len),
  // Scoreboard posts at the north end of the track
  rectBox(TRACK.cx, TRACK.cz - TRACK.halfLen - TRACK.rOuter - 2.4, 5, 0.6),
];

export const UNI_EXTRA_OBSTACLES: ObstacleBox[] = [
  ...BUILDING_BOXES,
  ...pondBoxes(),
  ...streamBoxes(),
  // Footbridge rails keep you on the deck
  {
    minX: BRIDGE.x - BRIDGE.length / 2,
    maxX: BRIDGE.x + BRIDGE.length / 2,
    minZ: BRIDGE.z - BRIDGE.width / 2 - 0.15,
    maxZ: BRIDGE.z - BRIDGE.width / 2,
  },
  {
    minX: BRIDGE.x - BRIDGE.length / 2,
    maxX: BRIDGE.x + BRIDGE.length / 2,
    minZ: BRIDGE.z + BRIDGE.width / 2,
    maxZ: BRIDGE.z + BRIDGE.width / 2 + 0.15,
  },
  ...hedgeBoxes(),
  ...FLOWER_BEDS.map((b) => rectBox(b.x, b.z, b.w, b.d)),
  // Gazebo posts + railings; openings north and south so you can step inside
  ...Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    return rectBox(GAZEBO[0] + Math.cos(a) * 3, GAZEBO[1] + Math.sin(a) * 3, 0.5, 0.5);
  }),
  ...[0, 2, 3, 4, 6, 7].map((i) => {
    const a = ((i + 0.5) / 8) * Math.PI * 2 + Math.PI / 8;
    return rectBox(GAZEBO[0] + Math.cos(a) * 2.8, GAZEBO[1] + Math.sin(a) * 2.8, 0.9, 0.9);
  }),
];

// ---------------------------------------------------------------- trees
export type TreeKind = 'oak' | 'maple' | 'pine' | 'apple';
export interface TreeSpot {
  kind: TreeKind;
  x: number;
  z: number;
  y?: number;
  scale: number;
  rot: number;
  color?: string;
}

export const MAPLE_COLORS = ['#d9480f', '#e8590c', '#f08c00', '#c92a2a', '#e67700', '#f59f00', '#b02525', '#d6336c'];

/** Keep-clear test for scattered things (trees, rocks). */
const QUAD_CORE: ObstacleBox = { minX: -27, maxX: 27, minZ: -26, maxZ: 20 };
export function isClear(x: number, z: number, margin: number) {
  if (insideBox(x, z, QUAD_CORE, 0)) return false;
  for (const p of PATHS) if (distToPolyline(x, z, p.pts) < p.width / 2 + margin) return false;
  for (const b of BUILDING_BOXES) if (insideBox(x, z, b, margin + 1)) return false;
  if (inPond(x, z, margin + 1)) return false;
  if (distToPolyline(x, z, STREAM_PTS) < STREAM_WIDTH / 2 + margin + 0.8) return false;
  const t = TRACK;
  if (
    x > t.cx - t.rOuter - margin - 1 &&
    x < t.cx + t.rOuter + margin + 1 &&
    z > t.cz - t.halfLen - t.rOuter - margin - 1 &&
    z < t.cz + t.halfLen + t.rOuter + margin + 1
  )
    return false;
  if (Math.hypot(x - GAZEBO[0], z - GAZEBO[1]) < 8.5 + margin) return false;
  for (const [x0, z0, x1, z1] of HEDGES) if (distToPolyline(x, z, [[x0, z0], [x1, z1]]) < 1 + margin) return false;
  if (insideBox(x, z, rectBox(PUMPKIN_PATCH.x, PUMPKIN_PATCH.z, PUMPKIN_PATCH.w, PUMPKIN_PATCH.d), margin)) return false;
  for (const [lx, lz] of LAMPS) if (Math.hypot(x - lx, z - lz) < 1.2 + margin) return false;
  for (const [bx, bz] of BENCHES) if (Math.hypot(x - bx, z - bz) < 1.6 + margin) return false;
  for (const r of FLOWER_BEDS) if (insideBox(x, z, rectBox(r.x, r.z, r.w, r.d), margin + 0.5)) return false;
  return true;
}

function buildTrees(): { near: TreeSpot[]; far: TreeSpot[] } {
  const rnd = mulberry32(1887);
  const near: TreeSpot[] = [];
  const pickMaple = () => MAPLE_COLORS[Math.floor(rnd() * MAPLE_COLORS.length)];

  // Avenue of maples down to the gate
  for (let i = 0; i < 4; i++) {
    const z = 24.5 + i * 6.6;
    for (const side of [-1, 1]) {
      near.push({ kind: 'maple', x: side * 6.2, z, scale: 1.05 + rnd() * 0.15, rot: rnd() * 6.28, color: MAPLE_COLORS[(i * 2 + (side > 0 ? 1 : 0)) % MAPLE_COLORS.length] });
    }
  }

  // Orchard rows (south-east)
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 7; c++) {
      const x = 14 + c * 6 + (r % 2) * 1.5;
      const z = 38 + r * 5.6;
      near.push({ kind: 'apple', x, z, scale: 0.68 + rnd() * 0.08, rot: rnd() * 6.28 });
    }
  }

  // Scattered trees: arboretum gets mostly maples, the rest is mixed
  const tries = 900;
  let placed = 0;
  for (let i = 0; i < tries && placed < 95; i++) {
    const x = UNI_BOUNDS.minX + 2 + rnd() * (UNI_BOUNDS.maxX - UNI_BOUNDS.minX - 4);
    const z = UNI_BOUNDS.minZ + 2 + rnd() * (UNI_BOUNDS.maxZ - UNI_BOUNDS.minZ - 4);
    // orchard and gate forecourt stay open
    if (x > 10 && z > 34) continue;
    if (Math.abs(x) < 9 && z > 20) continue;
    if (!isClear(x, z, 1.6)) continue;
    if (near.some((t) => Math.hypot(t.x - x, t.z - z) < 4.2)) continue;
    const arboretum = x > -12 && x < 14 && z < -32;
    const roll = rnd();
    const kind: TreeKind = arboretum
      ? roll < 0.6 ? 'maple' : roll < 0.8 ? 'oak' : 'pine'
      : roll < 0.38 ? 'maple' : roll < 0.7 ? 'oak' : 'pine';
    near.push({
      kind,
      x,
      z,
      scale: 0.9 + rnd() * 0.45,
      rot: rnd() * 6.28,
      color: kind === 'maple' ? pickMaple() : undefined,
    });
    placed++;
  }

  // The forest beyond the wall, climbing the hills
  const far: TreeSpot[] = [];
  const R = 175;
  for (let i = 0; i < 4000 && far.length < 520; i++) {
    const x = -R + rnd() * R * 2;
    const z = -R + rnd() * R * 2;
    const d = outsideDistance(x, z);
    if (d < 2.5) continue;
    // thicker near the wall (a tree line), thinning on the far hills
    const keep = d < 22 ? 0.9 : d < 60 ? 0.45 : 0.22;
    if (rnd() > keep) continue;
    // keep the view out of the main gate open-ish
    if (Math.abs(x) < 7 && z > WALL.maxZ && z < WALL.maxZ + 16) continue;
    const roll = rnd();
    const kind: TreeKind = roll < 0.42 ? 'pine' : roll < 0.75 ? 'maple' : 'oak';
    far.push({
      kind,
      x,
      z,
      y: terrainHeight(x, z) - 0.15,
      scale: 1.0 + rnd() * 0.8 + Math.min(d, 60) * 0.006,
      rot: rnd() * 6.28,
      color: kind === 'maple' ? pickMaple() : undefined,
    });
  }
  return { near, far };
}

export const TREES = buildTrees();

/** The original quad trees (kept where they were). */
export const QUAD_TREES: TreeSpot[] = [
  { kind: 'oak', x: -10, z: -12, scale: 1.15, rot: 0 },
  { kind: 'oak', x: 10, z: -12, scale: 1.1, rot: 0 },
  { kind: 'oak', x: -10.5, z: 5.5, scale: 1.05, rot: 0 },
  { kind: 'oak', x: 10.5, z: 5.5, scale: 1.0, rot: 0 },
  { kind: 'pine', x: -16, z: -14, scale: 1.2, rot: 0 },
  { kind: 'pine', x: 16, z: -14, scale: 1.15, rot: 0 },
  { kind: 'pine', x: -22, z: 10, scale: 1.2, rot: 0 },
  { kind: 'maple', x: -8, z: 20, scale: 1.1, rot: 1, color: '#e8590c' },
  { kind: 'maple', x: 9, z: 20, scale: 1.15, rot: 2, color: '#c92a2a' },
  { kind: 'pine', x: 22, z: -12, scale: 1.25, rot: 0 },
  { kind: 'pine', x: -22, z: -12, scale: 1.2, rot: 0 },
];

/** Tree trunks are solid too (small boxes, so you can still walk under the canopy). */
export const TRUNK_OBSTACLES: ObstacleBox[] = [...QUAD_TREES, ...TREES.near].map((t) => {
  const r = 0.3 * t.scale;
  return { minX: t.x - r, maxX: t.x + r, minZ: t.z - r, maxZ: t.z + r };
});
