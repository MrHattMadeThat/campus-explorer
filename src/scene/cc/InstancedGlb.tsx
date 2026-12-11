import { useLayoutEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export interface PropPlacement {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}

interface MergedPart {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
}

const mergedCache = new Map<string, MergedPart[]>();

/**
 * Bakes a GLB prop (many small meshes) into ONE merged geometry per material,
 * cached across scene switches so N copies cost one draw call and 0 ms on revisit.
 */
function useMergedParts(url: string): MergedPart[] {
  const { scene } = useGLTF(url);
  return useMemo(() => {
    const cached = mergedCache.get(url);
    if (cached) return cached;

    scene.updateMatrixWorld(true);
    const byMaterial = new Map<THREE.Material, THREE.BufferGeometry[]>();
    scene.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh || Array.isArray(mesh.material)) return;
      const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
      for (const name of Object.keys(g.attributes)) {
        if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
      }
      g.applyMatrix4(mesh.matrixWorld);
      const list = byMaterial.get(mesh.material) ?? [];
      list.push(g);
      byMaterial.set(mesh.material, list);
    });
    const out: MergedPart[] = [];
    byMaterial.forEach((geos, material) => {
      const merged = mergeGeometries(geos, false);
      geos.forEach((g) => g.dispose());
      if (merged) out.push({ geometry: merged, material });
    });
    mergedCache.set(url, out);
    return out;
  }, [scene, url]);
}

function InstancedPart({
  part,
  matrices,
  castShadow,
  receiveShadow,
}: {
  part: MergedPart;
  matrices: THREE.Matrix4[];
  castShadow: boolean;
  receiveShadow: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [matrices]);
  return (
    <instancedMesh
      ref={ref}
      args={[part.geometry, part.material, matrices.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    />
  );
}

/** Many copies of one GLB prop, instanced. Placements must be stable (memoised). */
export function InstancedGlb({
  model,
  placements,
  castShadow = true,
  receiveShadow = true,
}: {
  model: string;
  placements: PropPlacement[];
  castShadow?: boolean;
  receiveShadow?: boolean;
}) {
  const parts = useMergedParts(`./models/${model}.glb`);
  const matrices = useMemo(() => {
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    return placements.map((p) => {
      q.setFromAxisAngle(up, p.rotationY ?? 0);
      const s = p.scale ?? 1;
      return new THREE.Matrix4().compose(
        new THREE.Vector3(...p.position),
        q,
        new THREE.Vector3(s, s, s)
      );
    });
  }, [placements]);

  if (placements.length === 0) return null;
  return (
    <>
      {parts.map((part, i) => (
        <InstancedPart
          key={`${i}-${matrices.length}`}
          part={part}
          matrices={matrices}
          castShadow={castShadow}
          receiveShadow={receiveShadow}
        />
      ))}
    </>
  );
}
