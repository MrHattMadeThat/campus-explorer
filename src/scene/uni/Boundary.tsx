import { useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { WorldSign } from '../../ui/WorldSign';
import { GATE_HALF, GATE_X, WALL } from './layout';
import { mulberry32 } from './rng';
import { compose, useInstanceMatrices } from './instancing';

const WALL_H = 1.0;
const WALL_T = 0.6;
const PILLAR = 0.85;
const PILLAR_H = 1.9;
const FENCE_TOP = 2.15;
const BAR_STEP = 0.5;
const IRON = '#23272d';

interface Seg {
  ax: number;
  az: number;
  bx: number;
  bz: number;
}

function buildSegments(): Seg[] {
  const { minX, maxX, minZ, maxZ } = WALL;
  const gl = GATE_X - GATE_HALF - 0.75;
  const gr = GATE_X + GATE_HALF + 0.75;
  const sides: Seg[] = [
    { ax: minX, az: minZ, bx: maxX, bz: minZ }, // north
    { ax: maxX, az: minZ, bx: maxX, bz: maxZ }, // east
    { ax: minX, az: minZ, bx: minX, bz: maxZ }, // west
    { ax: minX, az: maxZ, bx: gl, bz: maxZ }, // south-west of gate
    { ax: gr, az: maxZ, bx: maxX, bz: maxZ }, // south-east of gate
  ];
  // split into ~8 m bays between pillars
  const out: Seg[] = [];
  for (const s of sides) {
    const len = Math.hypot(s.bx - s.ax, s.bz - s.az);
    const n = Math.max(1, Math.round(len / 8));
    for (let i = 0; i < n; i++) {
      out.push({
        ax: s.ax + ((s.bx - s.ax) * i) / n,
        az: s.az + ((s.bz - s.az) * i) / n,
        bx: s.ax + ((s.bx - s.ax) * (i + 1)) / n,
        bz: s.az + ((s.bz - s.az) * (i + 1)) / n,
      });
    }
  }
  return out;
}

function Wall() {
  const data = useMemo(() => {
    const rnd = mulberry32(4242);
    const segs = buildSegments();
    const walls: THREE.Matrix4[] = [];
    const wallColors: THREE.Color[] = [];
    const pillars: THREE.Matrix4[] = [];
    const caps: THREE.Matrix4[] = [];
    const bars: THREE.Matrix4[] = [];
    const finials: THREE.Matrix4[] = [];
    const rails: THREE.Matrix4[] = [];
    const pillarKeys = new Set<string>();
    const base = new THREE.Color('#b8a688');

    const addPillar = (x: number, z: number) => {
      const k = `${x.toFixed(2)},${z.toFixed(2)}`;
      if (pillarKeys.has(k)) return;
      pillarKeys.add(k);
      pillars.push(compose(x, PILLAR_H / 2, z, 0, 0, 0, 1));
      caps.push(compose(x, PILLAR_H + 0.09, z, 0, 0, 0, 1));
    };

    for (const s of segs) {
      const len = Math.hypot(s.bx - s.ax, s.bz - s.az);
      const ry = Math.atan2(-(s.bz - s.az), s.bx - s.ax);
      const mx = (s.ax + s.bx) / 2;
      const mz = (s.az + s.bz) / 2;
      walls.push(compose(mx, WALL_H / 2, mz, 0, ry, 0, len, 1, 1));
      wallColors.push(base.clone().multiplyScalar(0.9 + rnd() * 0.16));
      addPillar(s.ax, s.az);
      addPillar(s.bx, s.bz);
      // railing on top of the wall
      const inner = len - PILLAR;
      const nb = Math.floor(inner / BAR_STEP);
      for (let i = 1; i < nb; i++) {
        const t = (PILLAR / 2 + (i * inner) / nb) / len;
        const x = s.ax + (s.bx - s.ax) * t;
        const z = s.az + (s.bz - s.az) * t;
        bars.push(compose(x, (WALL_H + FENCE_TOP) / 2, z, 0, 0, 0, 1));
        finials.push(compose(x, FENCE_TOP + 0.08, z, 0, ry, 0, 1));
      }
      for (const y of [WALL_H + 0.18, FENCE_TOP - 0.12]) {
        rails.push(compose(mx, y, mz, 0, ry, 0, inner, 1, 1));
      }
    }
    return { walls, wallColors, pillars, caps, bars, finials, rails };
  }, []);

  const wallRef = useRef<THREE.InstancedMesh>(null);
  const pillarRef = useRef<THREE.InstancedMesh>(null);
  const capRef = useRef<THREE.InstancedMesh>(null);
  const barRef = useRef<THREE.InstancedMesh>(null);
  const finialRef = useRef<THREE.InstancedMesh>(null);
  const railRef = useRef<THREE.InstancedMesh>(null);
  useInstanceMatrices(wallRef, data.walls, data.wallColors);
  useInstanceMatrices(pillarRef, data.pillars);
  useInstanceMatrices(capRef, data.caps);
  useInstanceMatrices(barRef, data.bars);
  useInstanceMatrices(finialRef, data.finials);
  useInstanceMatrices(railRef, data.rails);

  return (
    <group>
      <instancedMesh ref={wallRef} args={[undefined, undefined, data.walls.length]} castShadow receiveShadow>
        <boxGeometry args={[1, WALL_H, WALL_T]} />
        <meshStandardMaterial color="#ffffff" roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={pillarRef} args={[undefined, undefined, data.pillars.length]} castShadow receiveShadow>
        <boxGeometry args={[PILLAR, PILLAR_H, PILLAR]} />
        <meshStandardMaterial color="#a8977a" roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={capRef} args={[undefined, undefined, data.caps.length]} castShadow>
        <boxGeometry args={[PILLAR + 0.22, 0.18, PILLAR + 0.22]} />
        <meshStandardMaterial color="#ddd2b8" roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={barRef} args={[undefined, undefined, data.bars.length]}>
        <boxGeometry args={[0.05, FENCE_TOP - WALL_H, 0.05]} />
        <meshStandardMaterial color={IRON} roughness={0.5} metalness={0.4} />
      </instancedMesh>
      <instancedMesh ref={finialRef} args={[undefined, undefined, data.finials.length]}>
        <coneGeometry args={[0.06, 0.18, 4]} />
        <meshStandardMaterial color={IRON} roughness={0.5} metalness={0.4} />
      </instancedMesh>
      <instancedMesh ref={railRef} args={[undefined, undefined, data.rails.length]}>
        <boxGeometry args={[1, 0.06, 0.07]} />
        <meshStandardMaterial color={IRON} roughness={0.5} metalness={0.4} />
      </instancedMesh>
    </group>
  );
}

/** The main gate on the south wall, closed, with lanterns and an iron arch. */
function Gate() {
  const z = WALL.maxZ;
  const bars = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    const step = 0.22;
    const n = Math.floor((GATE_HALF * 2) / step);
    for (let i = 1; i < n; i++) {
      const x = GATE_X - GATE_HALF + i * step;
      // each leaf rises toward the middle in a gentle arch
      const t = Math.abs(x - GATE_X) / GATE_HALF;
      const h = 2.5 + (1 - t * t) * 0.7;
      out.push(compose(x, h / 2, z, 0, 0, 0, 1, h, 1));
    }
    return out;
  }, [z]);
  const barRef = useRef<THREE.InstancedMesh>(null);
  useInstanceMatrices(barRef, bars);

  const pillarX = GATE_HALF + 0.6;
  // the iron arch over the gate
  const archGeo = useMemo(() => new THREE.TorusGeometry(GATE_HALF + 0.6, 0.07, 6, 28, Math.PI), []);

  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[GATE_X + s * pillarX, 0, z]}>
          <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.2, 3.6, 1.2]} />
            <meshStandardMaterial color="#a8977a" roughness={0.95} />
          </mesh>
          <mesh position={[0, 3.7, 0]} castShadow>
            <boxGeometry args={[1.5, 0.22, 1.5]} />
            <meshStandardMaterial color="#ddd2b8" roughness={0.85} />
          </mesh>
          {/* lantern */}
          <mesh position={[0, 4.1, 0]}>
            <boxGeometry args={[0.42, 0.55, 0.42]} />
            <meshStandardMaterial color="#fff3c4" emissive="#fbbf24" emissiveIntensity={0.9} />
          </mesh>
          <mesh position={[0, 4.48, 0]} castShadow>
            <coneGeometry args={[0.38, 0.32, 4]} />
            <meshStandardMaterial color={IRON} roughness={0.5} metalness={0.4} />
          </mesh>
        </group>
      ))}
      <instancedMesh ref={barRef} args={[undefined, undefined, bars.length]} castShadow>
        <boxGeometry args={[0.06, 1, 0.06]} />
        <meshStandardMaterial color={IRON} roughness={0.5} metalness={0.4} />
      </instancedMesh>
      {[0.35, 1.4].map((y) => (
        <mesh key={y} position={[GATE_X, y, z]}>
          <boxGeometry args={[GATE_HALF * 2, 0.08, 0.1]} />
          <meshStandardMaterial color={IRON} roughness={0.5} metalness={0.4} />
        </mesh>
      ))}
      <mesh geometry={archGeo} position={[GATE_X, 3.6, z]}>
        <meshStandardMaterial color={IRON} roughness={0.5} metalness={0.4} />
      </mesh>
      {/* gold crest plaque in the middle of the gate */}
      <group position={[GATE_X, 2.1, z]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.42, 0.42, 0.1, 16]} />
          <meshStandardMaterial color="#e0b23a" metalness={0.15} roughness={0.45} emissive="#7a5600" emissiveIntensity={0.35} />
        </mesh>
      </group>
      <Html position={[GATE_X, 5.6, z]} center distanceFactor={16} zIndexRange={[10, 0]}>
        <WorldSign icon="🍁" title="Maplewood University" subtitle="Main Gate · Est. 1887" tone="uni" />
      </Html>
    </group>
  );
}

export function Boundary() {
  return (
    <group>
      <Wall />
      <Gate />
    </group>
  );
}
