import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useRepeatingTexture } from '../useTextures';
import { DORM, GAZEBO, GREENHOUSE, LIBRARY } from './layout';
import { mulberry32 } from './rng';
import { compose, useInstanceMatrices } from './instancing';

const STONE = '#e3d8c0';
const TRIM = '#efe7d6';
const SLATE = '#3b4658';

function Windows({ items, lit = 0.35 }: { items: THREE.Matrix4[]; lit?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const colors = useMemo(() => {
    const rnd = mulberry32(items.length * 13 + 5);
    return items.map(() => new THREE.Color(rnd() < 0.7 ? '#fff4c8' : '#9fb4c6'));
  }, [items]);
  useInstanceMatrices(ref, items, colors);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]}>
      <boxGeometry args={[1, 1, 0.08]} />
      <meshStandardMaterial color="#ffffff" emissive="#f5b84a" emissiveIntensity={lit} roughness={0.25} />
    </instancedMesh>
  );
}

function WindowFrames({ items }: { items: THREE.Matrix4[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useInstanceMatrices(ref, items);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]}>
      <boxGeometry args={[1, 1, 0.1]} />
      <meshStandardMaterial color={TRIM} roughness={0.8} />
    </instancedMesh>
  );
}

/** Triangular prism, pointing up, `w` wide, `h` tall, `len` deep (along local Z). */
function Prism({
  w,
  h,
  len,
  color,
  position,
  rotationY = 0,
}: {
  w: number;
  h: number;
  len: number;
  color: string;
  position: [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[w / 1.732, len, h / 1.5]} position={[0, h / 3, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1, 1, 1, 3]} />
        <meshStandardMaterial color={color} roughness={0.8} flatShading />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------- library
function Library() {
  const { x, z, w, d, h } = LIBRARY;
  const front = d / 2;
  const { glass, frames } = useMemo(() => {
    const glass: THREE.Matrix4[] = [];
    const frames: THREE.Matrix4[] = [];
    // tall front windows either side of the portico
    for (const wx of [-6.3, -5.0, 5.0, 6.3]) {
      frames.push(compose(wx, 3.6, front + 0.04, 0, 0, 0, 1.0, 3.4, 1));
      glass.push(compose(wx, 3.6, front + 0.09, 0, 0, 0, 0.74, 3.1, 1));
    }
    // side windows
    for (const side of [-1, 1]) {
      for (const wz of [-3, 0, 3]) {
        frames.push(compose(side * (w / 2 + 0.04), 3.6, wz, 0, Math.PI / 2, 0, 1.0, 3.4, 1));
        glass.push(compose(side * (w / 2 + 0.09), 3.6, wz, 0, Math.PI / 2, 0, 0.74, 3.1, 1));
      }
    }
    return { glass, frames };
  }, [front, w]);

  const columns = [-3.75, -2.25, -0.75, 0.75, 2.25, 3.75];

  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.6, 0.6, d + 0.6]} />
        <meshStandardMaterial color="#d2c6ae" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.6 + h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={STONE} roughness={0.85} />
      </mesh>
      {/* string course + cornice */}
      <mesh position={[0, 0.6 + h * 0.45, 0]}>
        <boxGeometry args={[w + 0.16, 0.22, d + 0.16]} />
        <meshStandardMaterial color={TRIM} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.6 + h + 0.2, 0]} castShadow>
        <boxGeometry args={[w + 0.7, 0.4, d + 0.7]} />
        <meshStandardMaterial color={TRIM} roughness={0.8} />
      </mesh>
      {/* balustrade-ish parapet */}
      <mesh position={[0, 0.6 + h + 0.7, 0]} castShadow>
        <boxGeometry args={[w + 0.2, 0.6, d + 0.2]} />
        <meshStandardMaterial color={STONE} roughness={0.85} />
      </mesh>
      {/* drum + copper dome + lantern */}
      <mesh position={[0, 0.6 + h + 1.6, 0]} castShadow>
        <cylinderGeometry args={[2.7, 2.9, 1.8, 16]} />
        <meshStandardMaterial color={STONE} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.6 + h + 2.5, 0]} castShadow>
        <sphereGeometry args={[2.9, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#6fa892" roughness={0.6} metalness={0.2} flatShading />
      </mesh>
      <mesh position={[0, 0.6 + h + 5.8, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.5, 0.9, 8]} />
        <meshStandardMaterial color={TRIM} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.6 + h + 6.6, 0]}>
        <coneGeometry args={[0.55, 0.8, 8]} />
        <meshStandardMaterial color="#6fa892" roughness={0.6} flatShading />
      </mesh>

      {/* portico */}
      {columns.map((cx) => (
        <mesh key={cx} position={[cx, 0.6 + (h - 1) / 2, front + 1.5]} castShadow>
          <cylinderGeometry args={[0.32, 0.36, h - 1, 10]} />
          <meshStandardMaterial color="#f4eee2" roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, 0.6 + h - 0.75, front + 1.3]} castShadow>
        <boxGeometry args={[8.8, 0.5, 2.8]} />
        <meshStandardMaterial color={TRIM} roughness={0.8} />
      </mesh>
      <Prism w={9.0} h={1.7} len={2.8} color={TRIM} position={[0, 0.6 + h - 0.5, front + 1.3]} />
      {/* steps */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.1 + i * 0.2, front + 2.6 - i * 0.45]} receiveShadow>
          <boxGeometry args={[8.6 - i * 0.4, 0.2 + i * 0.0, 1.6]} />
          <meshStandardMaterial color="#d8cdb7" roughness={0.9} />
        </mesh>
      ))}
      {/* big wooden doors */}
      <mesh position={[0, 2.1, front + 0.06]}>
        <boxGeometry args={[2.0, 3.0, 0.12]} />
        <meshStandardMaterial color="#5a3418" roughness={0.7} />
      </mesh>
      <mesh position={[0, 3.9, front + 0.06]}>
        <boxGeometry args={[2.0, 0.6, 0.1]} />
        <meshStandardMaterial color="#fff4c8" emissive="#f5b84a" emissiveIntensity={0.4} />
      </mesh>
      <WindowFrames items={frames} />
      <Windows items={glass} />
    </group>
  );
}

// ---------------------------------------------------------------- greenhouse
function Greenhouse() {
  const { x, z, w, d } = GREENHOUSE;
  const knee = 0.8;
  const wallH = 2.4;
  const roofR = d / 2;

  const { ribs, posts, plants, plantColors } = useMemo(() => {
    const ribs: THREE.Matrix4[] = [];
    const posts: THREE.Matrix4[] = [];
    const n = 8;
    for (let i = 0; i <= n; i++) {
      const px = -w / 2 + (i / n) * w;
      ribs.push(compose(px, knee + wallH, 0, 0, Math.PI / 2, 0, 1));
      for (const s of [-1, 1]) posts.push(compose(px, knee + wallH / 2, s * (d / 2), 0, 0, 0, 1));
    }
    for (const s of [-1, 1]) {
      for (let i = 1; i < 4; i++) posts.push(compose(s * (w / 2), knee + wallH / 2, -d / 2 + (i / 4) * d, 0, 0, 0, 1));
    }
    const rnd = mulberry32(31);
    const plants: THREE.Matrix4[] = [];
    const plantColors: THREE.Color[] = [];
    const greens = ['#3f8f3a', '#5aa548', '#2f7a3a', '#76b852'];
    const blooms = ['#f06595', '#fab005', '#ff6b6b', '#cc5de8'];
    for (let i = 0; i < 44; i++) {
      const px = (rnd() - 0.5) * (w - 1.2);
      const pz = (rnd() < 0.5 ? -1 : 1) * (1.2 + rnd() * (d / 2 - 1.8));
      const s = 0.35 + rnd() * 0.45;
      plants.push(compose(px, 0.9 + s * 0.6, pz, 0, rnd() * 6, 0, s, s * 1.2, s));
      plantColors.push(new THREE.Color(rnd() < 0.22 ? blooms[i % blooms.length] : greens[i % greens.length]));
    }
    return { ribs, posts, plants, plantColors };
  }, [w, d]);

  const ribRef = useRef<THREE.InstancedMesh>(null);
  const postRef = useRef<THREE.InstancedMesh>(null);
  const plantRef = useRef<THREE.InstancedMesh>(null);
  useInstanceMatrices(ribRef, ribs);
  useInstanceMatrices(postRef, posts);
  useInstanceMatrices(plantRef, plants, plantColors);

  return (
    <group position={[x, 0, z]}>
      {/* brick knee wall */}
      <mesh position={[0, knee / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.3, knee, d + 0.3]} />
        <meshStandardMaterial color="#a65a3e" roughness={0.9} />
      </mesh>
      {/* planting benches */}
      <mesh position={[0, 0.85, 0]} receiveShadow>
        <boxGeometry args={[w - 0.6, 0.15, d - 0.6]} />
        <meshStandardMaterial color="#6b4a2f" roughness={0.9} />
      </mesh>
      <instancedMesh ref={plantRef} args={[undefined, undefined, plants.length]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#ffffff" roughness={0.8} flatShading />
      </instancedMesh>
      {/* glass walls */}
      <mesh position={[0, knee + wallH / 2, 0]}>
        <boxGeometry args={[w, wallH, d]} />
        <meshStandardMaterial color="#d8f3ec" transparent opacity={0.28} roughness={0.08} depthWrite={false} />
      </mesh>
      {/* glass barrel roof */}
      <mesh position={[0, knee + wallH, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.75]}>
        <cylinderGeometry args={[roofR, roofR, w, 20, 1, true, 0, Math.PI]} />
        <meshStandardMaterial color="#d8f3ec" transparent opacity={0.3} roughness={0.08} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {/* white frame */}
      <instancedMesh ref={ribRef} args={[undefined, undefined, ribs.length]} castShadow>
        <torusGeometry args={[roofR, 0.06, 4, 16, Math.PI]} />
        <meshStandardMaterial color="#f8f8f4" roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={postRef} args={[undefined, undefined, posts.length]} castShadow>
        <boxGeometry args={[0.1, wallH, 0.1]} />
        <meshStandardMaterial color="#f8f8f4" roughness={0.6} />
      </instancedMesh>
      {[0, 1].map((i) => (
        <mesh key={i} position={[0, knee + (i === 0 ? 0.02 : wallH), 0]}>
          <boxGeometry args={[w + 0.12, 0.1, d + 0.12]} />
          <meshStandardMaterial color="#f8f8f4" roughness={0.6} />
        </mesh>
      ))}
      {/* door */}
      <mesh position={[0, 1.2, d / 2 + 0.1]}>
        <boxGeometry args={[1.4, 2.4, 0.1]} />
        <meshStandardMaterial color="#f8f8f4" roughness={0.6} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------- dorm
function Dorm() {
  const { x, z, w, d, h } = DORM;
  const brick = useRepeatingTexture('./textures/brick.jpg', [4, 3]);
  const { glass, frames } = useMemo(() => {
    const glass: THREE.Matrix4[] = [];
    const frames: THREE.Matrix4[] = [];
    const cols = [-5.6, -3.6, -1.6, 1.6, 3.6, 5.6];
    for (const face of [-1, 1]) {
      for (let row = 0; row < 3; row++) {
        const wy = 1.9 + row * 2.5;
        for (const wx of cols) {
          if (face === -1 && row === 0 && Math.abs(wx) < 2) continue;
          frames.push(compose(wx, wy, face * (d / 2 + 0.03), 0, 0, 0, 1.1, 1.5, 1));
          glass.push(compose(wx, wy, face * (d / 2 + 0.08), 0, 0, 0, 0.84, 1.24, 1));
        }
        // centre bay above the door
        if (face === -1 && row > 0) {
          frames.push(compose(0, wy, -(d / 2 + 0.03), 0, 0, 0, 1.1, 1.5, 1));
          glass.push(compose(0, wy, -(d / 2 + 0.08), 0, 0, 0, 0.84, 1.24, 1));
        }
      }
    }
    return { glass, frames };
  }, [d]);

  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
        <boxGeometry args={[w + 0.4, 0.5, d + 0.4]} />
        <meshStandardMaterial color="#d6cdb9" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.5 + h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial map={brick} color="#f2dccd" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.5 + h + 0.12, 0]} castShadow>
        <boxGeometry args={[w + 0.5, 0.24, d + 0.5]} />
        <meshStandardMaterial color={TRIM} roughness={0.8} />
      </mesh>
      {/* gabled slate roof running along X */}
      <Prism w={d + 0.9} h={3.0} len={w + 0.7} color={SLATE} position={[0, 0.5 + h + 0.24, 0]} rotationY={Math.PI / 2} />
      {/* chimneys */}
      {[-4.5, 4.5].map((cx) => (
        <mesh key={cx} position={[cx, 0.5 + h + 2.4, 0.8]} castShadow>
          <boxGeometry args={[0.8, 2.2, 0.8]} />
          <meshStandardMaterial color="#8c4a35" roughness={0.9} />
        </mesh>
      ))}
      {/* entrance (front faces -Z, toward the south-west walk) */}
      <mesh position={[0, 1.6, -d / 2 - 0.05]}>
        <boxGeometry args={[1.6, 2.4, 0.12]} />
        <meshStandardMaterial color="#1f4e5f" roughness={0.6} />
      </mesh>
      <mesh position={[0, 3.05, -d / 2 - 0.6]} castShadow>
        <boxGeometry args={[2.6, 0.16, 1.2]} />
        <meshStandardMaterial color={TRIM} roughness={0.8} />
      </mesh>
      {[-1.1, 1.1].map((px) => (
        <mesh key={px} position={[px, 1.75, -d / 2 - 1.05]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 2.5, 8]} />
          <meshStandardMaterial color={TRIM} roughness={0.8} />
        </mesh>
      ))}
      <WindowFrames items={frames} />
      <Windows items={glass} lit={0.3} />
    </group>
  );
}

// ---------------------------------------------------------------- gazebo
function Gazebo() {
  const [gx, gz] = GAZEBO;
  const posts = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        return compose(Math.cos(a) * 3, 1.55, Math.sin(a) * 3, 0, 0, 0, 1);
      }),
    []
  );
  const rails = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (let i = 0; i < 8; i++) {
      if (i === 1 || i === 5) continue; // openings north and south
      const a0 = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const a1 = ((i + 1) / 8) * Math.PI * 2 + Math.PI / 8;
      const mx = (Math.cos(a0) + Math.cos(a1)) * 1.5;
      const mz = (Math.sin(a0) + Math.sin(a1)) * 1.5;
      const ang = Math.atan2(-(Math.sin(a1) - Math.sin(a0)), Math.cos(a1) - Math.cos(a0));
      out.push(compose(mx, 0.95, mz, 0, ang, 0, 1));
    }
    return out;
  }, []);
  const postRef = useRef<THREE.InstancedMesh>(null);
  const railRef = useRef<THREE.InstancedMesh>(null);
  useInstanceMatrices(postRef, posts);
  useInstanceMatrices(railRef, rails);
  return (
    <group position={[gx, 0, gz]}>
      <mesh position={[0, 0.15, 0]} rotation={[0, Math.PI / 8, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[3.5, 3.6, 0.3, 8]} />
        <meshStandardMaterial color="#eee6d6" roughness={0.85} />
      </mesh>
      <instancedMesh ref={postRef} args={[undefined, undefined, 8]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 2.5, 8]} />
        <meshStandardMaterial color="#fbf8f0" roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={railRef} args={[undefined, undefined, rails.length]} castShadow>
        <boxGeometry args={[2.2, 0.1, 0.1]} />
        <meshStandardMaterial color="#fbf8f0" roughness={0.6} />
      </instancedMesh>
      <mesh position={[0, 2.85, 0]} rotation={[0, Math.PI / 8, 0]} castShadow>
        <cylinderGeometry args={[3.6, 3.6, 0.2, 8]} />
        <meshStandardMaterial color="#fbf8f0" roughness={0.6} />
      </mesh>
      <mesh position={[0, 3.85, 0]} rotation={[0, Math.PI / 8, 0]} castShadow>
        <coneGeometry args={[4.1, 1.9, 8]} />
        <meshStandardMaterial color="#8c2f24" roughness={0.75} flatShading />
      </mesh>
      <mesh position={[0, 5.0, 0]}>
        <sphereGeometry args={[0.18, 8, 6]} />
        <meshStandardMaterial color="#e0b23a" metalness={0.15} roughness={0.45} emissive="#7a5600" emissiveIntensity={0.35} />
      </mesh>
    </group>
  );
}

export function SceneryBuildings() {
  return (
    <group>
      <Library />
      <Greenhouse />
      <Dorm />
      <Gazebo />
    </group>
  );
}
