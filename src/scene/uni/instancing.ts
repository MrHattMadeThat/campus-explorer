import { useLayoutEffect, type RefObject } from 'react';
import * as THREE from 'three';

/** Fill an InstancedMesh from a list of matrices (and optional colours). */
export function useInstanceMatrices(
  ref: RefObject<THREE.InstancedMesh | null>,
  matrices: THREE.Matrix4[],
  colors?: THREE.Color[]
) {
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    matrices.forEach((mat, i) => m.setMatrixAt(i, mat));
    if (colors) colors.forEach((c, i) => m.setColorAt(i, c));
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  }, [ref, matrices, colors]);
}

export function compose(
  x: number,
  y: number,
  z: number,
  rx: number,
  ry: number,
  rz: number,
  sx: number,
  sy = sx,
  sz = sx
) {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    new THREE.Vector3(sx, sy, sz)
  );
}
