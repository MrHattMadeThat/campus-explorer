import { useEffect, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LOCATIONS } from '../../data/campuses';
import { useGameStore } from '../../store/gameStore';
import { WorldSign } from '../../ui/WorldSign';
import type { ObstacleBox } from '../PlayerController';
import { useRepeatingTexture } from '../useTextures';
import { Instanced, type InstanceSpec } from './Instanced';
import { InstancedGlb, type PropPlacement } from './InstancedGlb';
import { NearHtml } from './NearHtml';
import { gableRoofGeometry } from './shapes';
import {
  DUNE_PATH,
  DUNES,
  heightAt,
  isClear,
  makeRng,
  sampleGround,
  shoreZ,
  valueNoise,
  WALK_BOUNDS,
  type Rect,
} from './world';

// ================================================================= layout data

/** Footpaths (flat, path texture) weaving through lush green coastal lawns. */
const PATHS: Rect[] = [
  // Grand Waterfront Arrival Avenue: Promenade → Archway → Central Coastal Commons → Student Success Hall
  { minX: -3.2, maxX: 3.2, minZ: -26.5, maxZ: 29.0 },
  // East-West Campus Spine: Health Sciences ↔ Central Coastal Commons ↔ Applied Tech Center
  { minX: -28.0, maxX: 28.0, minZ: -8.6, maxZ: -3.4 },
  // Student Success Hall front terrace apron
  { minX: -12.5, maxX: 12.5, minZ: -26.8, maxZ: -21.5 },
  // Spur to Harbour Café east entrance
  { minX: -8.6, maxX: -3.0, minZ: 19.8, maxZ: 23.2 },
  // Promenade → Parking Lot & Applied Tech south walkway
  { minX: 14, maxX: 33, minZ: 13.5, maxZ: 16.5 },
  { minX: 22.5, maxX: 25.5, minZ: -4.0, maxZ: 16.5 },
  // West walkway: Health Sciences → Picnic area → Dune boardwalk
  { minX: -26.5, maxX: -23.5, minZ: -4.0, maxZ: 12.5 },
  { minX: -37, maxX: -23.5, minZ: 9.5, maxZ: 12.2 },
  // Picnic area → dune boardwalk
  { minX: DUNE_PATH.minX, maxX: DUNE_PATH.maxX, minZ: 10.4, maxZ: DUNES.minZ - 1 },
  // Outer north scenic trail
  { minX: -43, maxX: 43, minZ: -43, maxZ: -40.5 },
];

const LOT: Rect = { minX: 32, maxX: 47, minZ: 7, maxZ: 20 };
const STALL_W = 2.7;
const LOT_ROWS = [
  { z0: 6.4, z1: 11.2, facing: 0 },
  { z0: 14.8, z1: 19.6, facing: Math.PI },
];

const CARS = [
  { row: 0, stall: 0, color: '#dc2626' },
  { row: 0, stall: 2, color: '#f8fafc' },
  { row: 0, stall: 3, color: '#1d4ed8' },
  { row: 1, stall: 1, color: '#facc15' },
  { row: 1, stall: 3, color: '#475569' },
  { row: 1, stall: 4, color: '#0f766e' },
];

function carTransform(c: (typeof CARS)[number]) {
  const row = LOT_ROWS[c.row];
  const x = LOT.minX + 1 + STALL_W * (c.stall + 0.5);
  const z = (row.z0 + row.z1) / 2;
  return { x, z, rotY: row.facing };
}

const CAFE = { x: -12.5, z: 21.5, w: 8.2, d: 5.6, h: 3.8 };
const CAFE_TABLES: [number, number][] = [
  [-14.4, 26.2],
  [-11.2, 26.5],
  [-8.0, 26.0],
];
const BOATHOUSE = { x: 27.5, z: 24.75, w: 8.6, d: 6.8, h: 4.2 };
const PICNIC_TABLES: { x: number; z: number; r: number }[] = [
  { x: -34, z: 5.2, r: 0.2 },
  { x: -31.4, z: 13.6, r: -0.35 },
  { x: -35.4, z: 17.4, r: 0.6 },
  { x: -21, z: 15, r: -0.1 },
];

// ---------------------------------------------------------------- tree scatter (seeded)

function scatterTrees() {
  const rng = makeRng(20261210);
  const inside: { model: 'tree-oak' | 'tree-pine'; p: PropPlacement }[] = [];
  const taken: [number, number][] = [];
  const farEnough = (x: number, z: number, d: number) =>
    taken.every(([tx, tz]) => (tx - x) ** 2 + (tz - z) ** 2 > d * d);

  // Hand-placed shade oaks in the picnic area
  for (const [x, z] of [
    [-32.6, 9.6],
    [-36.5, 12.2],
    [-22.5, 19.5],
  ] as const) {
    taken.push([x, z]);
    inside.push({ model: 'tree-oak', p: { position: [x, 0, z], rotationY: rng() * 6.28, scale: 1.15 } });
  }

  // Scattered trees across the lawns inside the walk area
  let tries = 0;
  while (inside.length < 46 && tries < 3000) {
    tries++;
    const x = WALK_BOUNDS.minX + 1.5 + rng() * (WALK_BOUNDS.maxX - WALK_BOUNDS.minX - 3);
    const z = WALK_BOUNDS.minZ + 1.5 + rng() * (24 - WALK_BOUNDS.minZ);
    if (!isClear(x, z, 2.2)) continue;
    if (sampleGround(x, z).ground !== 'grass') continue;
    if (!farEnough(x, z, 5.2)) continue;
    // Keep the spawn → sea sight line open
    if (Math.abs(x) < 6 && z > 14) continue;
    taken.push([x, z]);
    const edge = Math.max(Math.abs(x) / 40, -z / 34);
    const pine = rng() < 0.25 + edge * 0.6;
    inside.push({
      model: pine ? 'tree-pine' : 'tree-oak',
      p: { position: [x, 0, z], rotationY: rng() * 6.28, scale: 0.9 + rng() * 0.45 },
    });
  }

  // Spruce forest on the hills and headlands beyond the walk area
  const nearForest: PropPlacement[] = [];
  const farForest: PropPlacement[] = [];
  const hillOaks: PropPlacement[] = [];
  for (let gx = -124; gx <= 124; gx += 5.2) {
    for (let gz = -104; gz <= 128; gz += 5.2) {
      const x = gx + (rng() - 0.5) * 4;
      const z = gz + (rng() - 0.5) * 4;
      const out = Math.max(WALK_BOUNDS.minX - x, x - WALK_BOUNDS.maxX, WALK_BOUNDS.minZ - z, 0);
      if (out < 2.5) continue;
      if (shoreZ(x) - z < 3.5) continue; // too close to (or in) the sea
      const g = sampleGround(x, z);
      if (g.ground === 'sand' || g.ground === 'rock' || g.h < 0.1) continue;
      // Clearings + thinning with distance
      const clearing = valueNoise(x * 0.06 + 40, z * 0.06 - 12);
      if (clearing < 0.3) continue;
      if (out > 45 && rng() < 0.45) continue;
      // Keep the lighthouse knoll open
      if ((x - 70) ** 2 + (z - 84) ** 2 < 120) continue;
      const placement: PropPlacement = {
        position: [x, g.h - 0.1, z],
        rotationY: rng() * 6.28,
        scale: 1.0 + rng() * 0.8 + Math.min(out, 40) * 0.012,
      };
      if (out < 9 && rng() < 0.3) hillOaks.push(placement);
      else if (out < 22) nearForest.push(placement);
      else farForest.push(placement);
    }
  }
  return { inside, nearForest, farForest, hillOaks };
}

const TREES = scatterTrees();

/** Collision for everything solid in this file. */
export const SCENERY_OBSTACLES: ObstacleBox[] = (() => {
  const out: ObstacleBox[] = [];
  const box = (x: number, z: number, hw: number, hd: number) =>
    out.push({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd });
  for (const t of TREES.inside) box(t.p.position[0], t.p.position[2], 0.45, 0.45);
  for (const c of CARS) {
    const { x, z } = carTransform(c);
    box(x, z, 1.0, 2.2);
  }
  box(CAFE.x, CAFE.z, CAFE.w / 2, CAFE.d / 2);
  for (const [x, z] of CAFE_TABLES) box(x, z, 0.75, 0.75);
  box(BOATHOUSE.x, BOATHOUSE.z, BOATHOUSE.w / 2, BOATHOUSE.d / 2);
  box(BOATHOUSE.x + BOATHOUSE.w / 2 + 1.2, BOATHOUSE.z - 0.5, 0.9, 2.2); // kayak rack
  for (const t of PICNIC_TABLES) box(t.x, t.z, 1.15, 1.15);
  return out;
})();

// ================================================================= shared geometry / materials

const unitBox = new THREE.BoxGeometry(1, 1, 1);
const unitCyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 10);
const blobGeo = new THREE.IcosahedronGeometry(1, 0);
const flowerGeo = new THREE.IcosahedronGeometry(0.11, 0);
const umbrellaGeo = new THREE.ConeGeometry(1.25, 0.55, 8, 1, true);
const kayakGeo = new THREE.SphereGeometry(1, 10, 6);
const boathouseRoof = gableRoofGeometry(BOATHOUSE.d + 0.9, BOATHOUSE.w + 0.9, 2.2);

const M = {
  wood: new THREE.MeshStandardMaterial({ color: '#8a6744', roughness: 0.9 }),
  woodLight: new THREE.MeshStandardMaterial({ color: '#b98d5f', roughness: 0.85 }),
  white: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }),
  asphalt: new THREE.MeshStandardMaterial({ color: '#5b6472', roughness: 0.95 }),
  paint: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.7 }),
  carBody: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35, metalness: 0.25 }),
  carGlass: new THREE.MeshStandardMaterial({ color: '#5b7a99', roughness: 0.2, metalness: 0.3 }),
  tire: new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.9 }),
  bush: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, flatShading: true }),
  flower: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 }),
  umbrella: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7, side: THREE.DoubleSide }),
  kayak: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45 }),
  cafeWall: new THREE.MeshStandardMaterial({ color: '#fdf6e3', roughness: 0.8 }),
  cafeTrim: new THREE.MeshStandardMaterial({ color: '#0e7490', roughness: 0.5 }),
  window: new THREE.MeshStandardMaterial({
    color: '#bae6fd',
    emissive: '#7dd3fc',
    emissiveIntensity: 0.25,
    roughness: 0.15,
    metalness: 0.2,
  }),
  boathouseWall: new THREE.MeshStandardMaterial({ color: '#a8432f', roughness: 0.85 }),
  roofGrey: new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.75 }),
  dark: new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.8 }),
};

// ================================================================= footpaths

function Paths() {
  const tex = useRepeatingTexture('./textures/path.jpg', [1, 1]);
  const geometry = useMemo(() => {
    const pos: number[] = [];
    const uv: number[] = [];
    const nrm: number[] = [];
    const idx: number[] = [];
    PATHS.forEach((r, i) => {
      const y = 0.03 + i * 0.002;
      const base = pos.length / 3;
      const corners: [number, number][] = [
        [r.minX, r.minZ],
        [r.minX, r.maxZ],
        [r.maxX, r.maxZ],
        [r.maxX, r.minZ],
      ];
      for (const [x, z] of corners) {
        pos.push(x, y, z);
        uv.push(x / 5, z / 5);
        nrm.push(0, 1, 0);
      }
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeBoundingSphere();
    return g;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial map={tex} color="#f1ece2" roughness={0.9} />
    </mesh>
  );
}

// ================================================================= parking lot

function ParkingLot() {
  const stripes = useMemo<InstanceSpec[]>(() => {
    const out: InstanceSpec[] = [];
    for (const row of LOT_ROWS) {
      for (let k = 0; k <= 5; k++) {
        const x = LOT.minX + 1 + STALL_W * k;
        out.push({ p: [x, 0.045, (row.z0 + row.z1) / 2], s: [0.12, 0.01, row.z1 - row.z0] });
      }
    }
    return out;
  }, []);

  const cars = useMemo(() => {
    const bodies: InstanceSpec[] = [];
    const cabins: InstanceSpec[] = [];
    const wheels: InstanceSpec[] = [];
    for (const c of CARS) {
      const { x, z, rotY } = carTransform(c);
      const dir = rotY === 0 ? 1 : -1;
      bodies.push({ p: [x, 0.6, z], r: [0, rotY, 0], s: [1.8, 0.55, 4.1], c: c.color });
      cabins.push({ p: [x, 1.12, z + 0.25 * dir], r: [0, rotY, 0], s: [1.5, 0.5, 2.0] });
      for (const wx of [-0.88, 0.88]) {
        for (const wz of [-1.3, 1.3]) {
          wheels.push({ p: [x + wx, 0.36, z + wz], r: [0, 0, Math.PI / 2], s: [0.7, 0.26, 0.7] });
        }
      }
    }
    return { bodies, cabins, wheels };
  }, []);

  const hedge = useMemo<InstanceSpec[]>(() => {
    const rng = makeRng(31);
    const out: InstanceSpec[] = [];
    for (let z = LOT.minZ + 0.6; z < LOT.maxZ; z += 1.4) {
      if (z > 15 && z < 18.2) continue; // gap for the footpath
      const s = 0.5 + rng() * 0.15;
      out.push({ p: [LOT.minX - 0.6, s * 0.45, z], s: [s, s * 0.8, s], r: [0, rng() * 6, 0], c: new THREE.Color().setHSL(0.3, 0.42, 0.3 + rng() * 0.08) });
    }
    return out;
  }, []);

  const lamps = useMemo<PropPlacement[]>(
    () => [
      { position: [LOT.minX + 0.4, 0, 13] },
      { position: [LOT.maxX - 0.6, 0, 13] },
    ],
    []
  );

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(LOT.minX + LOT.maxX) / 2, 0.035, (LOT.minZ + LOT.maxZ) / 2]} receiveShadow>
        <planeGeometry args={[LOT.maxX - LOT.minX, LOT.maxZ - LOT.minZ]} />
        <primitive object={M.asphalt} attach="material" />
      </mesh>
      <Instanced geometry={unitBox} material={M.paint} items={stripes} castShadow={false} />
      <Instanced geometry={unitBox} material={M.carBody} items={cars.bodies} />
      <Instanced geometry={unitBox} material={M.carGlass} items={cars.cabins} />
      <Instanced geometry={unitCyl} material={M.tire} items={cars.wheels} />
      <Instanced geometry={blobGeo} material={M.bush} items={hedge} />
      <InstancedGlb model="lamp-post" placements={lamps} />
    </group>
  );
}

// ================================================================= café

function Cafe() {
  const { x, z, w, d, h } = CAFE;
  const travelTo = useGameStore((s) => s.travelTo);
  const completedTaskIds = useGameStore((s) => s.completedTaskIds);
  const [hovered, setHovered] = useState(false);

  const loc = LOCATIONS['cc-culinary'];
  const doneCount = loc ? loc.tasks.filter((t) => completedTaskIds.includes(t.id)).length : 0;
  const totalCount = loc ? loc.tasks.length : 0;

  useEffect(() => {
    if (hovered) document.body.style.cursor = 'pointer';
    return () => {
      if (hovered) document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  const awning = useMemo<InstanceSpec[]>(() => {
    const out: InstanceSpec[] = [];
    const n = 10;
    for (let i = 0; i < n; i++) {
      out.push({
        p: [x - w / 2 + (w / n) * (i + 0.5), h - 0.55, z + d / 2 + 0.7],
        r: [0.45, 0, 0],
        s: [w / n, 0.06, 1.6],
        c: i % 2 === 0 ? '#0e7490' : '#f8fafc',
      });
    }
    return out;
  }, [x, z, w, d, h]);

  const patio = useMemo(() => {
    const poles: InstanceSpec[] = [];
    const tops: InstanceSpec[] = [];
    const canopies: InstanceSpec[] = [];
    const chairs: InstanceSpec[] = [];
    const colors = ['#f97316', '#0ea5e9', '#facc15'];
    CAFE_TABLES.forEach(([tx, tz], i) => {
      poles.push({ p: [tx, 1.15, tz], s: [0.06, 2.3, 0.06] });
      tops.push({ p: [tx, 0.74, tz], s: [1.0, 0.05, 1.0] });
      canopies.push({ p: [tx, 2.25, tz], c: colors[i % colors.length] });
      for (const [cx, cz] of [
        [-0.75, 0],
        [0.75, 0],
      ]) {
        chairs.push({ p: [tx + cx, 0.45, tz + cz], s: [0.42, 0.06, 0.42] });
        chairs.push({ p: [tx + cx * 1.25, 0.72, tz + cz], s: [0.06, 0.55, 0.42] });
      }
    });
    return { poles, tops, canopies, chairs };
  }, []);

  return (
    <group>
      {/* Body */}
      <mesh position={[x, h / 2, z]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <primitive object={M.cafeWall} attach="material" />
      </mesh>
      {/* Flat roof with a warm amber-teal parapet */}
      <mesh position={[x, h + 0.16, z]} castShadow>
        <boxGeometry args={[w + 0.45, 0.34, d + 0.45]} />
        <primitive object={M.cafeTrim} attach="material" />
      </mesh>
      {/* Shop windows on the sea side */}
      {[-2.4, 2.4].map((wx) => (
        <mesh key={wx} position={[x + wx, 1.65, z + d / 2 + 0.03]}>
          <boxGeometry args={[2.2, 1.8, 0.08]} />
          <primitive object={M.window} attach="material" />
        </mesh>
      ))}
      <mesh position={[x, 1.25, z + d / 2 + 0.03]}>
        <boxGeometry args={[1.2, 2.4, 0.1]} />
        <primitive object={M.cafeTrim} attach="material" />
      </mesh>
      {/* Clickable Glowing East Entrance Door facing the Grand Arrival Avenue */}
      <group
        position={[x + w / 2 + 0.05, 0, z]}
        rotation={[0, Math.PI / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          travelTo('cc-culinary');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
        }}
      >
        <mesh position={[0, 1.35, 0]}>
          <boxGeometry args={[2.2, 2.7, 0.16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.45} />
        </mesh>
        <mesh position={[0, 1.3, 0.06]}>
          <boxGeometry args={[1.9, 2.5, 0.08]} />
          <meshStandardMaterial
            color={hovered ? '#fef3c7' : '#fed7aa'}
            emissive={hovered ? '#f59e0b' : '#d97706'}
            emissiveIntensity={hovered ? 0.85 : 0.42}
            roughness={0.25}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 1.25]}>
          <ringGeometry args={[0.7, 0.98, 28]} />
          <meshBasicMaterial
            color={hovered ? '#fde047' : '#d97706'}
            transparent
            opacity={hovered ? 0.9 : 0.58}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
      <Instanced geometry={unitBox} material={M.white} items={awning} />
      {/* Raised Culinary Herb & Vegetable Planter Boxes beside the Kitchen */}
      {[-2.4, 0.2].map((ox, i) => (
        <group key={i} position={[x + ox, 0, z - d / 2 - 1.15]}>
          <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.1, 0.64, 0.95]} />
            <meshStandardMaterial color="#8c5a32" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.65, 0]}>
            <boxGeometry args={[1.9, 0.06, 0.78]} />
            <meshStandardMaterial color="#3f2b1d" roughness={0.95} />
          </mesh>
          {[-0.6, 0, 0.6].map((gx, gi) => (
            <mesh key={gi} position={[gx, 0.84, 0]} castShadow>
              <dodecahedronGeometry args={[0.24, 0]} />
              <meshStandardMaterial color={gi % 2 === 0 ? '#15803d' : '#22c55e'} roughness={0.8} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Chalkboard Menu A-Frame Sign beside the East Entrance */}
      <group position={[x + w / 2 + 1.05, 0, z + 1.85]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 0.52, 0.14]} rotation={[-0.2, 0, 0]} castShadow>
          <boxGeometry args={[0.68, 1.0, 0.05]} />
          <meshStandardMaterial color="#1e293b" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.52, -0.14]} rotation={[0.2, 0, 0]} castShadow>
          <boxGeometry args={[0.68, 1.0, 0.05]} />
          <meshStandardMaterial color="#78350f" roughness={0.8} />
        </mesh>
      </group>
      {/* Patio */}
      <Instanced geometry={unitCyl} material={M.dark} items={patio.poles} />
      <Instanced geometry={unitCyl} material={M.white} items={patio.tops} />
      <Instanced geometry={umbrellaGeo} material={M.umbrella} items={patio.canopies} />
      <Instanced geometry={unitBox} material={M.woodLight} items={patio.chairs} />
      <NearHtml position={[x + w / 2 + 0.3, h + 1.15, z]} maxDistance={44}>
        <WorldSign
          icon="👨‍🍳"
          title="Harbour Café & Culinary"
          subtitle="Student-Run Kitchen & Hospitality"
          tone="cc"
          progress={totalCount > 0 ? { done: doneCount, total: totalCount } : undefined}
          hovered={hovered}
        />
      </NearHtml>
    </group>
  );
}

// ================================================================= boathouse

function Boathouse() {
  const { x, z, w, d, h } = BOATHOUSE;
  const travelTo = useGameStore((s) => s.travelTo);
  const completedTaskIds = useGameStore((s) => s.completedTaskIds);
  const [hovered, setHovered] = useState(false);

  const loc = LOCATIONS['cc-marine'];
  const doneCount = loc ? loc.tasks.filter((t) => completedTaskIds.includes(t.id)).length : 0;
  const totalCount = loc ? loc.tasks.length : 0;

  useEffect(() => {
    if (hovered) document.body.style.cursor = 'pointer';
    return () => {
      if (hovered) document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  const kayaks = useMemo<InstanceSpec[]>(() => {
    const colors = ['#f97316', '#facc15', '#22c55e', '#e11d48'];
    return colors.map((c, i) => ({
      p: [x + w / 2 + 1.2, 0.35 + i * 0.42, z - 0.5],
      s: [0.32, 0.16, 2.0],
      c,
    }));
  }, [x, z, w]);
  return (
    <group>
      <mesh position={[x, h / 2, z]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <primitive object={M.boathouseWall} attach="material" />
      </mesh>
      {/* Roof: ridge runs toward the sea */}
      <group position={[x, h, z]} rotation={[0, Math.PI / 2, 0]}>
        <mesh geometry={boathouseRoof} material={M.roofGrey} castShadow />
      </group>
      {/* Gable end trim + big boat door facing the sea */}
      <mesh position={[x, h / 2 - 0.2, z + d / 2 + 0.04]}>
        <boxGeometry args={[4.2, h - 0.4, 0.08]} />
        <primitive object={M.white} attach="material" />
      </mesh>
      <mesh position={[x, h / 2 - 0.3, z + d / 2 + 0.09]}>
        <boxGeometry args={[3.7, h - 0.8, 0.06]} />
        <primitive object={M.dark} attach="material" />
      </mesh>
      {/* East window */}
      <mesh position={[x + w / 2 + 0.02, 2.1, z]}>
        <boxGeometry args={[0.08, 1.1, 1.8]} />
        <primitive object={M.window} attach="material" />
      </mesh>
      {/* Clickable Glowing West Entrance Door facing the Pier & Promenade */}
      <group
        position={[x - w / 2 - 0.05, 0, z]}
        rotation={[0, -Math.PI / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          travelTo('cc-marine');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
        }}
      >
        <mesh position={[0, 1.35, 0]}>
          <boxGeometry args={[2.2, 2.7, 0.16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.45} />
        </mesh>
        <mesh position={[0, 1.3, 0.06]}>
          <boxGeometry args={[1.9, 2.5, 0.08]} />
          <meshStandardMaterial
            color={hovered ? '#e0f2fe' : '#bae6fd'}
            emissive={hovered ? '#38bdf8' : '#0369a1'}
            emissiveIntensity={hovered ? 0.85 : 0.42}
            roughness={0.25}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 1.25]}>
          <ringGeometry args={[0.7, 0.98, 28]} />
          <meshBasicMaterial
            color={hovered ? '#fde047' : '#0369a1'}
            transparent
            opacity={hovered ? 0.9 : 0.58}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
      {/* Kayak rack */}
      {[-1.4, 0.4].map((oz) => (
        <mesh key={oz} position={[x + w / 2 + 1.2, 0.9, z - 0.5 + oz]} castShadow>
          <boxGeometry args={[0.9, 1.8, 0.1]} />
          <primitive object={M.wood} attach="material" />
        </mesh>
      ))}
      <Instanced geometry={kayakGeo} material={M.kayak} items={kayaks} />
      {/* Working Boat-Repair Cradle & Skiff Hull + Marine Hoist behind the Boathouse */}
      <group position={[x - 1.2, 0, z - d / 2 - 2.2]}>
        {/* Wooden sawhorse cradle */}
        {[-1.2, 1.2].map((cx) => (
          <mesh key={cx} position={[cx, 0.36, 0]} castShadow>
            <boxGeometry args={[0.18, 0.72, 1.3]} />
            <meshStandardMaterial color="#78532a" roughness={0.88} />
          </mesh>
        ))}
        {/* Skiff hull resting on cradle */}
        <mesh position={[0, 0.82, 0]} castShadow>
          <boxGeometry args={[3.8, 0.52, 1.45]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.45} />
        </mesh>
        <mesh position={[0, 1.08, 0]}>
          <boxGeometry args={[3.9, 0.1, 1.52]} />
          <meshStandardMaterial color="#0369a1" roughness={0.5} />
        </mesh>
        {/* Marine buoys & coiled rope */}
        <mesh position={[2.6, 0.25, 0.3]} castShadow>
          <sphereGeometry args={[0.25, 10, 10]} />
          <meshStandardMaterial color="#f97316" roughness={0.5} />
        </mesh>
        <mesh position={[2.9, 0.22, -0.25]} castShadow>
          <sphereGeometry args={[0.22, 10, 10]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.55} />
        </mesh>
        {/* Small steel marine davit hoist */}
        <mesh position={[-2.6, 1.4, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.11, 2.8, 8]} />
          <meshStandardMaterial color="#0284c7" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[-2.0, 2.75, 0]} rotation={[0, 0, -0.25]} castShadow>
          <boxGeometry args={[1.5, 0.14, 0.14]} />
          <meshStandardMaterial color="#0284c7" metalness={0.5} roughness={0.4} />
        </mesh>
      </group>
      <NearHtml position={[x - w / 2 - 0.3, h + 1.4, z]} maxDistance={44}>
        <WorldSign
          icon="⚓"
          title="Harborview Boathouse"
          subtitle="Marine Tech & Coastal Science"
          tone="cc"
          progress={totalCount > 0 ? { done: doneCount, total: totalCount } : undefined}
          hovered={hovered}
        />
      </NearHtml>
    </group>
  );
}

// ================================================================= picnic area

function PicnicArea() {
  const parts = useMemo(() => {
    const tops: InstanceSpec[] = [];
    const seats: InstanceSpec[] = [];
    const legs: InstanceSpec[] = [];
    for (const t of PICNIC_TABLES) {
      const c = Math.cos(t.r);
      const s = Math.sin(t.r);
      const at = (lx: number, lz: number): [number, number] => [t.x + lx * c + lz * s, t.z - lx * s + lz * c];
      const [tx, tz] = at(0, 0);
      tops.push({ p: [tx, 0.76, tz], r: [0, t.r, 0], s: [2.0, 0.07, 0.85] });
      for (const side of [-0.72, 0.72]) {
        const [sx, sz] = at(0, side);
        seats.push({ p: [sx, 0.45, sz], r: [0, t.r, 0], s: [2.0, 0.06, 0.3] });
      }
      for (const lx of [-0.75, 0.75]) {
        const [lxw, lzw] = at(lx, 0);
        legs.push({ p: [lxw, 0.38, lzw], r: [0, t.r, 0], s: [0.09, 0.76, 1.65] });
      }
    }
    return { tops, seats, legs };
  }, []);
  return (
    <group>
      <Instanced geometry={unitBox} material={M.woodLight} items={parts.tops} />
      <Instanced geometry={unitBox} material={M.woodLight} items={parts.seats} />
      <Instanced geometry={unitBox} material={M.wood} items={parts.legs} />
    </group>
  );
}

// ================================================================= edge fence

function EdgeFence() {
  const items = useMemo(() => {
    const posts: InstanceSpec[] = [];
    const rails: InstanceSpec[] = [];
    const run = (x0: number, z0: number, x1: number, z1: number) => {
      const len = Math.hypot(x1 - x0, z1 - z0);
      const n = Math.max(1, Math.round(len / 3));
      const rot = Math.atan2(x1 - x0, z1 - z0);
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        posts.push({ p: [x0 + (x1 - x0) * t, 0.5, z0 + (z1 - z0) * t], s: [0.14, 1.0, 0.14] });
        if (i < n) {
          const mx = x0 + (x1 - x0) * (t + 0.5 / n);
          const mz = z0 + (z1 - z0) * (t + 0.5 / n);
          for (const y of [0.45, 0.85]) {
            rails.push({ p: [mx, y, mz], r: [0, rot, 0], s: [0.07, 0.09, len / n] });
          }
        }
      }
    };
    const e = 0.5;
    run(WALK_BOUNDS.minX - e, WALK_BOUNDS.minZ - e, WALK_BOUNDS.maxX + e, WALK_BOUNDS.minZ - e);
    run(WALK_BOUNDS.minX - e, WALK_BOUNDS.minZ - e, WALK_BOUNDS.minX - e, 21);
    run(WALK_BOUNDS.maxX + e, WALK_BOUNDS.minZ - e, WALK_BOUNDS.maxX + e, 27);
    return { posts, rails };
  }, []);
  return (
    <group>
      <Instanced geometry={unitBox} material={M.wood} items={items.posts} />
      <Instanced geometry={unitBox} material={M.woodLight} items={items.rails} />
    </group>
  );
}

// ================================================================= sea grass, bushes, flowers

const grassTime = { value: 0 };

const tuftGeo = (() => {
  // Five tapered blades fanned around the centre.
  const pos: number[] = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + i * 0.3;
    const lean = 0.18 + (i % 2) * 0.12;
    const h = 0.75 + (i % 3) * 0.18;
    const cx = Math.cos(a);
    const cz = Math.sin(a);
    const px = -cz * 0.06;
    const pz = cx * 0.06;
    pos.push(px, 0, pz, -px, 0, -pz, cx * lean, h, cz * lean);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
})();

const tuftMat = (() => {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, side: THREE.DoubleSide });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = grassTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
          float sw = sin(uTime * 1.5 + ip.x * 0.35 + ip.z * 0.22) * 0.7 + sin(uTime * 2.6 + ip.x * 0.9) * 0.3;
          transformed.x += sw * 0.16 * position.y;
          transformed.z += sw * 0.07 * position.y;
        #endif`
      );
  };
  m.customProgramCacheKey = () => 'cc-tuft-v1';
  return m;
})();

function Vegetation() {
  const data = useMemo(() => {
    const rng = makeRng(555);
    const tufts: InstanceSpec[] = [];
    const bushes: InstanceSpec[] = [];
    const flowers: InstanceSpec[] = [];
    const grassGreen = () =>
      new THREE.Color().setHSL(0.2 + rng() * 0.08, 0.45 + rng() * 0.2, 0.42 + rng() * 0.14);

    // Marram grass on the dunes and along the top of the beach
    for (let i = 0; i < 900; i++) {
      const x = DUNES.minX - 2 + rng() * (DUNES.maxX - DUNES.minX + 4);
      const z = DUNES.minZ - 1 + rng() * (DUNES.maxZ - DUNES.minZ + 3.5);
      if (x > DUNE_PATH.minX - 0.6 && x < DUNE_PATH.maxX + 0.6) continue;
      const g = sampleGround(x, z);
      if (g.ground !== 'sand' && rng() < 0.7) continue;
      if (g.h < -0.15) continue;
      const s = 0.55 + rng() * 0.5;
      tufts.push({ p: [x, g.h - 0.05, z], r: [0, rng() * 6.28, 0], s, c: grassGreen() });
    }
    // Long grass along the shoreline path edges and the headlands
    for (let i = 0; i < 260; i++) {
      const x = -80 + rng() * 160;
      const z = shoreZ(x) - 2 - rng() * 14;
      const out = Math.max(WALK_BOUNDS.minX - x, x - WALK_BOUNDS.maxX, 0);
      if (out < 1) continue;
      const g = sampleGround(x, z);
      if (g.h < 0) continue;
      tufts.push({ p: [x, g.h - 0.05, z], r: [0, rng() * 6.28, 0], s: 0.6 + rng() * 0.5, c: grassGreen() });
    }

    // Bushes at building corners, along the forest edge and the fence
    const bush = (x: number, z: number, size: number) => {
      const s = size * (0.75 + rng() * 0.5);
      bushes.push({
        p: [x, heightAt(x, z) + s * 0.35, z],
        r: [rng(), rng() * 6.28, rng()],
        s: [s, s * 0.75, s],
        c: new THREE.Color().setHSL(0.27 + rng() * 0.08, 0.4 + rng() * 0.15, 0.26 + rng() * 0.1),
      });
    };
    for (let i = 0; i < 140; i++) {
      const side = rng();
      let x: number;
      let z: number;
      if (side < 0.4) {
        x = -40 + rng() * 80;
        z = WALK_BOUNDS.minZ - 1.4 - rng() * 3;
      } else if (side < 0.7) {
        x = WALK_BOUNDS.minX - 1.4 - rng() * 3;
        z = -34 + rng() * 55;
      } else {
        x = WALK_BOUNDS.maxX + 1.4 + rng() * 3;
        z = -34 + rng() * 60;
      }
      bush(x, z, 0.6);
    }
    // Foundation planting around the café and boathouse
    for (const [bx, bz] of [
      [CAFE.x - CAFE.w / 2 - 0.6, CAFE.z - 1.5],
      [CAFE.x - CAFE.w / 2 - 0.6, CAFE.z + 1],
      [CAFE.x + 1, CAFE.z - CAFE.d / 2 - 0.6],
      [CAFE.x - 2, CAFE.z - CAFE.d / 2 - 0.6],
      [BOATHOUSE.x - BOATHOUSE.w / 2 - 0.6, BOATHOUSE.z - 1],
      [BOATHOUSE.x - BOATHOUSE.w / 2 - 0.6, BOATHOUSE.z + 1.6],
    ] as const) {
      bush(bx, bz, 0.5);
    }

    // Wildflower drifts on the lawns
    const palette = ['#fef08a', '#ffffff', '#f9a8d4', '#c4b5fd', '#fb923c'];
    for (let patch = 0; patch < 26; patch++) {
      const cx = -38 + rng() * 76;
      const cz = -32 + rng() * 56;
      if (!isClear(cx, cz, 1.5)) continue;
      if (sampleGround(cx, cz).ground !== 'grass') continue;
      const col = palette[Math.floor(rng() * palette.length)];
      for (let i = 0; i < 14; i++) {
        const x = cx + (rng() - 0.5) * 4;
        const z = cz + (rng() - 0.5) * 3;
        if (!isClear(x, z)) continue;
        flowers.push({ p: [x, 0.16 + rng() * 0.1, z], s: 0.8 + rng() * 0.6, c: col });
      }
    }
    return { tufts, bushes, flowers };
  }, []);

  useFrame(({ clock }) => {
    grassTime.value = clock.elapsedTime;
  });

  return (
    <group>
      <Instanced geometry={tuftGeo} material={tuftMat} items={data.tufts} castShadow={false} />
      <Instanced geometry={blobGeo} material={M.bush} items={data.bushes} />
      <Instanced geometry={flowerGeo} material={M.flower} items={data.flowers} castShadow={false} receiveShadow={false} />
    </group>
  );
}

// ================================================================= trees

function Trees() {
  const insideOaks = useMemo(() => TREES.inside.filter((t) => t.model === 'tree-oak').map((t) => t.p), []);
  const insidePines = useMemo(() => TREES.inside.filter((t) => t.model === 'tree-pine').map((t) => t.p), []);
  return (
    <group>
      <InstancedGlb model="tree-oak" placements={insideOaks} />
      <InstancedGlb model="tree-pine" placements={insidePines} />
      <InstancedGlb model="tree-oak" placements={TREES.hillOaks} />
      <InstancedGlb model="tree-pine" placements={TREES.nearForest} />
      {/* Far forest: no shadow casting (the shadow camera only covers the player's surroundings). */}
      <InstancedGlb model="tree-pine" placements={TREES.farForest} castShadow={false} />
    </group>
  );
}

// ================================================================= root

export function Scenery() {
  return (
    <group>
      <Paths />
      <ParkingLot />
      <Cafe />
      <Boathouse />
      <PicnicArea />
      <EdgeFence />
      <Vegetation />
      <Trees />
    </group>
  );
}
