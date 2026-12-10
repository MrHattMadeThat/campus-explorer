import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BRIDGE, POND, STREAM_WIDTH, sampleStream } from './layout';
import { compose, useInstanceMatrices } from './instancing';
import { ribbonGeometry } from './ribbon';
import { mulberry32 } from './rng';

const WATER = '#3f8aa0';
const SHORE = '#a8956b';

function Pond() {
  const rnd = useMemo(() => mulberry32(77), []);

  const lily = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (let i = 0; i < 22; i++) {
      const a = rnd() * Math.PI * 2;
      const r = 0.55 + rnd() * 0.37;
      out.push(
        compose(
          POND.cx + Math.cos(a) * POND.rx * r,
          0.075,
          POND.cz + Math.sin(a) * POND.rz * r,
          -Math.PI / 2,
          0,
          rnd() * 6.28,
          0.35 + rnd() * 0.3
        )
      );
    }
    return out;
  }, [rnd]);

  const reeds = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (let c = 0; c < 11; c++) {
      const a = rnd() * Math.PI * 2;
      const bx = POND.cx + Math.cos(a) * (POND.rx + 0.15);
      const bz = POND.cz + Math.sin(a) * (POND.rz + 0.15);
      for (let k = 0; k < 12; k++) {
        const h = 0.6 + rnd() * 0.8;
        out.push(
          compose(bx + (rnd() - 0.5) * 1.1, h / 2, bz + (rnd() - 0.5) * 1.1, (rnd() - 0.5) * 0.3, rnd() * 6, (rnd() - 0.5) * 0.3, 1, h, 1)
        );
      }
    }
    return out;
  }, [rnd]);

  const lilyRef = useRef<THREE.InstancedMesh>(null);
  const reedRef = useRef<THREE.InstancedMesh>(null);
  useInstanceMatrices(lilyRef, lily);
  useInstanceMatrices(reedRef, reeds);

  return (
    <group>
      {/* muddy shore */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[POND.cx, 0.035, POND.cz]} scale={[POND.rx + 1.1, POND.rz + 1.1, 1]} receiveShadow>
        <circleGeometry args={[1, 48]} />
        <meshStandardMaterial color={SHORE} roughness={1} />
      </mesh>
      {/* deeper water tint ring + surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[POND.cx, 0.05, POND.cz]} scale={[POND.rx, POND.rz, 1]}>
        <circleGeometry args={[1, 48]} />
        <meshStandardMaterial color={WATER} roughness={0.12} metalness={0.05} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[POND.cx, 0.055, POND.cz]} scale={[POND.rx * 0.6, POND.rz * 0.6, 1]}>
        <circleGeometry args={[1, 40]} />
        <meshStandardMaterial color="#2f6f86" roughness={0.1} transparent opacity={0.55} />
      </mesh>
      <instancedMesh ref={lilyRef} args={[undefined, undefined, lily.length]}>
        <circleGeometry args={[1, 9, 0.35, Math.PI * 2 - 0.35]} />
        <meshStandardMaterial color="#5c9a3c" roughness={0.7} side={THREE.DoubleSide} />
      </instancedMesh>
      <instancedMesh ref={reedRef} args={[undefined, undefined, reeds.length]} castShadow>
        <coneGeometry args={[0.07, 1, 3]} />
        <meshStandardMaterial color="#7d8a3a" roughness={0.9} flatShading />
      </instancedMesh>
      <Ducks />
    </group>
  );
}

function Duck({ phase, radius, speed }: { phase: number; radius: number; speed: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const t = clock.elapsedTime * speed + phase;
    g.position.set(
      POND.cx + Math.cos(t) * POND.rx * radius,
      0.1 + Math.sin(clock.elapsedTime * 2.2 + phase) * 0.025,
      POND.cz + Math.sin(t) * POND.rz * radius
    );
    // face along the direction of travel
    const s = Math.sign(speed);
    g.rotation.y = Math.atan2(-Math.sin(t) * POND.rx * s, Math.cos(t) * POND.rz * s);
  });
  return (
    <group ref={ref}>
      <mesh position={[0, 0.12, 0]} scale={[0.22, 0.16, 0.34]} castShadow>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color="#f4efe2" roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0, 0.34, 0.24]} castShadow>
        <sphereGeometry args={[0.11, 8, 6]} />
        <meshStandardMaterial color="#2f7d4a" roughness={0.6} flatShading />
      </mesh>
      <mesh position={[0, 0.32, 0.38]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.04, 0.12, 5]} />
        <meshStandardMaterial color="#f59f00" roughness={0.6} />
      </mesh>
    </group>
  );
}

function Ducks() {
  return (
    <>
      <Duck phase={0} radius={0.45} speed={0.12} />
      <Duck phase={0.5} radius={0.47} speed={0.12} />
      <Duck phase={2.6} radius={0.3} speed={-0.09} />
    </>
  );
}

function Stream() {
  const { water, bank } = useMemo(() => {
    const pts = sampleStream(0.8);
    return {
      water: ribbonGeometry(pts, STREAM_WIDTH, 0.048, 4),
      bank: ribbonGeometry(pts, STREAM_WIDTH + 1.6, 0.03, 4),
    };
  }, []);
  useEffect(
    () => () => {
      water.dispose();
      bank.dispose();
    },
    [water, bank]
  );
  return (
    <group>
      <mesh geometry={bank} receiveShadow>
        <meshStandardMaterial color={SHORE} roughness={1} />
      </mesh>
      <mesh geometry={water}>
        <meshStandardMaterial color={WATER} roughness={0.12} metalness={0.05} />
      </mesh>
    </group>
  );
}

/** A little arched wooden footbridge across the stream (deck runs along X). */
function FootBridge() {
  const planks = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    const n = 24;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const x = BRIDGE.x - BRIDGE.length / 2 + t * BRIDGE.length;
      const y = 0.12 + Math.sin(t * Math.PI) * 0.32;
      const slope = Math.cos(t * Math.PI) * Math.PI * 0.32 / BRIDGE.length;
      out.push(compose(x, y, BRIDGE.z, 0, 0, Math.atan(slope), 1));
    }
    return out;
  }, []);
  const posts = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    const n = 6;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = BRIDGE.x - BRIDGE.length / 2 + t * BRIDGE.length;
      const y = 0.12 + Math.sin(t * Math.PI) * 0.32;
      for (const side of [-1, 1]) {
        out.push(compose(x, y + 0.5, BRIDGE.z + side * (BRIDGE.width / 2 - 0.05), 0, 0, 0, 1));
      }
    }
    return out;
  }, []);
  const rails = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    const n = 6;
    for (let i = 0; i < n; i++) {
      const t0 = i / n;
      const t1 = (i + 1) / n;
      const x0 = BRIDGE.x - BRIDGE.length / 2 + t0 * BRIDGE.length;
      const x1 = BRIDGE.x - BRIDGE.length / 2 + t1 * BRIDGE.length;
      const y0 = 0.12 + Math.sin(t0 * Math.PI) * 0.32 + 0.95;
      const y1 = 0.12 + Math.sin(t1 * Math.PI) * 0.32 + 0.95;
      const len = Math.hypot(x1 - x0, y1 - y0);
      for (const side of [-1, 1]) {
        out.push(
          compose((x0 + x1) / 2, (y0 + y1) / 2, BRIDGE.z + side * (BRIDGE.width / 2 - 0.05), 0, 0, Math.atan2(y1 - y0, x1 - x0), len, 1, 1)
        );
      }
    }
    return out;
  }, []);

  const plankRef = useRef<THREE.InstancedMesh>(null);
  const postRef = useRef<THREE.InstancedMesh>(null);
  const railRef = useRef<THREE.InstancedMesh>(null);
  useInstanceMatrices(plankRef, planks);
  useInstanceMatrices(postRef, posts);
  useInstanceMatrices(railRef, rails);

  return (
    <group>
      <instancedMesh ref={plankRef} args={[undefined, undefined, planks.length]} castShadow receiveShadow>
        <boxGeometry args={[BRIDGE.length / 24 - 0.03, 0.1, BRIDGE.width]} />
        <meshStandardMaterial color="#9a6a3c" roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={postRef} args={[undefined, undefined, posts.length]} castShadow>
        <boxGeometry args={[0.14, 1.0, 0.14]} />
        <meshStandardMaterial color="#7a4f2a" roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={railRef} args={[undefined, undefined, rails.length]} castShadow>
        <boxGeometry args={[1, 0.1, 0.12]} />
        <meshStandardMaterial color="#7a4f2a" roughness={0.85} />
      </instancedMesh>
      {/* stone abutments */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[BRIDGE.x + s * (BRIDGE.length / 2 + 0.2), 0.15, BRIDGE.z]} castShadow receiveShadow>
          <boxGeometry args={[0.8, 0.3, BRIDGE.width + 0.5]} />
          <meshStandardMaterial color="#a39d90" roughness={0.95} flatShading />
        </mesh>
      ))}
    </group>
  );
}

export function Water() {
  return (
    <group>
      <Pond />
      <Stream />
      <FootBridge />
    </group>
  );
}
