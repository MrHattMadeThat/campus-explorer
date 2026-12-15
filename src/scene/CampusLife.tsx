import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { BULLETIN_BOARD_ID, CASUAL_STUDENTS, CC_BULLETIN_BOARD_ID } from '../data/casualStudents';
import { useGameStore } from '../store/gameStore';
import type { CampusId, CasualStudentData } from '../types/game';
import { WorldSign } from '../ui/WorldSign';
import { CastCharacter } from './CastCharacter';
import { NearHtml } from './cc/NearHtml';
import { POND, TRACK } from './uni/layout';

const CASUAL_STUDENT_MODELS = [
  'ped_kid_a',
  'char_pilot',
  'ped_adult_a',
  'ped_adult_b',
  'ped_adult_c',
] as const;

function CasualStudentActor({
  student,
  castModel,
  phaseOffset,
}: {
  student: CasualStudentData;
  castModel: string;
  phaseOffset: number;
}) {
  const openCasual = useGameStore((s) => s.openCasual);
  const talkedCasualIds = useGameStore((s) => s.talkedCasualIds);
  const [hovered, setHovered] = useState(false);

  const hasTalked = talkedCasualIds.includes(student.id);

  useEffect(() => {
    if (hovered) document.body.style.cursor = 'pointer';
    return () => {
      if (hovered) document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    openCasual(student.id);
  };

  return (
    <group position={student.position} rotation={[0, student.rotationY, 0]}>
      <CastCharacter
        model={castModel}
        outfitTint={student.outfitColor}
        skinColor={student.skinColor}
        hairColor={student.hairColor}
        pantsColor={student.pantsColor}
        accentColor={student.accentColor}
        scale={castModel === 'ped_kid_a' ? 1.1 : 1}
        phaseOffset={phaseOffset}
      />

      {/* Forgiving invisible click hitbox */}
      <mesh
        position={[0, 0.95, 0]}
        onClick={handleClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
        }}
      >
        <cylinderGeometry args={[0.55, 0.55, 1.9, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Subtle floor interaction ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <ringGeometry args={[0.46, 0.62, 24]} />
        <meshBasicMaterial
          color={hovered ? '#fde047' : hasTalked ? '#34d399' : '#e7b54a'}
          transparent
          opacity={hovered ? 0.8 : 0.36}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Friendly compact floating nametag */}
      <NearHtml position={[0, 2.22, 0]} maxDistance={24} distanceFactor={10}>
        <WorldSign
          size="sm"
          tone={student.campus === 'university' ? 'uni' : 'cc'}
          icon={hasTalked ? '✓' : '💬'}
          title={student.name}
          subtitle={student.majorOrYear}
          hovered={hovered}
        />
      </NearHtml>
    </group>
  );
}

/** Compute (x, z, yaw) along the running track stadium oval for a given lap distance s. */
function sampleTrackOval(s: number, radius: number): { x: number; z: number; yaw: number } {
  const straight = TRACK.halfLen * 2;
  const arc = Math.PI * radius;
  const perimeter = 2 * straight + 2 * arc;
  const d = ((s % perimeter) + perimeter) % perimeter;

  if (d < straight) {
    // East straight going north (-Z)
    const x = TRACK.cx + radius;
    const z = TRACK.cz + TRACK.halfLen - d;
    return { x, z, yaw: Math.PI };
  }
  if (d < straight + arc) {
    // North semicircle curving from east (+X) to west (-X)
    const theta = (d - straight) / radius; // 0 .. PI
    const x = TRACK.cx + Math.cos(theta) * radius;
    const z = TRACK.cz - TRACK.halfLen - Math.sin(theta) * radius;
    const dx = -Math.sin(theta);
    const dz = -Math.cos(theta);
    return { x, z, yaw: Math.atan2(dx, dz) };
  }
  if (d < 2 * straight + arc) {
    // West straight going south (+Z)
    const u = d - (straight + arc);
    const x = TRACK.cx - radius;
    const z = TRACK.cz - TRACK.halfLen + u;
    return { x, z, yaw: 0 };
  }
  // South semicircle curving from west (-X) to east (+X)
  const theta = (d - (2 * straight + arc)) / radius; // 0 .. PI
  const x = TRACK.cx - Math.cos(theta) * radius;
  const z = TRACK.cz + TRACK.halfLen + Math.sin(theta) * radius;
  const dx = Math.sin(theta);
  const dz = Math.cos(theta);
  return { x, z, yaw: Math.atan2(dx, dz) };
}

const JOGGERS: Array<{
  id: string;
  radius: number;
  speed: number;
  startOffset: number;
  castModel: string;
  outfitColor: string;
}> = [
  {
    id: 'jogger-1',
    radius: 7.3,
    speed: 4.1,
    startOffset: 0,
    castModel: 'char_pilot',
    outfitColor: '#ef4444',
  },
  {
    id: 'jogger-2',
    radius: 8.7,
    speed: 3.55,
    startOffset: 44,
    castModel: 'ped_adult_b',
    outfitColor: '#0ea5e9',
  },
];

function TrackJoggers() {
  const groupRefs = useRef<Array<THREE.Group | null>>([null, null]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    for (let i = 0; i < JOGGERS.length; i++) {
      const j = JOGGERS[i];
      const { x, z, yaw } = sampleTrackOval(j.startOffset + t * j.speed, j.radius);
      const group = groupRefs.current[i];
      if (group) {
        group.position.set(x, 0, z);
        group.rotation.y = yaw;
      }
    }
  });

  return (
    <group>
      {JOGGERS.map((j, idx) => (
        <group
          key={j.id}
          ref={(el) => {
            groupRefs.current[idx] = el;
          }}
        >
          <CastCharacter
            model={j.castModel}
            outfitTint={j.outfitColor}
            walking
            phaseOffset={idx * 2.1 + 0.5}
          />
        </group>
      ))}
    </group>
  );
}

const DUCK_CONFIGS = [
  { id: 'duck-1', speed: 0.28, phase: 0.0, scaleX: 4.0, scaleZ: 3.2, headColor: '#166534', bodyColor: '#d6d3d1' },
  { id: 'duck-2', speed: 0.24, phase: 2.2, scaleX: 3.4, scaleZ: 2.8, headColor: '#92400e', bodyColor: '#e7e5e4' },
  { id: 'duck-3', speed: 0.31, phase: 4.3, scaleX: 2.8, scaleZ: 3.5, headColor: '#15803d', bodyColor: '#f5f5f4' },
];

function PondDucks() {
  const duckRefs = useRef<Array<THREE.Group | null>>([null, null, null]);
  const wakeRefs = useRef<Array<THREE.Mesh | null>>([null, null, null]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    for (let i = 0; i < DUCK_CONFIGS.length; i++) {
      const d = DUCK_CONFIGS[i];
      const u = t * d.speed + d.phase;
      // Gentle figure-8 / Lissajous glide safely inside the pond ellipse
      const x = POND.cx + Math.sin(u) * d.scaleX;
      const z = POND.cz + Math.sin(u * 2) * (d.scaleZ * 0.55);
      const dx = Math.cos(u) * d.scaleX * d.speed;
      const dz = Math.cos(u * 2) * d.scaleZ * 1.1 * d.speed;
      const yaw = Math.atan2(dx, dz);

      const group = duckRefs.current[i];
      if (group) {
        group.position.set(x, 0.09 + Math.sin(t * 3.2 + d.phase) * 0.018, z);
        group.rotation.y = yaw;
      }
      const wake = wakeRefs.current[i];
      if (wake) {
        const s = 1 + Math.sin(t * 2.8 + d.phase) * 0.16;
        wake.scale.set(s, s, 1);
      }
    }
  });

  return (
    <group>
      {DUCK_CONFIGS.map((d, idx) => (
        <group
          key={d.id}
          ref={(el) => {
            duckRefs.current[idx] = el;
          }}
        >
          {/* Duck body */}
          <mesh position={[0, 0.08, 0]} scale={[0.85, 0.72, 1.25]} castShadow>
            <sphereGeometry args={[0.18, 12, 10]} />
            <meshStandardMaterial color={d.bodyColor} roughness={0.75} />
          </mesh>
          {/* Tail tuft */}
          <mesh position={[0, 0.14, -0.22]} rotation={[0.5, 0, 0]}>
            <coneGeometry args={[0.07, 0.15, 6]} />
            <meshStandardMaterial color={d.bodyColor} roughness={0.75} />
          </mesh>
          {/* Head */}
          <mesh position={[0, 0.25, 0.16]} castShadow>
            <sphereGeometry args={[0.1, 10, 10]} />
            <meshStandardMaterial color={d.headColor} roughness={0.65} />
          </mesh>
          {/* Orange bill */}
          <mesh position={[0, 0.23, 0.27]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.04, 0.11, 6]} />
            <meshStandardMaterial color="#f97316" roughness={0.5} />
          </mesh>
          {/* Tiny white water wake ring */}
          <mesh
            ref={(el) => {
              wakeRefs.current[idx] = el;
            }}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -0.02, -0.08]}
          >
            <ringGeometry args={[0.24, 0.34, 20]} />
            <meshBasicMaterial
              color="#ffffff"
              transparent
              opacity={0.42}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Wooden Campus Club Noticeboard near the Student Center plaza at [-4.8, 0, 44.5]. */
function CampusNoticeboard() {
  const openCasual = useGameStore((s) => s.openCasual);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (hovered) document.body.style.cursor = 'pointer';
    return () => {
      if (hovered) document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  const flyers: Array<{ pos: [number, number, number]; rot: number; size: [number, number]; color: string }> = [
    { pos: [-0.52, 1.56, 0.07], rot: 0.05, size: [0.36, 0.42], color: '#fef08a' },
    { pos: [-0.04, 1.6, 0.07], rot: -0.04, size: [0.38, 0.44], color: '#bae6fd' },
    { pos: [0.48, 1.54, 0.07], rot: 0.07, size: [0.36, 0.4], color: '#fecdd3' },
    { pos: [-0.36, 1.12, 0.07], rot: -0.06, size: [0.42, 0.34], color: '#bbf7d0' },
    { pos: [0.28, 1.1, 0.07], rot: 0.03, size: [0.44, 0.36], color: '#fed7aa' },
  ];

  return (
    <group
      position={[-4.8, 0, 44.5]}
      rotation={[0, 0.32, 0]}
      onClick={(e) => {
        e.stopPropagation();
        openCasual(BULLETIN_BOARD_ID);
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
      {/* Left & right cedar support posts */}
      <mesh position={[-0.96, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.13, 2.1, 0.13]} />
        <meshStandardMaterial color="#5c3a21" roughness={0.85} />
      </mesh>
      <mesh position={[0.96, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.13, 2.1, 0.13]} />
        <meshStandardMaterial color="#5c3a21" roughness={0.85} />
      </mesh>

      {/* Wooden frame & cork backing */}
      <mesh position={[0, 1.38, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.95, 1.24, 0.1]} />
        <meshStandardMaterial color="#6b4226" roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.38, 0.04]}>
        <boxGeometry args={[1.76, 1.06, 0.04]} />
        <meshStandardMaterial color="#b48453" roughness={0.92} />
      </mesh>

      {/* Little gabled wooden rain roof */}
      <mesh position={[0, 2.12, 0.16]} rotation={[0.45, 0, 0]} castShadow>
        <boxGeometry args={[2.22, 0.08, 0.56]} />
        <meshStandardMaterial color="#3b2618" roughness={0.78} />
      </mesh>
      <mesh position={[0, 2.12, -0.16]} rotation={[-0.45, 0, 0]} castShadow>
        <boxGeometry args={[2.22, 0.08, 0.56]} />
        <meshStandardMaterial color="#3b2618" roughness={0.78} />
      </mesh>

      {/* Colorful pinned flyers */}
      {flyers.map((f, i) => (
        <group key={i} position={f.pos} rotation={[0, 0, f.rot]}>
          <mesh>
            <planeGeometry args={f.size} />
            <meshStandardMaterial color={f.color} roughness={0.7} />
          </mesh>
          {/* Red thumbtack */}
          <mesh position={[0, f.size[1] / 2 - 0.04, 0.015]}>
            <sphereGeometry args={[0.025, 8, 8]} />
            <meshStandardMaterial color="#dc2626" roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Ground highlight ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0.65]}>
        <ringGeometry args={[0.55, 0.78, 24]} />
        <meshBasicMaterial
          color={hovered ? '#fde047' : '#e7b54a'}
          transparent
          opacity={hovered ? 0.85 : 0.42}
          side={THREE.DoubleSide}
        />
      </mesh>

      <NearHtml position={[0, 2.55, 0]} maxDistance={26} distanceFactor={11}>
        <WorldSign
          size="sm"
          tone="uni"
          icon="📌"
          title="Campus Noticeboard"
          subtitle="Clubs, Events & Flyers"
          hovered={hovered}
        />
      </NearHtml>
    </group>
  );
}

const SEAGULL_CONFIGS = [
  { id: 'gull-1', cx: 6, cz: 34, rx: 11, rz: 8.5, y: 10.5, speed: 0.34, phase: 0.0, flapSpeed: 4.8 },
  { id: 'gull-2', cx: 16, cz: 38, rx: 10, rz: 7.5, y: 12.2, speed: 0.29, phase: 1.4, flapSpeed: 4.2 },
  { id: 'gull-3', cx: -4, cz: 24, rx: 12, rz: 9.0, y: 11.4, speed: 0.31, phase: 2.7, flapSpeed: 5.1 },
  { id: 'gull-4', cx: 10, cz: 20, rx: 9.5, rz: 7.0, y: 13.4, speed: 0.26, phase: 4.1, flapSpeed: 4.5 },
  { id: 'gull-5', cx: 19, cz: 30, rx: 11.5, rz: 8.0, y: 9.6, speed: 0.37, phase: 5.3, flapSpeed: 5.4 },
];

/** 5 stylized low-poly coastal seagulls gliding lazily above the Harborview harbour & archway. */
function CoastalSeagulls() {
  const gullRefs = useRef<Array<THREE.Group | null>>([]);
  const leftWingRefs = useRef<Array<THREE.Group | null>>([]);
  const rightWingRefs = useRef<Array<THREE.Group | null>>([]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    for (let i = 0; i < SEAGULL_CONFIGS.length; i++) {
      const g = SEAGULL_CONFIGS[i];
      const angle = t * g.speed + g.phase;
      const x = g.cx + Math.cos(angle) * g.rx;
      const z = g.cz + Math.sin(angle) * g.rz;
      const y = g.y + Math.sin(t * 1.1 + g.phase) * 0.45;

      // Tangent velocity for heading
      const dx = -Math.sin(angle) * g.rx * g.speed;
      const dz = Math.cos(angle) * g.rz * g.speed;
      const yaw = Math.atan2(dx, dz);

      const group = gullRefs.current[i];
      if (group) {
        group.position.set(x, y, z);
        group.rotation.set(0, yaw, -0.14);
      }

      // Alternating flap bursts and smooth gliding
      const flapCycle = Math.sin(t * 0.8 + g.phase) > -0.25 ? Math.sin(t * g.flapSpeed + g.phase) * 0.42 : 0.08;
      const lw = leftWingRefs.current[i];
      const rw = rightWingRefs.current[i];
      if (lw) lw.rotation.z = flapCycle;
      if (rw) rw.rotation.z = -flapCycle;
    }
  });

  return (
    <group>
      {SEAGULL_CONFIGS.map((g, idx) => (
        <group
          key={g.id}
          ref={(el) => {
            gullRefs.current[idx] = el;
          }}
        >
          {/* Sleek white gull body */}
          <mesh scale={[0.75, 0.65, 1.8]}>
            <sphereGeometry args={[0.17, 8, 8]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.65} />
          </mesh>
          {/* Head */}
          <mesh position={[0, 0.05, 0.28]}>
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshStandardMaterial color="#ffffff" roughness={0.6} />
          </mesh>
          {/* Yellow-orange beak */}
          <mesh position={[0, 0.03, 0.39]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.03, 0.12, 5]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.5} />
          </mesh>
          {/* Tail fan */}
          <mesh position={[0, 0.02, -0.32]} rotation={[0.12, 0, 0]}>
            <boxGeometry args={[0.18, 0.02, 0.18]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.65} />
          </mesh>

          {/* Left flapping wing with dark tip */}
          <group
            ref={(el) => {
              leftWingRefs.current[idx] = el;
            }}
            position={[-0.08, 0.04, 0.02]}
          >
            <mesh position={[-0.28, 0, 0]} rotation={[0, 0.14, 0]}>
              <boxGeometry args={[0.56, 0.03, 0.22]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.65} />
            </mesh>
            <mesh position={[-0.64, -0.01, -0.05]} rotation={[0, 0.28, -0.08]}>
              <boxGeometry args={[0.26, 0.025, 0.16]} />
              <meshStandardMaterial color="#334155" roughness={0.6} />
            </mesh>
          </group>

          {/* Right flapping wing with dark tip */}
          <group
            ref={(el) => {
              rightWingRefs.current[idx] = el;
            }}
            position={[0.08, 0.04, 0.02]}
          >
            <mesh position={[0.28, 0, 0]} rotation={[0, -0.14, 0]}>
              <boxGeometry args={[0.56, 0.03, 0.22]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.65} />
            </mesh>
            <mesh position={[0.64, -0.01, -0.05]} rotation={[0, -0.28, 0.08]}>
              <boxGeometry args={[0.26, 0.025, 0.16]} />
              <meshStandardMaterial color="#334155" roughness={0.6} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

const KAYAK_CONFIGS: Array<{
  id: string;
  position: [number, number, number];
  yaw: number;
  hullColor: string;
  trimColor: string;
  phase: number;
}> = [
  { id: 'kayak-teal', position: [12.5, -0.68, 39], yaw: 0.42, hullColor: '#0891b2', trimColor: '#67e8f9', phase: 0.0 },
  { id: 'kayak-tangerine', position: [22.5, -0.68, 37], yaw: -0.65, hullColor: '#f97316', trimColor: '#fed7aa', phase: 2.1 },
  { id: 'kayak-yellow', position: [24.5, -0.68, 43], yaw: 1.15, hullColor: '#facc15', trimColor: '#fef08a', phase: 4.0 },
];

/** 3 colorful coastal kayaks bobbing gently on the harbour water near the pier. */
function HarborKayaks() {
  const kayakRefs = useRef<Array<THREE.Group | null>>([]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    for (let i = 0; i < KAYAK_CONFIGS.length; i++) {
      const k = KAYAK_CONFIGS[i];
      const group = kayakRefs.current[i];
      if (!group) continue;
      group.position.y = k.position[1] + Math.sin(t * 1.85 + k.phase) * 0.045;
      group.rotation.z = Math.sin(t * 1.45 + k.phase) * 0.065;
      group.rotation.x = Math.cos(t * 1.15 + k.phase) * 0.03;
    }
  });

  return (
    <group>
      {KAYAK_CONFIGS.map((k, idx) => (
        <group
          key={k.id}
          ref={(el) => {
            kayakRefs.current[idx] = el;
          }}
          position={k.position}
          rotation={[0, k.yaw, 0]}
        >
          {/* Main kayak hull */}
          <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.72, 0.24, 2.2]} />
            <meshStandardMaterial color={k.hullColor} roughness={0.4} />
          </mesh>
          {/* Tapered bow & stern cones */}
          <mesh position={[0, 0.09, 1.48]} rotation={[Math.PI / 2, 0, 0]} scale={[1.15, 1, 0.42]} castShadow>
            <coneGeometry args={[0.31, 0.85, 8]} />
            <meshStandardMaterial color={k.hullColor} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.09, -1.48]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.15, 1, 0.42]} castShadow>
            <coneGeometry args={[0.31, 0.85, 8]} />
            <meshStandardMaterial color={k.hullColor} roughness={0.4} />
          </mesh>
          {/* Bright cockpit rim & dark recessed seat */}
          <mesh position={[0, 0.21, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.75, 1.35, 1]}>
            <torusGeometry args={[0.34, 0.04, 8, 18]} />
            <meshStandardMaterial color={k.trimColor} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <boxGeometry args={[0.46, 0.1, 0.84]} />
            <meshStandardMaterial color="#1e293b" roughness={0.75} />
          </mesh>
          {/* Double-bladed paddle resting across the deck */}
          <group position={[0, 0.25, 0.35]} rotation={[0, 0.22, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.02, 0.02, 1.95, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh position={[-0.98, 0, 0]} rotation={[0.25, 0, 0]}>
              <boxGeometry args={[0.34, 0.02, 0.14]} />
              <meshStandardMaterial color="#0f172a" roughness={0.5} />
            </mesh>
            <mesh position={[0.98, 0, 0]} rotation={[-0.25, 0, 0]}>
              <boxGeometry args={[0.34, 0.02, 0.14]} />
              <meshStandardMaterial color="#0f172a" roughness={0.5} />
            </mesh>
          </group>
          {/* Subtle white harbour ripple ring */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} scale={[0.55, 1.45, 1]}>
            <ringGeometry args={[1.15, 1.32, 24]} />
            <meshBasicMaterial
              color="#e0f2fe"
              transparent
              opacity={0.34}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Coastal-teal & driftwood Harborview Community Noticeboard at [6.5, 0, 14.5]. */
function HarborviewNoticeboard() {
  const openCasual = useGameStore((s) => s.openCasual);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (hovered) document.body.style.cursor = 'pointer';
    return () => {
      if (hovered) document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  const flyers: Array<{ pos: [number, number, number]; rot: number; size: [number, number]; color: string }> = [
    { pos: [-0.52, 1.56, 0.07], rot: -0.05, size: [0.36, 0.42], color: '#cffafe' },
    { pos: [-0.04, 1.6, 0.07], rot: 0.04, size: [0.38, 0.44], color: '#fef08a' },
    { pos: [0.48, 1.54, 0.07], rot: -0.06, size: [0.36, 0.4], color: '#fed7aa' },
    { pos: [-0.36, 1.12, 0.07], rot: 0.05, size: [0.42, 0.34], color: '#bbf7d0' },
    { pos: [0.28, 1.1, 0.07], rot: -0.03, size: [0.44, 0.36], color: '#e0f2fe' },
  ];

  return (
    <group
      position={[6.5, 0, 14.5]}
      rotation={[0, -0.35, 0]}
      onClick={(e) => {
        e.stopPropagation();
        openCasual(CC_BULLETIN_BOARD_ID);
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
      {/* Driftwood support posts */}
      <mesh position={[-0.96, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.13, 2.1, 0.13]} />
        <meshStandardMaterial color="#8c7a6b" roughness={0.88} />
      </mesh>
      <mesh position={[0.96, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.13, 2.1, 0.13]} />
        <meshStandardMaterial color="#8c7a6b" roughness={0.88} />
      </mesh>

      {/* Coastal-teal outer frame & warm sand-cork backing */}
      <mesh position={[0, 1.38, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.95, 1.24, 0.1]} />
        <meshStandardMaterial color="#0e7490" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.38, 0.04]}>
        <boxGeometry args={[1.76, 1.06, 0.04]} />
        <meshStandardMaterial color="#cbb28c" roughness={0.92} />
      </mesh>

      {/* Coastal teal gabled rain roof */}
      <mesh position={[0, 2.12, 0.16]} rotation={[0.45, 0, 0]} castShadow>
        <boxGeometry args={[2.22, 0.08, 0.56]} />
        <meshStandardMaterial color="#155e75" roughness={0.72} />
      </mesh>
      <mesh position={[0, 2.12, -0.16]} rotation={[-0.45, 0, 0]} castShadow>
        <boxGeometry args={[2.22, 0.08, 0.56]} />
        <meshStandardMaterial color="#155e75" roughness={0.72} />
      </mesh>

      {/* Colorful pinned flyers with teal pushpins */}
      {flyers.map((f, i) => (
        <group key={i} position={f.pos} rotation={[0, 0, f.rot]}>
          <mesh>
            <planeGeometry args={f.size} />
            <meshStandardMaterial color={f.color} roughness={0.7} />
          </mesh>
          <mesh position={[0, f.size[1] / 2 - 0.04, 0.015]}>
            <sphereGeometry args={[0.025, 8, 8]} />
            <meshStandardMaterial color="#0891b2" roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Ground highlight ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0.65]}>
        <ringGeometry args={[0.55, 0.78, 24]} />
        <meshBasicMaterial
          color={hovered ? '#fde047' : '#22d3ee'}
          transparent
          opacity={hovered ? 0.85 : 0.45}
          side={THREE.DoubleSide}
        />
      </mesh>

      <NearHtml position={[0, 2.55, 0]} maxDistance={26} distanceFactor={11}>
        <WorldSign
          size="sm"
          tone="cc"
          icon="📌"
          title="Harborview Noticeboard"
          subtitle="Jobs, Tutoring & Events"
          hovered={hovered}
        />
      </NearHtml>
    </group>
  );
}

export function CampusLife({ campus }: { campus: CampusId }) {
  const students = useMemo(
    () => CASUAL_STUDENTS.filter((s) => s.campus === campus && !s.sceneId),
    [campus]
  );

  return (
    <group>
      {students.map((student, idx) => (
        <CasualStudentActor
          key={student.id}
          student={student}
          castModel={CASUAL_STUDENT_MODELS[idx % CASUAL_STUDENT_MODELS.length]}
          phaseOffset={idx * 1.37}
        />
      ))}

      {campus === 'university' && (
        <>
          <TrackJoggers />
          <PondDucks />
          <CampusNoticeboard />
        </>
      )}

      {campus === 'community-college' && (
        <>
          <CoastalSeagulls />
          <HarborKayaks />
          <HarborviewNoticeboard />
        </>
      )}
    </group>
  );
}
