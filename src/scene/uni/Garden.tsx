import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { InstancedGlb, type GlbInstance } from './InstancedGlb';
import {
  FLOWER_BEDS,
  HEDGES,
  HEDGE_W,
  MAPLE_COLORS,
  POND,
  TREES,
  UNI_BOUNDS,
  WALL,
  isClear,
  outsideDistance,
  sampleStream,
  terrainHeight,
} from './layout';
import { mulberry32 } from './rng';
import { compose, useInstanceMatrices } from './instancing';

const FLOWER_COLORS = ['#e8590c', '#f59f00', '#d6336c', '#f8f0fc', '#9775fa', '#fcc419', '#ff8787'];

function FlowerBeds() {
  const data = useMemo(() => {
    const rnd = mulberry32(99);
    const borders: THREE.Matrix4[] = [];
    const soil: THREE.Matrix4[] = [];
    const blooms: THREE.Matrix4[] = [];
    const bloomColors: THREE.Color[] = [];
    const leaves: THREE.Matrix4[] = [];
    for (const b of FLOWER_BEDS) {
      borders.push(compose(b.x, 0.18, b.z, 0, 0, 0, b.w, 0.36, b.d));
      soil.push(compose(b.x, 0.37, b.z, 0, 0, 0, b.w - 0.24, 0.04, b.d - 0.24));
      const n = Math.round(b.w * b.d * 5);
      const palette = [FLOWER_COLORS[Math.floor(rnd() * FLOWER_COLORS.length)], FLOWER_COLORS[Math.floor(rnd() * FLOWER_COLORS.length)]];
      for (let i = 0; i < n; i++) {
        const x = b.x + (rnd() - 0.5) * (b.w - 0.45);
        const z = b.z + (rnd() - 0.5) * (b.d - 0.45);
        const s = 0.09 + rnd() * 0.07;
        leaves.push(compose(x, 0.45, z, 0, rnd() * 6, 0, s * 1.8, s * 1.2, s * 1.8));
        blooms.push(compose(x + (rnd() - 0.5) * 0.08, 0.55 + rnd() * 0.12, z + (rnd() - 0.5) * 0.08, rnd(), rnd(), 0, s));
        bloomColors.push(new THREE.Color(palette[i % 2]));
      }
    }
    return { borders, soil, blooms, bloomColors, leaves };
  }, []);

  const borderRef = useRef<THREE.InstancedMesh>(null);
  const soilRef = useRef<THREE.InstancedMesh>(null);
  const bloomRef = useRef<THREE.InstancedMesh>(null);
  const leafRef = useRef<THREE.InstancedMesh>(null);
  useInstanceMatrices(borderRef, data.borders);
  useInstanceMatrices(soilRef, data.soil);
  useInstanceMatrices(bloomRef, data.blooms, data.bloomColors);
  useInstanceMatrices(leafRef, data.leaves);

  return (
    <group>
      <instancedMesh ref={borderRef} args={[undefined, undefined, data.borders.length]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#cfc3a9" roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={soilRef} args={[undefined, undefined, data.soil.length]} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#4a3324" roughness={1} />
      </instancedMesh>
      <instancedMesh ref={leafRef} args={[undefined, undefined, data.leaves.length]} receiveShadow>
        <sphereGeometry args={[1, 9, 7]} />
        <meshStandardMaterial color="#3f7d34" roughness={0.86} />
      </instancedMesh>
      <instancedMesh ref={bloomRef} args={[undefined, undefined, data.blooms.length]}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color="#ffffff" roughness={0.62} />
      </instancedMesh>
    </group>
  );
}

const BUSH_TINT = ['BushLeaf'];

/** Hedges and loose shrubs using our smooth multi-lobe organic GLB bush (replaces flat polyhedra). */
function Shrubs() {
  const { items, curbs } = useMemo(() => {
    const rnd = mulberry32(512);
    const items: GlbInstance[] = [];
    const curbs: THREE.Matrix4[] = [];
    const greens = ['#3b7532', '#47863a', '#31632b', '#528f40', '#407d36'];
    const autumn = ['#b85428', '#c86b28', '#9e4322'];

    // Sculpted overlapping hedge rows + low stone edging
    for (const [x0, z0, x1, z1] of HEDGES) {
      const len = Math.hypot(x1 - x0, z1 - z0);
      curbs.push(
        compose(
          (x0 + x1) / 2,
          0.09,
          (z0 + z1) / 2,
          0,
          Math.atan2(-(z1 - z0), x1 - x0),
          0,
          len + 0.5,
          0.18,
          HEDGE_W + 0.25
        )
      );
      const n = Math.max(2, Math.round(len / 0.72));
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        items.push({
          position: [x0 + (x1 - x0) * t, 0, z0 + (z1 - z0) * t],
          rotationY: rnd() * Math.PI * 2,
          scale: 0.85 + rnd() * 0.2,
          tint: greens[Math.floor(rnd() * greens.length)],
        });
      }
    }

    // Loose ornamental shrub clusters dotted around the grounds
    let placed = 0;
    for (let i = 0; i < 1200 && placed < 75; i++) {
      const x = UNI_BOUNDS.minX + 1.5 + rnd() * (UNI_BOUNDS.maxX - UNI_BOUNDS.minX - 3);
      const z = UNI_BOUNDS.minZ + 1.5 + rnd() * (WALL.maxZ - 2 - (UNI_BOUNDS.minZ + 1.5));
      if (!isClear(x, z, 0.8)) continue;
      const cluster = 1 + Math.floor(rnd() * 3);
      for (let k = 0; k < cluster; k++) {
        items.push({
          position: [x + (rnd() - 0.5) * 1.15, 0, z + (rnd() - 0.5) * 1.15],
          rotationY: rnd() * Math.PI * 2,
          scale: 0.65 + rnd() * 0.55,
          tint:
            rnd() < 0.16
              ? autumn[Math.floor(rnd() * autumn.length)]
              : greens[Math.floor(rnd() * greens.length)],
        });
      }
      placed++;
    }

    // Soften the inside of the stone boundary wall with shrubs
    for (let i = 0; i < 95; i++) {
      const side = Math.floor(rnd() * 4);
      const t = rnd();
      let x = 0;
      let z = 0;
      if (side === 0) { x = WALL.minX + 1.1; z = WALL.minZ + t * (WALL.maxZ - WALL.minZ); }
      if (side === 1) { x = WALL.maxX - 1.1; z = WALL.minZ + t * (WALL.maxZ - WALL.minZ); }
      if (side === 2) { z = WALL.minZ + 1.1; x = WALL.minX + t * (WALL.maxX - WALL.minX); }
      if (side === 3) { z = WALL.maxZ - 1.1; x = WALL.minX + t * (WALL.maxX - WALL.minX); }
      if (!isClear(x, z, 0.3) || Math.abs(x) < 8) continue;
      items.push({
        position: [x, 0, z],
        rotationY: rnd() * Math.PI * 2,
        scale: 0.78 + rnd() * 0.5,
        tint: greens[Math.floor(rnd() * greens.length)],
      });
    }
    return { items, curbs };
  }, []);

  const curbRef = useRef<THREE.InstancedMesh>(null);
  useInstanceMatrices(curbRef, curbs);

  return (
    <group>
      <instancedMesh ref={curbRef} args={[undefined, undefined, curbs.length]} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#cfc3a9" roughness={0.92} />
      </instancedMesh>
      <InstancedGlb
        model="shrub-bush"
        items={items}
        tintMaterials={BUSH_TINT}
        castShadow
        receiveShadow
      />
    </group>
  );
}

/** Soft instanced grass tufts around pond banks, trees, and lawn edges. */
function GrassTufts() {
  const data = useMemo(() => {
    const rnd = mulberry32(8080);
    const m: THREE.Matrix4[] = [];
    const c: THREE.Color[] = [];
    const greens = ['#4c8a36', '#5c9c3d', '#3e782f', '#6ca644'];
    const addTuft = (x: number, z: number, scale = 1) => {
      const rot = rnd() * Math.PI * 2;
      const s = (0.16 + rnd() * 0.14) * scale;
      m.push(compose(x, s * 0.45, z, 0, rot, 0, s, s * 1.4, s));
      c.push(new THREE.Color(greens[Math.floor(rnd() * greens.length)]));
    };
    // Around pond rim
    for (let i = 0; i < 65; i++) {
      const a = rnd() * Math.PI * 2;
      const r = 1.03 + rnd() * 0.16;
      addTuft(POND.cx + Math.cos(a) * POND.rx * r, POND.cz + Math.sin(a) * POND.rz * r, 1.3);
    }
    // Around near tree bases
    for (const t of TREES.near) {
      for (let k = 0; k < 3; k++) {
        const a = rnd() * Math.PI * 2;
        const r = 0.55 + rnd() * 0.9;
        addTuft(t.x + Math.cos(a) * r, t.z + Math.sin(a) * r, 1.0);
      }
    }
    return { m, c };
  }, []);

  const ref = useRef<THREE.InstancedMesh>(null);
  useInstanceMatrices(ref, data.m, data.c);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, data.m.length]} receiveShadow>
      <coneGeometry args={[0.85, 1.4, 5]} />
      <meshStandardMaterial color="#ffffff" roughness={0.92} />
    </instancedMesh>
  );
}

function Rocks() {
  const data = useMemo(() => {
    const rnd = mulberry32(2024);
    const m: THREE.Matrix4[] = [];
    const c: THREE.Color[] = [];
    const greys = ['#9c968a', '#8a857b', '#aaa496', '#7d786f'];
    const add = (x: number, y: number, z: number, s: number) => {
      m.push(compose(x, y, z, rnd() * 3, rnd() * 6, rnd() * 3, s * (0.8 + rnd() * 0.6), s * (0.5 + rnd() * 0.4), s * (0.8 + rnd() * 0.5)));
      c.push(new THREE.Color(greys[Math.floor(rnd() * greys.length)]));
    };
    // pond rim
    for (let i = 0; i < 26; i++) {
      const a = rnd() * Math.PI * 2;
      const r = 1.02 + rnd() * 0.12;
      add(POND.cx + Math.cos(a) * POND.rx * r, 0.05, POND.cz + Math.sin(a) * POND.rz * r, 0.25 + rnd() * 0.45);
    }
    // stream banks
    const pts = sampleStream(3);
    for (const [x, z] of pts) {
      if (rnd() < 0.4) continue;
      const side = rnd() < 0.5 ? -1 : 1;
      add(x + side * (1.7 + rnd() * 0.5), 0.05, z + (rnd() - 0.5) * 2, 0.2 + rnd() * 0.35);
    }
    // scattered boulders inside the grounds
    let placed = 0;
    for (let i = 0; i < 800 && placed < 22; i++) {
      const x = UNI_BOUNDS.minX + 2 + rnd() * (UNI_BOUNDS.maxX - UNI_BOUNDS.minX - 4);
      const z = UNI_BOUNDS.minZ + 2 + rnd() * (UNI_BOUNDS.maxZ - UNI_BOUNDS.minZ - 4);
      if (!isClear(x, z, 1)) continue;
      add(x, 0.05, z, 0.4 + rnd() * 0.7);
      placed++;
    }
    // boulders on the hills
    for (let i = 0; i < 600 && m.length < 170; i++) {
      const x = -150 + rnd() * 300;
      const z = -150 + rnd() * 300;
      const d = outsideDistance(x, z);
      if (d < 3 || d > 70) continue;
      add(x, terrainHeight(x, z), z, 0.6 + rnd() * 1.6);
    }
    return { m, c };
  }, []);

  const ref = useRef<THREE.InstancedMesh>(null);
  useInstanceMatrices(ref, data.m, data.c);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, data.m.length]} castShadow receiveShadow>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#ffffff" roughness={0.95} flatShading />
    </instancedMesh>
  );
}

/** Fallen maple leaves on the grass under the autumn trees. */
function LeafLitter() {
  const data = useMemo(() => {
    const rnd = mulberry32(7);
    const m: THREE.Matrix4[] = [];
    const c: THREE.Color[] = [];
    for (const t of TREES.near) {
      if (t.kind !== 'maple') continue;
      for (let i = 0; i < 26; i++) {
        const a = rnd() * Math.PI * 2;
        const r = Math.sqrt(rnd()) * 3.2 * t.scale;
        const x = t.x + Math.cos(a) * r;
        const z = t.z + Math.sin(a) * r;
        if (x < UNI_BOUNDS.minX || x > UNI_BOUNDS.maxX || z < UNI_BOUNDS.minZ || z > UNI_BOUNDS.maxZ) continue;
        m.push(compose(x, 0.034 + rnd() * 0.01, z, -Math.PI / 2, 0, rnd() * 6.28, 0.08 + rnd() * 0.06));
        c.push(new THREE.Color(t.color ?? MAPLE_COLORS[i % MAPLE_COLORS.length]).multiplyScalar(0.85 + rnd() * 0.3));
      }
    }
    return { m, c };
  }, []);
  const ref = useRef<THREE.InstancedMesh>(null);
  useInstanceMatrices(ref, data.m, data.c);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, data.m.length]} receiveShadow>
      <circleGeometry args={[1, 5]} />
      <meshStandardMaterial color="#ffffff" roughness={0.9} side={THREE.DoubleSide} />
    </instancedMesh>
  );
}

/** Pumpkin patch by the greenhouse — it's autumn at Maplewood. */
function Pumpkins() {
  const data = useMemo(() => {
    const rnd = mulberry32(1031);
    const body: THREE.Matrix4[] = [];
    const stems: THREE.Matrix4[] = [];
    for (let i = 0; i < 16; i++) {
      const x = 32 + rnd() * 7;
      const z = -44 + rnd() * 8;
      const s = 0.3 + rnd() * 0.25;
      body.push(compose(x, s * 0.6, z, 0, rnd() * 6, 0, s, s * 0.7, s));
      stems.push(compose(x, s * 1.1, z, 0, 0, (rnd() - 0.5) * 0.5, 1));
    }
    return { body, stems };
  }, []);
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const stemRef = useRef<THREE.InstancedMesh>(null);
  useInstanceMatrices(bodyRef, data.body);
  useInstanceMatrices(stemRef, data.stems);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[35.5, 0.025, -40]} receiveShadow>
        <planeGeometry args={[8.5, 9.5]} />
        <meshStandardMaterial color="#6b4b2e" roughness={1} />
      </mesh>
      <instancedMesh ref={bodyRef} args={[undefined, undefined, data.body.length]} castShadow>
        <sphereGeometry args={[1, 10, 6]} />
        <meshStandardMaterial color="#e8590c" roughness={0.7} flatShading />
      </instancedMesh>
      <instancedMesh ref={stemRef} args={[undefined, undefined, data.stems.length]}>
        <cylinderGeometry args={[0.03, 0.05, 0.18, 5]} />
        <meshStandardMaterial color="#5c6b2e" roughness={0.8} />
      </instancedMesh>
    </group>
  );
}

export function Garden() {
  return (
    <group>
      <FlowerBeds />
      <Shrubs />
      <GrassTufts />
      <Rocks />
      <LeafLitter />
      <Pumpkins />
    </group>
  );
}
