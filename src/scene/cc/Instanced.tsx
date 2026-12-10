import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

export interface InstanceSpec {
  p: [number, number, number];
  /** Euler rotation (radians) */
  r?: [number, number, number];
  s?: number | [number, number, number];
  /** Optional per-instance colour (multiplies the material colour). */
  c?: string | THREE.Color;
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _c = new THREE.Color();

export function specMatrix(spec: InstanceSpec, out = _m) {
  _p.set(...spec.p);
  _e.set(...(spec.r ?? [0, 0, 0]));
  _q.setFromEuler(_e);
  if (typeof spec.s === 'number') _s.setScalar(spec.s);
  else if (spec.s) _s.set(...spec.s);
  else _s.setScalar(1);
  return out.compose(_p, _q, _s);
}

/**
 * One geometry + one material drawn many times in a single draw call.
 * `items` must be memoised by the caller (it is read once per change).
 */
export function Instanced({
  geometry,
  material,
  items,
  castShadow = true,
  receiveShadow = true,
}: {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  items: InstanceSpec[];
  castShadow?: boolean;
  receiveShadow?: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    items.forEach((it, i) => {
      mesh.setMatrixAt(i, specMatrix(it));
      if (it.c !== undefined) mesh.setColorAt(i, _c.set(it.c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);

  if (items.length === 0) return null;
  return (
    <instancedMesh
      key={items.length}
      ref={ref}
      args={[geometry, material, items.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    />
  );
}
