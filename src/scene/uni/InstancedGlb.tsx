import { useLayoutEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export interface GlbInstance {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  /** Optional tint for "leaf" materials (see `tintMaterials`). */
  tint?: string;
}

interface Part {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  tinted: boolean;
  shade: number;
}

/**
 * Draws many copies of a GLB prop cheaply: the model's meshes are merged per
 * material and each group becomes ONE InstancedMesh. A 19-mesh oak becomes
 * 4 draw calls no matter how many oaks there are.
 *
 * `tintMaterials` names (substring match) materials whose colour comes from
 * each instance's `tint` instead (e.g. oak leaves -> autumn maples). Their
 * light/dark variation is kept as a shade factor.
 */
const uniMergedCache = new Map<string, Part[]>();

export function InstancedGlb({
  model,
  items,
  castShadow = true,
  receiveShadow = true,
  tintMaterials,
}: {
  model: string;
  items: GlbInstance[];
  castShadow?: boolean;
  receiveShadow?: boolean;
  tintMaterials?: string[];
}) {
  const { scene } = useGLTF(`./models/${model}.glb`);
  const tintKey = tintMaterials ? tintMaterials.join(',') : '';

  const parts = useMemo<Part[]>(() => {
    const cacheKey = `${model}|${tintKey}`;
    const cached = uniMergedCache.get(cacheKey);
    if (cached) return cached;

    scene.updateMatrixWorld(true);
    const byMat = new Map<THREE.Material, THREE.BufferGeometry[]>();
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      const g = mesh.geometry.clone();
      g.applyMatrix4(mesh.matrixWorld);
      for (const name of Object.keys(g.attributes)) {
        if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
      }
      const geo = g.index ? g.toNonIndexed() : g;
      if (!byMat.has(mat)) byMat.set(mat, []);
      byMat.get(mat)!.push(geo);
    });

    const isTinted = (m: THREE.Material) =>
      !!tintMaterials && tintMaterials.some((t) => m.name.includes(t));

    // brightest tinted material = shade 1
    let maxLum = 0;
    for (const m of byMat.keys()) {
      if (isTinted(m)) {
        const c = (m as THREE.MeshStandardMaterial).color;
        if (c) maxLum = Math.max(maxLum, c.r * 0.3 + c.g * 0.59 + c.b * 0.11);
      }
    }

    const out: Part[] = [];
    for (const [mat, geos] of byMat) {
      const merged = mergeGeometries(geos, false);
      geos.forEach((g) => g.dispose());
      if (!merged) continue;
      merged.computeBoundingSphere();
      const tinted = isTinted(mat);
      let material = mat;
      let shade = 1;
      if (tinted) {
        const std = (mat as THREE.MeshStandardMaterial).clone();
        const c = std.color;
        const lum = c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
        shade = maxLum > 0 ? 0.55 + 0.45 * (lum / maxLum) : 1;
        std.color = new THREE.Color('#ffffff');
        material = std;
      }
      out.push({ geometry: merged, material, tinted, shade });
    }
    uniMergedCache.set(cacheKey, out);
    return out;
  }, [scene, model, tintKey, tintMaterials]);

  return (
    <>
      {parts.map((p, i) => (
        <InstancedPart
          key={i}
          part={p}
          items={items}
          castShadow={castShadow}
          receiveShadow={receiveShadow}
        />
      ))}
    </>
  );
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _c = new THREE.Color();

function InstancedPart({
  part,
  items,
  castShadow,
  receiveShadow,
}: {
  part: Part;
  items: GlbInstance[];
  castShadow: boolean;
  receiveShadow: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    items.forEach((it, i) => {
      _p.set(it.position[0], it.position[1], it.position[2]);
      _q.setFromAxisAngle(_up, it.rotationY ?? 0);
      const s = it.scale ?? 1;
      _s.set(s, s, s);
      _m.compose(_p, _q, _s);
      mesh.setMatrixAt(i, _m);
      if (part.tinted) {
        _c.set(it.tint ?? '#4d8a3a').multiplyScalar(part.shade);
        mesh.setColorAt(i, _c);
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items, part]);

  return (
    <instancedMesh
      ref={ref}
      args={[part.geometry, part.material, items.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    />
  );
}
