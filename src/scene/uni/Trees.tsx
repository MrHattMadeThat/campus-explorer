import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { InstancedGlb, type GlbInstance } from './InstancedGlb';
import { QUAD_TREES, TREES, type TreeSpot } from './layout';
import { mulberry32 } from './rng';
import { compose, useInstanceMatrices } from './instancing';

const LEAF = ['Leaf'];
const PINE_LEAF = ['PineDark', 'PineMid', 'PineLight'];

const OAK_GREENS = ['#5a9a3c', '#4f8f36', '#6aa544', '#7aa83f'];
const PINE_GREENS = ['#3e7a4f', '#356e45', '#46845a'];

function toInstances(list: TreeSpot[], kind: TreeSpot['kind'], seed: number): GlbInstance[] {
  const rnd = mulberry32(seed);
  return list
    .filter((t) => t.kind === kind)
    .map((t) => ({
      position: [t.x, t.y ?? 0, t.z] as [number, number, number],
      rotationY: t.rot,
      scale: t.scale,
      tint:
        kind === 'maple'
          ? t.color
          : kind === 'pine'
            ? PINE_GREENS[Math.floor(rnd() * PINE_GREENS.length)]
            : kind === 'apple'
              ? '#6aa544'
              : OAK_GREENS[Math.floor(rnd() * OAK_GREENS.length)],
    }));
}

function TreeSet({ list, castShadow, seed }: { list: TreeSpot[]; castShadow: boolean; seed: number }) {
  const sets = useMemo(
    () => ({
      // oaks + maples + apples share the oak model, tinted per tree
      broad: [
        ...toInstances(list, 'oak', seed),
        ...toInstances(list, 'maple', seed + 1),
        ...toInstances(list, 'apple', seed + 2),
      ],
      pine: toInstances(list, 'pine', seed + 3),
    }),
    [list, seed]
  );
  return (
    <>
      {sets.broad.length > 0 && (
        <InstancedGlb model="tree-oak" items={sets.broad} tintMaterials={LEAF} castShadow={castShadow} />
      )}
      {sets.pine.length > 0 && (
        <InstancedGlb model="tree-pine" items={sets.pine} tintMaterials={PINE_LEAF} castShadow={castShadow} />
      )}
    </>
  );
}

function Apples({ list }: { list: TreeSpot[] }) {
  const items = useMemo(() => {
    const rnd = mulberry32(5150);
    const out: THREE.Matrix4[] = [];
    for (const t of list) {
      if (t.kind !== 'apple') continue;
      for (let i = 0; i < 10; i++) {
        const a = rnd() * Math.PI * 2;
        const el = -0.2 + rnd() * 0.9;
        const r = 1.55 * t.scale;
        out.push(
          compose(
            t.x + Math.cos(a) * Math.cos(el) * r,
            3.3 * t.scale + Math.sin(el) * r * 0.75,
            t.z + Math.sin(a) * Math.cos(el) * r,
            0,
            0,
            0,
            0.13
          )
        );
      }
      // a couple of windfalls on the grass
      for (let i = 0; i < 2; i++) {
        out.push(compose(t.x + (rnd() - 0.5) * 3, 0.1, t.z + (rnd() - 0.5) * 3, 0, 0, 0, 0.12));
      }
    }
    return out;
  }, [list]);
  const ref = useRef<THREE.InstancedMesh>(null);
  useInstanceMatrices(ref, items);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]}>
      <sphereGeometry args={[1, 7, 5]} />
      <meshStandardMaterial color="#c92a2a" roughness={0.5} />
    </instancedMesh>
  );
}

export function Trees() {
  const near = useMemo(() => [...QUAD_TREES, ...TREES.near], []);
  return (
    <group>
      <TreeSet list={near} castShadow seed={11} />
      <TreeSet list={TREES.far} castShadow={false} seed={23} />
      <Apples list={near} />
    </group>
  );
}
