import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useGameStore } from '../../store/gameStore';
import { WorldSign } from '../../ui/WorldSign';
import { NearHtml } from '../cc/NearHtml';
import { useRepeatingTexture } from '../useTextures';
import { DORM, GAZEBO, GREENHOUSE, LIBRARY, LIBRARY_COLUMNS } from './layout';
import { mulberry32 } from './rng';
import { compose, useInstanceMatrices } from './instancing';

const STONE = '#e3d8c0';
const TRIM = '#efe7d6';
const SLATE = '#3b4658';
const DORM_NORMAL_SCALE = new THREE.Vector2(0.8, 0.8);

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
  const travelTo = useGameStore((s) => s.travelTo);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (hovered) document.body.style.cursor = 'pointer';
    return () => {
      if (hovered) document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  const { glass, frames, mullions } = useMemo(() => {
    const glass: THREE.Matrix4[] = [];
    const frames: THREE.Matrix4[] = [];
    const mullions: THREE.Matrix4[] = [];
    const addWin = (wx: number, wy: number, wz: number, rotY: number) => {
      const nx = Math.sin(rotY);
      const nz = Math.cos(rotY);
      frames.push(compose(wx + nx * 0.04, wy, wz + nz * 0.04, 0, rotY, 0, 1.08, 3.45, 1));
      glass.push(compose(wx + nx * 0.09, wy, wz + nz * 0.09, 0, rotY, 0, 0.78, 3.12, 1));
      // horizontal transom bar
      mullions.push(compose(wx + nx * 0.13, wy + 0.5, wz + nz * 0.13, 0, rotY, 0, 0.82, 0.07, 1));
      mullions.push(compose(wx + nx * 0.13, wy - 0.5, wz + nz * 0.13, 0, rotY, 0, 0.82, 0.07, 1));
    };
    // tall front windows either side of the portico
    for (const wx of [-6.4, -5.1, 5.1, 6.4]) addWin(wx, 3.7, front, 0);
    // back windows (4-sided detail!)
    for (const wx of [-5.8, -3.5, -1.2, 1.2, 3.5, 5.8]) addWin(wx, 3.7, -front, Math.PI);
    // side windows
    for (const side of [-1, 1]) {
      for (const wz of [-3, 0, 3]) addWin(side * (w / 2), 3.7, wz, side * (Math.PI / 2));
    }
    return { glass, frames, mullions };
  }, [front, w]);

  const mullionRef = useRef<THREE.InstancedMesh>(null);
  useInstanceMatrices(mullionRef, mullions);

  return (
    <group position={[x, 0, z]}>
      {/* Raised stone stylobate foundation */}
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.7, 0.6, d + 0.7]} />
        <meshStandardMaterial color="#cfc3aa" roughness={0.88} />
      </mesh>
      {/* Main limestone hall body */}
      <mesh position={[0, 0.6 + h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={STONE} roughness={0.84} />
      </mesh>
      {/* Corner pilasters for architectural depth */}
      {[-w / 2, w / 2].map((px) =>
        [-d / 2, d / 2].map((pz) => (
          <mesh key={`${px}-${pz}`} position={[px, 0.6 + h / 2, pz]} castShadow>
            <boxGeometry args={[0.55, h, 0.55]} />
            <meshStandardMaterial color={TRIM} roughness={0.78} />
          </mesh>
        ))
      )}
      {/* String course + dentil cornice */}
      <mesh position={[0, 0.6 + h * 0.45, 0]}>
        <boxGeometry args={[w + 0.22, 0.22, d + 0.22]} />
        <meshStandardMaterial color={TRIM} roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.6 + h + 0.2, 0]} castShadow>
        <boxGeometry args={[w + 0.85, 0.42, d + 0.85]} />
        <meshStandardMaterial color={TRIM} roughness={0.76} />
      </mesh>
      {/* Balustrade parapet */}
      <mesh position={[0, 0.6 + h + 0.72, 0]} castShadow>
        <boxGeometry args={[w + 0.24, 0.62, d + 0.24]} />
        <meshStandardMaterial color={STONE} roughness={0.84} />
      </mesh>
      <mesh position={[0, 0.6 + h + 1.08, 0]} castShadow>
        <boxGeometry args={[w + 0.42, 0.14, d + 0.42]} />
        <meshStandardMaterial color={TRIM} roughness={0.75} />
      </mesh>

      {/* Rotunda drum + oculus windows + ribbed verdigris copper dome + lantern */}
      <mesh position={[0, 0.6 + h + 1.75, 0]} castShadow>
        <cylinderGeometry args={[2.85, 3.05, 2.0, 20]} />
        <meshStandardMaterial color={STONE} roughness={0.82} />
      </mesh>
      {/* Drum cornice ring */}
      <mesh position={[0, 0.6 + h + 2.78, 0]} castShadow>
        <cylinderGeometry args={[3.15, 3.05, 0.24, 20]} />
        <meshStandardMaterial color={TRIM} roughness={0.75} />
      </mesh>
      {/* 8 lit oculus windows around the drum */}
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.sin(a) * 2.95, 0.6 + h + 1.85, Math.cos(a) * 2.95]}
            rotation={[0, a, 0]}
          >
            <boxGeometry args={[0.55, 0.95, 0.12]} />
            <meshStandardMaterial
              color="#fff4c8"
              emissive="#f5b84a"
              emissiveIntensity={0.45}
              roughness={0.25}
            />
          </mesh>
        );
      })}
      {/* Smooth verdigris copper dome */}
      <mesh position={[0, 0.6 + h + 2.85, 0]} castShadow>
        <sphereGeometry args={[2.95, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#5e9b86" roughness={0.48} metalness={0.32} />
      </mesh>
      {/* 8 standing-seam dome ribs */}
      {Array.from({ length: 8 }, (_, i) => (
        <mesh
          key={i}
          position={[0, 0.6 + h + 2.85, 0]}
          rotation={[0, (i / 8) * Math.PI, 0]}
        >
          <torusGeometry args={[2.97, 0.045, 6, 20, Math.PI]} />
          <meshStandardMaterial color="#467968" roughness={0.45} metalness={0.4} />
        </mesh>
      ))}
      {/* Cupola lantern */}
      <mesh position={[0, 0.6 + h + 6.15, 0]} castShadow>
        <cylinderGeometry args={[0.48, 0.54, 0.95, 10]} />
        <meshStandardMaterial color={TRIM} roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.6 + h + 6.95, 0]}>
        <coneGeometry args={[0.6, 0.85, 10]} />
        <meshStandardMaterial color="#5e9b86" roughness={0.45} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.6 + h + 7.55, 0]}>
        <cylinderGeometry args={[0.025, 0.04, 0.5, 8]} />
        <meshStandardMaterial color="#e0b23a" roughness={0.3} metalness={0.75} />
      </mesh>

      {/* Wide portico landing — seats all 6 columns squarely with zero overhang! */}
      <mesh position={[0, 0.3, front + 1.25]} castShadow receiveShadow>
        <boxGeometry args={[9.8, 0.6, 2.5]} />
        <meshStandardMaterial color="#d2c6ae" roughness={0.88} />
      </mesh>

      {/* 3 grand steps descending cleanly in front of the portico landing */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[0, 0.1 + i * 0.2, front + 3.45 - i * 0.42]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[9.8 - i * 0.2, 0.2, 0.46]} />
          <meshStandardMaterial color="#dbd0ba" roughness={0.86} />
        </mesh>
      ))}

      {/* 6 Classical columns with wide 3.0m central walkway, plinth bases & capitals */}
      {LIBRARY_COLUMNS.map((cx) => (
        <group key={cx} position={[cx, 0.6, front + 1.55]}>
          {/* Square stone plinth */}
          <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.82, 0.28, 0.82]} />
            <meshStandardMaterial color={TRIM} roughness={0.78} />
          </mesh>
          {/* Molded torus base */}
          <mesh position={[0, 0.32, 0]} castShadow>
            <cylinderGeometry args={[0.36, 0.4, 0.12, 14]} />
            <meshStandardMaterial color="#f5efe3" roughness={0.68} />
          </mesh>
          {/* Tapered column shaft */}
          <mesh position={[0, 0.38 + (h - 1.65) / 2, 0]} castShadow>
            <cylinderGeometry args={[0.29, 0.34, h - 1.65, 14]} />
            <meshStandardMaterial color="#f5efe3" roughness={0.65} />
          </mesh>
          {/* Classical capital */}
          <mesh position={[0, h - 1.22, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.3, 0.18, 14]} />
            <meshStandardMaterial color={TRIM} roughness={0.72} />
          </mesh>
          <mesh position={[0, h - 1.08, 0]} castShadow>
            <boxGeometry args={[0.84, 0.14, 0.84]} />
            <meshStandardMaterial color={TRIM} roughness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Portico entablature & triangular pediment */}
      <mesh position={[0, 0.6 + h - 0.72, front + 1.35]} castShadow>
        <boxGeometry args={[9.8, 0.56, 2.9]} />
        <meshStandardMaterial color={TRIM} roughness={0.76} />
      </mesh>
      <Prism w={10.0} h={1.85} len={2.9} color={TRIM} position={[0, 0.6 + h - 0.44, front + 1.35]} />

      {/* Enterable Grand Double Wooden Doors (clickable!) */}
      <group
        position={[0, 0.6, front + 0.06]}
        onClick={(e) => {
          e.stopPropagation();
          travelTo('uni-library');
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
        {/* Carved stone door surround */}
        <mesh position={[0, 1.85, 0]}>
          <boxGeometry args={[2.7, 3.7, 0.22]} />
          <meshStandardMaterial color={TRIM} roughness={0.75} />
        </mesh>
        {/* Glowing double wooden/glass doors */}
        <mesh position={[0, 1.5, 0.08]}>
          <boxGeometry args={[2.2, 3.0, 0.14]} />
          <meshStandardMaterial
            color={hovered ? '#fde68a' : '#6b3e1e'}
            emissive={hovered ? '#f59e0b' : '#0f766e'}
            emissiveIntensity={hovered ? 0.75 : 0.28}
            roughness={0.55}
          />
        </mesh>
        {/* Center door seam & brass handles */}
        <mesh position={[0, 1.5, 0.16]}>
          <boxGeometry args={[0.08, 3.0, 0.06]} />
          <meshStandardMaterial color="#3b200e" roughness={0.6} />
        </mesh>
        {[-0.22, 0.22].map((hx) => (
          <mesh key={hx} position={[hx, 1.35, 0.19]}>
            <cylinderGeometry args={[0.03, 0.03, 0.36, 8]} />
            <meshStandardMaterial color="#e0b23a" metalness={0.75} roughness={0.3} />
          </mesh>
        ))}
        {/* Illuminated arched transom window above doors */}
        <mesh position={[0, 3.3, 0.08]}>
          <boxGeometry args={[2.2, 0.56, 0.1]} />
          <meshStandardMaterial
            color="#fff4c8"
            emissive="#fbbf24"
            emissiveIntensity={hovered ? 0.85 : 0.45}
          />
        </mesh>
        {/* Welcome glow ring on portico floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 1.55]}>
          <ringGeometry args={[0.75, 1.05, 28]} />
          <meshBasicMaterial
            color={hovered ? '#fde047' : '#0f766e'}
            transparent
            opacity={hovered ? 0.92 : 0.6}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      <WindowFrames items={frames} />
      <Windows items={glass} />
      <instancedMesh ref={mullionRef} args={[undefined, undefined, mullions.length]}>
        <boxGeometry args={[1, 1, 0.05]} />
        <meshStandardMaterial color="#3b4658" roughness={0.6} />
      </instancedMesh>

      <NearHtml position={[0, 6.2, front + 1.8]} maxDistance={48} distanceFactor={16}>
        <WorldSign
          icon="📖"
          title="Maplewood Rotunda Library"
          subtitle="Reading Hall & Campus Archive"
          tone="uni"
          hovered={hovered}
        />
      </NearHtml>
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
  const brickNormal = useRepeatingTexture('./textures/brick-normal.jpg', [4, 3], true);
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
        <meshStandardMaterial
          map={brick}
          normalMap={brickNormal}
          normalScale={DORM_NORMAL_SCALE}
          color="#f2dccd"
          roughness={0.85}
        />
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
      {/* entrance (front faces -Z, toward the south-west walk) with proper stone porch & steps */}
      <mesh position={[0, 0.25, -d / 2 - 0.75]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 0.5, 1.5]} />
        <meshStandardMaterial color="#d6cdb9" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.12, -d / 2 - 1.68]} receiveShadow>
        <boxGeometry args={[3.2, 0.24, 0.42]} />
        <meshStandardMaterial color="#cfc5b0" roughness={0.88} />
      </mesh>
      <mesh position={[0, 1.7, -d / 2 - 0.05]}>
        <boxGeometry args={[1.6, 2.4, 0.12]} />
        <meshStandardMaterial color="#1f4e5f" roughness={0.6} />
      </mesh>
      <mesh position={[0, 3.08, -d / 2 - 0.7]} castShadow>
        <boxGeometry args={[3.0, 0.18, 1.4]} />
        <meshStandardMaterial color={TRIM} roughness={0.78} />
      </mesh>
      {[-1.15, 1.15].map((px) => (
        <group key={px} position={[px, 0.5, -d / 2 - 1.15]}>
          <mesh position={[0, 0.08, 0]} castShadow>
            <boxGeometry args={[0.28, 0.16, 0.28]} />
            <meshStandardMaterial color={TRIM} roughness={0.8} />
          </mesh>
          <mesh position={[0, 1.28, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.1, 2.4, 10]} />
            <meshStandardMaterial color={TRIM} roughness={0.75} />
          </mesh>
        </group>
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
