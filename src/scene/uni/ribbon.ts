import * as THREE from 'three';
import type { V2 } from './layout';

/**
 * A flat strip that follows a centre line at height y. UVs are in world units
 * divided by `uvScale` (u across, v along), so a repeating texture keeps one size.
 */
export function ribbonGeometry(pts: V2[], width: number, y: number, uvScale = 4) {
  const n = pts.length;
  const positions = new Float32Array(n * 2 * 3);
  const uvs = new Float32Array(n * 2 * 2);
  const normals = new Float32Array(n * 2 * 3);
  const index: number[] = [];
  let along = 0;
  for (let i = 0; i < n; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(n - 1, i + 1)];
    let tx = next[0] - prev[0];
    let tz = next[1] - prev[1];
    const tl = Math.hypot(tx, tz) || 1;
    tx /= tl;
    tz /= tl;
    // left normal
    const nx = -tz;
    const nz = tx;
    if (i > 0) along += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const hw = width / 2;
    const o = i * 6;
    positions[o] = pts[i][0] + nx * hw;
    positions[o + 1] = y;
    positions[o + 2] = pts[i][1] + nz * hw;
    positions[o + 3] = pts[i][0] - nx * hw;
    positions[o + 4] = y;
    positions[o + 5] = pts[i][1] - nz * hw;
    normals[o + 1] = 1;
    normals[o + 4] = 1;
    const u = i * 4;
    uvs[u] = 0;
    uvs[u + 1] = along / uvScale;
    uvs[u + 2] = width / uvScale;
    uvs[u + 3] = along / uvScale;
    if (i < n - 1) {
      const a = i * 2;
      // wind so the face points up (+Y)
      index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  g.setIndex(index);
  return g;
}
