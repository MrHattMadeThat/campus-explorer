/**
 * Maplewood University grounds — the one place that says WHERE things go.
 * Coordinates: -Z is north (Clock Tower -> Domed Library), +Z is south
 * (Student Center -> Main Gate -> Front Road & Shuttle Stop),
 * +X east (Science, Engineering, Track), -X west (Humanities, Dorm, Pond).
 */
import type { ObstacleBox, WorldBounds } from '../PlayerController';
import { fbm, mulberry32, smoothstep } from './rng';

export type V2 = [number, number];

/** The walkable area — includes the front sidewalk outside the open main gate. */
export const UNI_BOUNDS: WorldBounds = { minX: -56, maxX: 58, minZ: -52, maxZ: 58.4 };

/** The boundary wall runs around the main campus perimeter. */
export const WALL_INSET = 0.5;
export const WALL = {
  minX: UNI_BOUNDS.minX - WALL_INSET,
  maxX: UNI_BOUNDS.maxX + WALL_INSET,
  minZ: UNI_BOUNDS.minZ - WALL_INSET,
  maxZ: 54.5,
};
export const GATE_X = 0;
export const GATE_HALF = 3.8;

/** Distance from (x,z) to the outside of the flat campus + front-road corridor (0 inside). */
export function outsideDistance(x: number, z: number) {
  // Keep the entire east-west front road corridor flat so University Ave sits cleanly
  const roadMinZ = WALL.maxZ - 0.5;
  const roadMaxZ = WALL.maxZ + 17.5;
  if (z >= roadMinZ && z <= roadMaxZ) return 0;

  const dx = Math.max(WALL.minX - x, 0, x - WALL.maxX);
  const dz =
    z > roadMaxZ
      ? z - roadMaxZ
      : Math.max(WALL.minZ - z, 0, z - WALL.maxZ);
  return Math.hypot(dx, dz);
}

/** Ground height: flat inside the walls & along the front road, rolling hills outside. */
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

export const GAZEBO: V2 = [-20, -39];

export const PATHS: PathDef[] = [
  // Grand Maple Avenue from the quad down through the main gate to the front sidewalk
  { pts: [[0, 16], [0, 56.5]], width: 4.4 },
  // Entrance plaza spur right to the Student Center steps (just beyond the gate!)
  { pts: [[0, 44.5], [-11.5, 44.5], [-11.5, 41.2]], width: 3.6 },
  // Mid-avenue west path (north of Student Center) -> Dorm -> West Bank
  { pts: [[0, 26], [-12, 26.5], [-22, 26], [-29, 23]], width: 2.6 },
  // West bank, between the pond and Humanities Hall, up to the arboretum
  { pts: [[-29, 23], [-31, 12], [-30.5, 0], [-31, -10], [-33, -18], [-29, -25], [-20, -31]], width: 2.6 },
  // Footbridge loop around the far side of the pond
  {
    pts: [[-29, 23], [-36, 21], [-43, 20], [-49.5, 15], [-53, 4], [-53, -8], [-49.5, -17], [-41, -20.5], [-33, -18]],
    width: 2.4,
  },
  // North walk: Arboretum -> behind Library -> Greenhouse -> Track
  { pts: [[-20, -31], [-12, -32.5], [0, -33.5], [12, -32.5], [22, -32], [29, -26]], width: 2.8 },
  // East walk past the track and the orchard, back to the avenue
  { pts: [[29, -26], [29, -14], [28.5, 0], [29, 14], [27, 26], [16, 31], [0, 32]], width: 2.6 },
  // Quad corners to the north walk (flanking the Grand Library)
  { pts: [[-11, -4], [-12, -14], [-12, -24], [-12, -32.5]], width: 2.4 },
  { pts: [[13, -4], [13.5, -14], [12.5, -24], [12, -32.5]], width: 2.4 },
  // Arboretum loop around the gazebo
  { pts: circlePts(GAZEBO[0], GAZEBO[1], 6.5, 18, Math.PI / 2), width: 2.0 },
  // Short approaches to Greenhouse and Dorm
  { pts: [[22, -32], [22, -35]], width: 2.6 },
  { pts: [[-26, 25], [-32, 34.5]], width: 2.4 },
  // Walkway spur to Recreation & Athletics Center
  { pts: [[27, 26], [31, 29], [36, 30.5]], width: 2.8 },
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
  [-43, 38],
  [-46, 46],
  [-46, 54.5],
];
export const STREAM_WIDTH = 3;
export const BRIDGE = { x: -43, z: 20, length: 7, width: 2.4 };

// ---------------------------------------------------------------- buildings & sport
/** Grand Domed Library — now the prestigious north anchor of the main Quad, enterable! */
export const LIBRARY = { x: 0, z: -24, w: 16, d: 10, h: 7.5 };
/** Column X offsets for Library portico (wide 3.0m central bay for walking through!) */
export const LIBRARY_COLUMNS = [-4.1, -2.7, -1.5, 1.5, 2.7, 4.1];
/** Maplewood Student Center — right beyond the main entrance! */
export const STUDENT_CENTER = { x: -11.5, z: 36, w: 12, d: 8, h: 6.4 };
/** Recreation & Athletics Center — south of the running track, north of the orchard (faces west). */
export const REC_CENTER = { x: 41, z: 30.5, w: 10.5, d: 7.5, h: 6.2 };
export const GREENHOUSE = { x: 22, z: -39, w: 12, d: 7 };
export const DORM = { x: -32, z: 40, w: 14, d: 8, h: 8.4 };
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
  // Flanking the Grand Library front lawn
  { x: -6.8, z: -17.6, w: 3.4, d: 1.5 },
  { x: 6.8, z: -17.6, w: 3.4, d: 1.5 },
  // Flanking the Greenhouse
  { x: 16.8, z: -33.9, w: 5, d: 1.4 },
  { x: 27.2, z: -33.9, w: 5, d: 1.4 },
  // Framing the Main Gate inside the wall
  { x: -6.4, z: 51.0, w: 4.8, d: 1.8 },
  { x: 6.4, z: 51.0, w: 4.8, d: 1.8 },
  // Framing the entrance avenue south of the quad
  { x: -5.2, z: 21.6, w: 3.2, d: 2 },
  { x: 5.2, z: 21.6, w: 3.2, d: 2 },
  // Student Center terrace flower beds
  { x: -15.8, z: 41.2, w: 3.0, d: 1.4 },
  { x: -7.2, z: 41.2, w: 3.0, d: 1.4 },
  // Pond overlook
  { x: -35, z: 26, w: 3, d: 2.2 },
];

/** Hedges as line segments [x0,z0,x1,z1]. */
export const HEDGES: [number, number, number, number][] = [
  [-9.5, -29.5, -9.5, -20.5],
  [9.5, -29.5, 9.5, -20.5],
  [-38, 46.5, -26, 46.5],
  [15, -34.5, 15, -43.5],
  [29, -34.5, 29, -43.5],
  [3.8, 42, 3.8, 49.5],
];
export const HEDGE_W = 0.9;

// ---------------------------------------------------------------- props
export const LAMPS: [number, number][] = [
  // Central quad lamps
  [-2.8, 9.5], [2.8, 9.5], [-2.8, -9.5], [2.8, -9.5], [-10.5, -4.5], [10.5, -4.5],
  // Library approach
  [-4.6, -15.2], [4.6, -15.2],
  // Maple Avenue down to the main gate
  [-3.2, 24], [3.2, 24], [-3.2, 33], [3.2, 33], [3.2, 42], [-3.2, 50.5], [3.2, 50.5],
  // Student Center plaza
  [-15.2, 43.2], [-7.5, 43.2],
  // Front sidewalk along University Ave
  [-16, 56.2], [-5.2, 56.2], [5.2, 56.2], [16, 56.2],
  // Around the wider grounds
  [-10, 28.5], [-30, 26], [-32.8, 4], [-28.9, -13], [-37.5, 22.6], [-47.6, 23.8],
  [-12, -34.2], [12, -34.2], [31, -14], [31, 14],
  [26.5, 28.5], [10, 33.6], [-55, 4], [-42.5, -23.2],
];

/** [x, z, rotationY] — the bench model's seat faces +Z at rotation 0. */
export const BENCHES: [number, number, number][] = [
  // Central quad benches
  [-4.5, 4.5, Math.PI * 0.75], [4.5, 4.5, -Math.PI * 0.75], [-4.5, -5.8, Math.PI * 0.25], [4.5, -5.8, -Math.PI * 0.25],
  // Pond overlook
  [-52.6, -14, 1.06], [-46, -21.4, 0.29],
  [-33.4, 0, -Math.PI / 2],
  // Arboretum gazebo
  [GAZEBO[0] - 8.5, GAZEBO[1], Math.PI / 2], [GAZEBO[0] + 8.5, GAZEBO[1], -Math.PI / 2],
  // Entrance avenue & Student Center plaza
  [3.8, 29, -Math.PI / 2], [3.8, 38, -Math.PI / 2],
  [-15.0, 45.2, Math.PI], [-8.0, 45.2, Math.PI],
  // Track side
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
    if (maxZ > BRIDGE.z - BRIDGE.width / 2 - 0.2 && minZ < BRIDGE.z + BRIDGE.width / 2 + 0.2) continue;
    if (minZ > WALL.maxZ) continue;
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
  // Library main body (portico & stairs are walkable! Only individual columns block)
  rectBox(LIBRARY.x, LIBRARY.z, LIBRARY.w + 0.4, LIBRARY.d + 0.4),
  ...LIBRARY_COLUMNS.map((cx) =>
    rectBox(LIBRARY.x + cx, LIBRARY.z + LIBRARY.d / 2 + 1.55, 0.72, 0.72)
  ),
  // Greenhouse, Dorm, Rec Center, Bleachers, Scoreboard
  rectBox(GREENHOUSE.x, GREENHOUSE.z, GREENHOUSE.w + 0.6, GREENHOUSE.d + 0.6),
  rectBox(DORM.x, DORM.z, DORM.w + 0.6, DORM.d + 0.6),
  rectBox(REC_CENTER.x, REC_CENTER.z, REC_CENTER.d + 0.6, REC_CENTER.w + 0.6),
  rectBox(BLEACHERS.x, BLEACHERS.z, BLEACHERS.w, BLEACHERS.len),
  rectBox(TRACK.cx, TRACK.cz - TRACK.halfLen - TRACK.rOuter - 2.4, 5, 0.6),
  // Bus shelter on the front sidewalk
  rectBox(-9.6, WALL.maxZ + 1.55, 4.4, 1.0),
];

export const UNI_EXTRA_OBSTACLES: ObstacleBox[] = [
  ...BUILDING_BOXES,
  // South campus wall segments flanking the open Main Gate so you walk through the gate
  {
    minX: WALL.minX - 1,
    maxX: GATE_X - GATE_HALF - 0.1,
    minZ: WALL.maxZ - 0.55,
    maxZ: WALL.maxZ + 0.55,
  },
  {
    minX: GATE_X + GATE_HALF + 0.1,
    maxX: WALL.maxX + 1,
    minZ: WALL.maxZ - 0.55,
    maxZ: WALL.maxZ + 0.55,
  },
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

/** Keep-clear test for scattered things (trees, rocks, shrubs). */
const QUAD_CORE: ObstacleBox = { minX: -27, maxX: 27, minZ: -31, maxZ: 20 };
const SC_CLEAR: ObstacleBox = {
  minX: STUDENT_CENTER.x - STUDENT_CENTER.w / 2 - 2.5,
  maxX: STUDENT_CENTER.x + STUDENT_CENTER.w / 2 + 2.5,
  minZ: STUDENT_CENTER.z - STUDENT_CENTER.d / 2 - 2.5,
  maxZ: STUDENT_CENTER.z + STUDENT_CENTER.d / 2 + 6.5,
};

export function isClear(x: number, z: number, margin: number) {
  if (z > WALL.maxZ - 1.2) return false; // keep front sidewalk/road clear
  if (insideBox(x, z, QUAD_CORE, 0)) return false;
  if (insideBox(x, z, SC_CLEAR, margin)) return false;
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
  if (Math.hypot(x - 35, z - 30.5) < 4.5 + margin) return false;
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

  // Avenue of maples down to the gate (east side full row, west side framing around Student Center)
  for (let i = 0; i < 4; i++) {
    const z = 24.5 + i * 6.8;
    near.push({
      kind: 'maple',
      x: 6.2,
      z,
      scale: 1.05 + rnd() * 0.15,
      rot: rnd() * 6.28,
      color: MAPLE_COLORS[(i * 2 + 1) % MAPLE_COLORS.length],
    });
  }
  for (const z of [24.5, 48.2]) {
    near.push({
      kind: 'maple',
      x: -6.2,
      z,
      scale: 1.05 + rnd() * 0.15,
      rot: rnd() * 6.28,
      color: pickMaple(),
    });
  }

  // Orchard rows (south-east)
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 7; c++) {
      const x = 14 + c * 6 + (r % 2) * 1.5;
      const z = 38 + r * 5.4;
      near.push({ kind: 'apple', x, z, scale: 0.68 + rnd() * 0.08, rot: rnd() * 6.28 });
    }
  }

  // Scattered trees inside the campus walls
  const tries = 900;
  let placed = 0;
  for (let i = 0; i < tries && placed < 92; i++) {
    const x = UNI_BOUNDS.minX + 2 + rnd() * (UNI_BOUNDS.maxX - UNI_BOUNDS.minX - 4);
    const z = UNI_BOUNDS.minZ + 2 + rnd() * (WALL.maxZ - 2 - (UNI_BOUNDS.minZ + 2));
    if (x > 10 && z > 34) continue;
    if (Math.abs(x) < 9 && z > 20) continue;
    if (!isClear(x, z, 1.6)) continue;
    if (near.some((t) => Math.hypot(t.x - x, t.z - z) < 4.2)) continue;
    const arboretum = x > -34 && x < -6 && z < -30;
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

  // The forest beyond the wall, climbing the hills (keep the entire front road corridor clear!)
  const far: TreeSpot[] = [];
  const R = 175;
  for (let i = 0; i < 4000 && far.length < 520; i++) {
    const x = -R + rnd() * R * 2;
    const z = -R + rnd() * R * 2;
    // Keep front road & sidewalks clear of forest trees
    if (z > WALL.maxZ - 1 && z < WALL.maxZ + 19) continue;
    const d = outsideDistance(x, z);
    if (d < 2.5) continue;
    const keep = d < 22 ? 0.9 : d < 60 ? 0.45 : 0.22;
    if (rnd() > keep) continue;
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

/** The quad trees (framing the central clock tower plaza). */
export const QUAD_TREES: TreeSpot[] = [
  { kind: 'oak', x: -10.5, z: -12, scale: 1.15, rot: 0 },
  { kind: 'oak', x: 10.5, z: -12, scale: 1.1, rot: 0 },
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
