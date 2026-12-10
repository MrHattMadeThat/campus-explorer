import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useRepeatingTexture } from '../useTextures';
import { Instanced, type InstanceSpec } from './Instanced';
import { gableRoofGeometry } from './shapes';
import { InstancedGlb, type PropPlacement } from './InstancedGlb';
import {
  BEACH_WATERLINE_Z,
  DUNE_PATH,
  DUNES,
  heightAt,
  LIGHTHOUSE_XZ,
  makeRng,
  PIER,
  SEAWALL_MAX_X,
  SEAWALL_MIN_X,
  SEAWALL_Z,
  shoreZ,
  WALK_BOUNDS,
  WATER_Y,
} from './world';

// ---------------------------------------------------------------- shared bits

const unitBox = new THREE.BoxGeometry(1, 1, 1);
const unitCyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 10);
const rockGeo = new THREE.DodecahedronGeometry(1, 0);
const cottageRoof = gableRoofGeometry(5.6, 4.6, 1.7);

const mat = {
  coping: new THREE.MeshStandardMaterial({ color: '#d9d2c3', roughness: 0.85 }),
  wallStone: new THREE.MeshStandardMaterial({ color: '#8d877c', roughness: 0.95 }),
  railPaint: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 }),
  navy: new THREE.MeshStandardMaterial({ color: '#1e3a5f', roughness: 0.55, metalness: 0.2 }),
  piling: new THREE.MeshStandardMaterial({ color: '#5b4632', roughness: 0.95 }),
  rope: new THREE.MeshStandardMaterial({ color: '#c8b48a', roughness: 1 }),
  rock: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, flatShading: true }),
  white: new THREE.MeshStandardMaterial({ color: '#fbfbf7', roughness: 0.6 }),
  red: new THREE.MeshStandardMaterial({ color: '#c8323a', roughness: 0.55 }),
  darkRoof: new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.7 }),
  glass: new THREE.MeshStandardMaterial({
    color: '#fff7d6',
    emissive: '#ffe08a',
    emissiveIntensity: 0.9,
    roughness: 0.2,
  }),
  lifeRing: new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.5 }),
};

// ---------------------------------------------------------------- seawall + promenade

const PROM_MIN_Z = 28.5;
const COPING_TOP = 0.32;

function Promenade() {
  const deckLen = SEAWALL_MAX_X - SEAWALL_MIN_X;
  const deckTex = useRepeatingTexture('./textures/wood-floor.jpg', [deckLen / 2.5, 2]);
  const pierTex = useRepeatingTexture('./textures/wood-floor.jpg', [1.2, (PIER.endZ - PIER.startZ) / 2.5]);

  const railPosts = useMemo<InstanceSpec[]>(() => {
    const out: InstanceSpec[] = [];
    for (let x = SEAWALL_MIN_X + 0.4; x <= SEAWALL_MAX_X - 1; x += 2.2) {
      if (x > PIER.minX - 0.4 && x < PIER.maxX + 0.4) continue;
      out.push({ p: [x, COPING_TOP + 0.5, SEAWALL_Z + 0.25], s: [0.11, 1.0, 0.11] });
    }
    // Pier side posts double as pilings tops
    return out;
  }, []);

  const pilings = useMemo<InstanceSpec[]>(() => {
    const out: InstanceSpec[] = [];
    for (let z = SEAWALL_Z + 1.6; z <= PIER.endZ + 0.1; z += 3) {
      for (const x of [PIER.minX + 0.1, PIER.maxX - 0.1]) {
        out.push({ p: [x, -1.2, z], s: [0.34, 4.3, 0.34] });
      }
    }
    for (const x of [PIER.minX + 0.1, PIER.maxX - 0.1, (PIER.minX + PIER.maxX) / 2]) {
      out.push({ p: [x, -1.2, PIER.endZ + 0.15], s: [0.34, 4.3, 0.34] });
    }
    return out;
  }, []);

  const rails = useMemo<InstanceSpec[]>(() => {
    const out: InstanceSpec[] = [];
    const segs: [number, number][] = [
      [SEAWALL_MIN_X + 0.4, PIER.minX - 0.1],
      [PIER.maxX + 0.1, SEAWALL_MAX_X - 1],
    ];
    for (const [a, b] of segs) {
      for (const y of [COPING_TOP + 0.95, COPING_TOP + 0.55]) {
        out.push({ p: [(a + b) / 2, y, SEAWALL_Z + 0.25], s: [b - a, 0.07, 0.07] });
      }
    }
    // Pier side rails
    const len = PIER.endZ + 0.15 - SEAWALL_Z;
    for (const x of [PIER.minX + 0.1, PIER.maxX - 0.1]) {
      for (const y of [1.0, 0.6]) {
        out.push({ p: [x, y, SEAWALL_Z + len / 2], s: [0.08, 0.07, len] });
      }
    }
    for (const y of [1.0, 0.6]) {
      out.push({ p: [(PIER.minX + PIER.maxX) / 2, y, PIER.endZ + 0.15], s: [PIER.maxX - PIER.minX, 0.07, 0.08] });
    }
    return out;
  }, []);

  const lamps = useMemo<PropPlacement[]>(() => {
    const out: PropPlacement[] = [];
    for (let x = -9; x <= 40; x += 12.5) {
      if (Math.abs(x - (PIER.minX + PIER.maxX) / 2) < 3) continue;
      out.push({ position: [x, 0.08, PROM_MIN_Z + 0.5] });
    }
    out.push({ position: [PIER.minX + 0.45, 0.15, PIER.endZ - 0.6] });
    out.push({ position: [PIER.minX + 0.45, 0.15, 41] });
    return out;
  }, []);

  const benches = useMemo<PropPlacement[]>(
    () => [
      { position: [-6.5, 0.08, 31.6] },
      { position: [3.5, 0.08, 31.6] },
      { position: [9.5, 0.08, 31.6] },
      { position: [27.5, 0.08, 31.6] },
      { position: [34, 0.08, 31.6] },
      { position: [PIER.maxX - 0.55, 0.15, 47], rotationY: -Math.PI / 2 },
    ],
    []
  );

  const bollards = useMemo<InstanceSpec[]>(
    () => [
      { p: [PIER.minX + 0.35, 0.35, 38.5], s: [0.26, 0.4, 0.26] },
      { p: [PIER.minX + 0.35, 0.35, 44], s: [0.26, 0.4, 0.26] },
      { p: [PIER.maxX - 0.35, 0.35, 44.5], s: [0.26, 0.4, 0.26] },
      { p: [PIER.maxX - 0.35, 0.35, 50], s: [0.26, 0.4, 0.26] },
    ],
    []
  );

  return (
    <group>
      {/* Seawall: pale coping on a dark stone face dropping into the sea */}
      {(
        [
          [SEAWALL_MIN_X, PIER.minX],
          [PIER.maxX, SEAWALL_MAX_X],
        ] as const
      ).map(([a, b]) => (
        <mesh key={a} position={[(a + b) / 2, COPING_TOP / 2, SEAWALL_Z + 0.3]} castShadow receiveShadow>
          <boxGeometry args={[b - a, COPING_TOP, 0.9]} />
          <primitive object={mat.coping} attach="material" />
        </mesh>
      ))}
      <mesh position={[(SEAWALL_MIN_X + SEAWALL_MAX_X) / 2, -1.6, SEAWALL_Z + 0.35]} receiveShadow>
        <boxGeometry args={[deckLen, 3.2, 0.8]} />
        <primitive object={mat.wallStone} attach="material" />
      </mesh>

      {/* Boardwalk deck */}
      <mesh position={[(SEAWALL_MIN_X + SEAWALL_MAX_X) / 2, -0.06, (PROM_MIN_Z + SEAWALL_Z) / 2]} receiveShadow>
        <boxGeometry args={[deckLen, 0.28, SEAWALL_Z - PROM_MIN_Z]} />
        <meshStandardMaterial map={deckTex} color="#e7d3b5" roughness={0.9} />
      </mesh>
      {/* Paved edge between lawn and boardwalk */}
      <mesh position={[(SEAWALL_MIN_X + SEAWALL_MAX_X) / 2, 0.06, PROM_MIN_Z - 0.15]} receiveShadow>
        <boxGeometry args={[deckLen, 0.12, 0.35]} />
        <primitive object={mat.coping} attach="material" />
      </mesh>

      {/* Steps from the boardwalk down to the beach */}
      {[0, 1].map((i) => (
        <mesh key={i} position={[SEAWALL_MIN_X - 0.35 - i * 0.6, -0.08 - i * 0.12, 30.6]} receiveShadow castShadow>
          <boxGeometry args={[0.6, 0.24, 4]} />
          <primitive object={mat.coping} attach="material" />
        </mesh>
      ))}

      {/* Pier */}
      <mesh
        position={[(PIER.minX + PIER.maxX) / 2, 0.04, (PIER.startZ + PIER.endZ + 0.3) / 2]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[PIER.maxX - PIER.minX, 0.22, PIER.endZ + 0.3 - PIER.startZ]} />
        <meshStandardMaterial map={pierTex} color="#d8c2a0" roughness={0.9} />
      </mesh>
      <Instanced geometry={unitCyl} material={mat.piling} items={pilings} />
      <Instanced geometry={unitCyl} material={mat.navy} items={railPosts} />
      <Instanced geometry={unitBox} material={mat.railPaint} items={rails} />
      <Instanced geometry={unitCyl} material={mat.navy} items={bollards} />

      {/* Life ring on the pier */}
      <mesh position={[PIER.maxX - 0.05, 0.75, 39]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <torusGeometry args={[0.32, 0.09, 8, 18]} />
        <primitive object={mat.lifeRing} attach="material" />
      </mesh>

      <InstancedGlb model="lamp-post" placements={lamps} />
      <InstancedGlb model="bench" placements={benches} />
    </group>
  );
}

// ---------------------------------------------------------------- dune path + rope fence

function DunePath() {
  const tex = useRepeatingTexture('./textures/wood-floor.jpg', [1, 6]);
  const z0 = DUNES.minZ - 1;
  const z1 = 33.5;
  const w = DUNE_PATH.maxX - DUNE_PATH.minX;

  const fence = useMemo(() => {
    const posts: InstanceSpec[] = [];
    const ropes: InstanceSpec[] = [];
    for (const x of [DUNE_PATH.minX - 0.25, DUNE_PATH.maxX + 0.25]) {
      for (let z = z0 + 0.5; z <= z1 - 3; z += 2.5) {
        posts.push({ p: [x, 0.45, z], s: [0.12, 0.9, 0.12] });
      }
      const len = z1 - 3 - (z0 + 0.5);
      ropes.push({ p: [x, 0.75, z0 + 0.5 + len / 2], s: [0.04, 0.04, len] });
    }
    return { posts, ropes };
  }, [z0]);

  return (
    <group>
      <mesh position={[(DUNE_PATH.minX + DUNE_PATH.maxX) / 2, 0.06, (z0 + z1) / 2]} receiveShadow castShadow>
        <boxGeometry args={[w, 0.12, z1 - z0]} />
        <meshStandardMaterial map={tex} color="#d9c2a0" roughness={0.95} />
      </mesh>
      <Instanced geometry={unitCyl} material={mat.piling} items={fence.posts} />
      <Instanced geometry={unitBox} material={mat.rope} items={fence.ropes} castShadow={false} />
    </group>
  );
}

// ---------------------------------------------------------------- rocks

function Rocks() {
  const items = useMemo<InstanceSpec[]>(() => {
    const rng = makeRng(4242);
    const out: InstanceSpec[] = [];
    const grey = () => {
      const v = 0.5 + rng() * 0.22;
      return new THREE.Color(v, v * 1.01, v * 1.03);
    };
    const push = (x: number, z: number, size: number, y?: number) => {
      const s = size * (0.7 + rng() * 0.6);
      out.push({
        p: [x, (y ?? heightAt(x, z)) + s * 0.15, z],
        r: [rng() * 3, rng() * 6.28, rng() * 3],
        s: [s * (1 + rng() * 0.5), s * (0.55 + rng() * 0.35), s * (1 + rng() * 0.4)],
        c: grey(),
      });
    };
    // Groyne between beach and seawall
    for (let z = SEAWALL_Z - 1; z < 46; z += 1.1) {
      push(SEAWALL_MIN_X - 0.6 + (rng() - 0.5) * 0.8, z, 1.0, WATER_Y - 0.1 + Math.max(0, 40 - z) * 0.03);
    }
    // Riprap along the foot of the seawall
    for (let x = SEAWALL_MIN_X; x < SEAWALL_MAX_X; x += 1.7) {
      if (x > PIER.minX - 1 && x < PIER.maxX + 1) continue;
      if (rng() < 0.45) push(x + rng(), SEAWALL_Z + 1.1 + rng() * 0.8, 0.7, WATER_Y - 0.25);
    }
    // Rocky coast of both headlands
    for (let x = -110; x < 110; x += 1.6) {
      const onHeadland = x < -40 || x > SEAWALL_MAX_X - 4;
      if (!onHeadland) continue;
      const sz = shoreZ(x);
      if (rng() < 0.75) push(x + rng(), sz - 0.5 - rng() * 2.5, 1.1 + rng() * 0.8);
      if (rng() < 0.4) push(x + rng(), sz + 0.6 + rng(), 0.9, WATER_Y - 0.2);
    }
    // Boulders at the end of the walkable promenade and beach
    for (let i = 0; i < 6; i++) push(WALK_BOUNDS.maxX + 0.8 + rng() * 2.5, 29 + rng() * 4, 1.2);
    for (let i = 0; i < 7; i++) push(WALK_BOUNDS.minX - 0.8 - rng() * 2.5, 31 + rng() * 8, 1.3);
    return out;
  }, []);
  return <Instanced geometry={rockGeo} material={mat.rock} items={items} />;
}

// ---------------------------------------------------------------- boats

type BoatKind = 'motor' | 'fishing' | 'sail' | 'row';

function hullGeometry(length: number, beam: number, height: number) {
  const L = length / 2;
  const B = beam / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-B, -L);
  shape.lineTo(B, -L);
  shape.lineTo(B, L * 0.25);
  shape.quadraticCurveTo(B * 0.9, L * 0.8, 0, L);
  shape.quadraticCurveTo(-B * 0.9, L * 0.8, -B, L * 0.25);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 1,
    curveSegments: 6,
  });
  // Extrusion runs along +Z; stand it up so it runs along +Y, bow towards -Z.
  geo.rotateX(-Math.PI / 2);
  return geo;
}

const HULLS = {
  motor: { top: hullGeometry(5.2, 2.0, 0.55), bottom: hullGeometry(4.8, 1.7, 0.4) },
  fishing: { top: hullGeometry(7.5, 2.7, 0.75), bottom: hullGeometry(7, 2.3, 0.5) },
  sail: { top: hullGeometry(6.4, 2.1, 0.5), bottom: hullGeometry(5.8, 1.7, 0.4) },
  row: { top: hullGeometry(3.2, 1.2, 0.35), bottom: hullGeometry(3.0, 1.0, 0.2) },
};

const sailGeo = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0, 6.2);
  s.lineTo(-2.8, 0.2);
  s.closePath();
  const g = new THREE.ShapeGeometry(s);
  g.rotateY(Math.PI / 2);
  return g;
})();

const sailMat = new THREE.MeshStandardMaterial({ color: '#fffdf5', roughness: 0.7, side: THREE.DoubleSide });
const antifoul = new THREE.MeshStandardMaterial({ color: '#7f1d1d', roughness: 0.8 });

function Boat({
  kind,
  color,
  position,
  rotationY,
  phase,
  floating = true,
}: {
  kind: BoatKind;
  color: string;
  position: [number, number, number];
  rotationY: number;
  phase: number;
  floating?: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const hull = HULLS[kind];
  const topMat = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.5 }), [color]);

  useFrame(({ clock }) => {
    if (!floating || !ref.current) return;
    const t = clock.elapsedTime + phase;
    ref.current.position.y = position[1] + Math.sin(t * 1.1) * 0.08;
    ref.current.rotation.z = Math.sin(t * 0.9) * 0.035;
    ref.current.rotation.x = Math.sin(t * 0.7 + 1) * 0.025;
  });

  const topH = kind === 'fishing' ? 0.75 : kind === 'row' ? 0.35 : 0.55;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group ref={ref}>
        <mesh geometry={hull.bottom} material={floating ? antifoul : topMat} position={[0, -0.35, 0]} castShadow />
        <mesh geometry={hull.top} material={topMat} position={[0, 0, 0]} castShadow receiveShadow />
        {/* Gunwale trim */}
        <mesh geometry={hull.top} material={mat.white} position={[0, topH - 0.02, 0]} scale={[1.02, 0.12, 1.02]} />

        {kind === 'motor' && (
          <>
            <mesh position={[0, topH + 0.45, 0.3]} castShadow>
              <boxGeometry args={[1.5, 0.8, 1.6]} />
              <primitive object={mat.white} attach="material" />
            </mesh>
            <mesh position={[0, topH + 0.6, -0.55]} rotation={[-0.5, 0, 0]}>
              <boxGeometry args={[1.4, 0.5, 0.06]} />
              <meshStandardMaterial color="#7dd3fc" roughness={0.15} metalness={0.3} />
            </mesh>
            <mesh position={[0, topH + 0.2, 2.5]} castShadow>
              <boxGeometry args={[0.4, 0.8, 0.4]} />
              <primitive object={mat.navy} attach="material" />
            </mesh>
          </>
        )}
        {kind === 'fishing' && (
          <>
            <mesh position={[0, topH + 0.85, -0.9]} castShadow>
              <boxGeometry args={[1.9, 1.7, 2.2]} />
              <primitive object={mat.white} attach="material" />
            </mesh>
            <mesh position={[0, topH + 1.8, -0.9]} castShadow>
              <boxGeometry args={[2.1, 0.15, 2.5]} />
              <primitive object={mat.darkRoof} attach="material" />
            </mesh>
            <mesh position={[0, topH + 1.0, -2.02]}>
              <boxGeometry args={[1.6, 0.6, 0.05]} />
              <meshStandardMaterial color="#7dd3fc" roughness={0.15} metalness={0.3} />
            </mesh>
            <mesh position={[0, topH + 2.6, -0.4]} castShadow>
              <cylinderGeometry args={[0.06, 0.06, 1.8, 6]} />
              <primitive object={mat.navy} attach="material" />
            </mesh>
            {/* Lobster traps on the stern deck */}
            {[-0.55, 0.55].map((x) => (
              <mesh key={x} position={[x, topH + 0.25, 2.1]} castShadow>
                <boxGeometry args={[0.8, 0.5, 0.6]} />
                <meshStandardMaterial color={x < 0 ? '#facc15' : '#16a34a'} roughness={0.8} />
              </mesh>
            ))}
          </>
        )}
        {kind === 'sail' && (
          <>
            <mesh position={[0, topH + 3.6, -0.6]} castShadow>
              <cylinderGeometry args={[0.06, 0.07, 7.2, 6]} />
              <primitive object={mat.white} attach="material" />
            </mesh>
            <mesh geometry={sailGeo} material={sailMat} position={[0, topH + 0.5, -0.5]} castShadow />
            <mesh position={[0, topH + 0.25, 1.2]} castShadow>
              <boxGeometry args={[1.2, 0.5, 1.6]} />
              <primitive object={mat.white} attach="material" />
            </mesh>
          </>
        )}
        {kind === 'row' && (
          <mesh position={[0, 0.3, 0]}>
            <boxGeometry args={[1.0, 0.06, 0.3]} />
            <primitive object={mat.piling} attach="material" />
          </mesh>
        )}
      </group>
    </group>
  );
}

// ---------------------------------------------------------------- lighthouse

function Lighthouse() {
  const [lx, lz] = LIGHTHOUSE_XZ;
  const baseY = heightAt(lx, lz) - 0.3;
  const lampRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (lampRef.current) lampRef.current.rotation.y = clock.elapsedTime * 0.8;
  });
  const bands = [0, 1, 2, 3, 4, 5];
  const bandH = 2.1;
  return (
    <group position={[lx, baseY, lz]}>
      {/* Rock plinth */}
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.2, 3.8, 1.2, 10]} />
        <primitive object={mat.coping} attach="material" />
      </mesh>
      {bands.map((i) => {
        const r0 = 1.9 - i * 0.16;
        const r1 = r0 - 0.16;
        return (
          <mesh key={i} position={[0, 0.9 + bandH * (i + 0.5), 0]} castShadow>
            <cylinderGeometry args={[r1, r0, bandH, 14]} />
            <primitive object={i % 2 === 0 ? mat.white : mat.red} attach="material" />
          </mesh>
        );
      })}
      {/* Gallery */}
      <mesh position={[0, 0.9 + bandH * 6 + 0.1, 0]} castShadow>
        <cylinderGeometry args={[1.5, 1.4, 0.25, 14]} />
        <primitive object={mat.navy} attach="material" />
      </mesh>
      {/* Lantern room */}
      <mesh position={[0, 0.9 + bandH * 6 + 0.95, 0]}>
        <cylinderGeometry args={[0.85, 0.85, 1.4, 10]} />
        <primitive object={mat.glass} attach="material" />
      </mesh>
      <mesh ref={lampRef} position={[0, 0.9 + bandH * 6 + 0.95, 0]}>
        <boxGeometry args={[1.9, 0.35, 0.35]} />
        <meshBasicMaterial color="#fffbe6" />
      </mesh>
      <mesh position={[0, 0.9 + bandH * 6 + 2.05, 0]} castShadow>
        <coneGeometry args={[1.1, 1.0, 10]} />
        <primitive object={mat.red} attach="material" />
      </mesh>
      {/* Keeper's cottage */}
      <group position={[-5.5, 0, -3]} rotation={[0, 0.4, 0]}>
        <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[5, 3.2, 4]} />
          <primitive object={mat.white} attach="material" />
        </mesh>
        <mesh geometry={cottageRoof} material={mat.red} position={[0, 3.2, 0]} castShadow />
      </group>
    </group>
  );
}

// ---------------------------------------------------------------- gulls

const gullGeo = (() => {
  const g = new THREE.BufferGeometry();
  // Two wing triangles meeting at the body; tips sit above the body so
  // flipping scale.y flaps them.
  const v = new Float32Array([
    -0.7, 0.22, 0, 0, 0, 0.18, 0, 0, -0.16,
    0.7, 0.22, 0, 0, 0, -0.16, 0, 0, 0.18,
  ]);
  g.setAttribute('position', new THREE.BufferAttribute(v, 3));
  g.computeVertexNormals();
  return g;
})();
const gullMat = new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide, roughness: 0.7 });

const GULLS = Array.from({ length: 8 }, (_, i) => {
  const rng = makeRng(900 + i);
  return {
    cx: -30 + rng() * 70,
    cz: 36 + rng() * 30,
    r: 6 + rng() * 10,
    y: 9 + rng() * 7,
    speed: (0.18 + rng() * 0.15) * (rng() < 0.5 ? 1 : -1),
    phase: rng() * Math.PI * 2,
    flap: 5 + rng() * 3,
  };
});

function Gulls() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = clock.elapsedTime;
    GULLS.forEach((g, i) => {
      const a = g.phase + t * g.speed;
      tmp.position.set(g.cx + Math.cos(a) * g.r, g.y + Math.sin(t * 0.5 + g.phase) * 0.8, g.cz + Math.sin(a) * g.r);
      // Face along the circle's tangent, banked slightly into the turn.
      tmp.rotation.set(0, -a + (g.speed > 0 ? 0 : Math.PI), (g.speed > 0 ? 0.25 : -0.25));
      // Glide most of the time, flap in bursts.
      const burst = Math.sin(t * 0.6 + g.phase) > 0.2 ? 1 : 0.15;
      tmp.scale.set(1, 0.25 + 0.75 * Math.sin(t * g.flap + g.phase) * burst, 1);
      tmp.updateMatrix();
      mesh.setMatrixAt(i, tmp.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh
      ref={ref}
      args={[gullGeo, gullMat, GULLS.length]}
      frustumCulled={false}
      castShadow={false}
    />
  );
}

// ---------------------------------------------------------------- distant islands

function Islands() {
  const islandMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#6e8f5e', roughness: 1, flatShading: true }),
    []
  );
  const pines = useMemo<PropPlacement[]>(() => {
    const rng = makeRng(77);
    const out: PropPlacement[] = [];
    for (const [cx, cz, r] of [
      [-38, 128, 14],
      [24, 150, 20],
    ] as const) {
      for (let i = 0; i < 10; i++) {
        const a = rng() * Math.PI * 2;
        const d = Math.sqrt(rng()) * r * 0.55;
        out.push({
          position: [cx + Math.cos(a) * d, 1.6 + (1 - d / r) * 2, cz + Math.sin(a) * d * 0.6],
          rotationY: rng() * 6.28,
          scale: 1.2 + rng() * 0.8,
        });
      }
    }
    return out;
  }, []);
  return (
    <group>
      <mesh position={[-38, WATER_Y - 2, 128]} scale={[14, 5.5, 8]} material={islandMat}>
        <sphereGeometry args={[1, 10, 6]} />
      </mesh>
      <mesh position={[24, WATER_Y - 3, 150]} scale={[20, 7.5, 11]} material={islandMat}>
        <sphereGeometry args={[1, 12, 6]} />
      </mesh>
      <InstancedGlb model="tree-pine" placements={pines} castShadow={false} receiveShadow={false} />
    </group>
  );
}

// ---------------------------------------------------------------- harbour root

export function Harbour() {
  return (
    <group>
      <Promenade />
      <DunePath />
      <Rocks />
      <Lighthouse />
      <Gulls />
      <Islands />

      {/* Moored at the pier */}
      <Boat kind="motor" color="#0ea5e9" position={[PIER.minX - 1.7, WATER_Y + 0.25, 41]} rotationY={0.04} phase={0} />
      <Boat kind="fishing" color="#2563eb" position={[PIER.maxX + 2.2, WATER_Y + 0.3, 46.5]} rotationY={Math.PI - 0.05} phase={1.7} />
      <Boat kind="motor" color="#ef4444" position={[PIER.maxX + 1.8, WATER_Y + 0.25, 37.5]} rotationY={Math.PI + 0.06} phase={3.1} />
      {/* Out in the bay */}
      <Boat kind="sail" color="#f8fafc" position={[-6, WATER_Y + 0.2, 66]} rotationY={0.9} phase={2.2} />
      <Boat kind="fishing" color="#16a34a" position={[44, WATER_Y + 0.3, 98]} rotationY={-0.6} phase={0.6} />
      <Boat kind="sail" color="#fde68a" position={[-48, WATER_Y + 0.2, 104]} rotationY={2.2} phase={4.4} />
      {/* A rowboat pulled up on the beach */}
      <Boat
        kind="row"
        color="#f59e0b"
        position={[-21, heightAt(-21, 35.5) + 0.25, 35.5]}
        rotationY={0.5}
        phase={0}
        floating={false}
      />
      <Boat kind="row" color="#0ea5e9" position={[PIER.minX - 1.3, WATER_Y + 0.15, 48.5]} rotationY={0.1} phase={5} />

      {/* Shallow sand bar glow line marking where beach becomes water */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(SEAWALL_MIN_X - 46) / 2, WATER_Y + 0.02, BEACH_WATERLINE_Z + 1.5]}>
        <planeGeometry args={[33, 3]} />
        <meshBasicMaterial color="#9ee6e0" transparent opacity={0.25} depthWrite={false} />
      </mesh>
    </group>
  );
}
