import { useEffect, useMemo, useRef, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { BULLETIN_BOARD_ID, CASUAL_STUDENTS } from '../data/casualStudents';
import { useGameStore } from '../store/gameStore';
import type { CampusId, CasualStudentData } from '../types/game';
import { WorldSign } from '../ui/WorldSign';
import { NearHtml } from './cc/NearHtml';
import { POND, TRACK } from './uni/layout';

const NPC_MODEL_URL = './models/npc-base.glb';

interface Appearance {
  skinColor: string;
  outfitColor: string;
  pantsColor: string;
  hairColor: string;
  accentColor: string;
  hasGlasses?: boolean;
}

function ClonedStudentMesh({ look }: { look: Appearance }) {
  const { scene } = useGLTF(NPC_MODEL_URL);

  const { clonedScene, clonedMaterials } = useMemo(() => {
    const clone = scene.clone(true);
    const createdMaterials: THREE.Material[] = [];

    const colorMap: Record<string, string> = {
      Skin: look.skinColor,
      Outfit: look.outfitColor,
      Pants: look.pantsColor,
      Hair: look.hairColor,
      Accent: look.accentColor,
    };

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        if (mesh.name.toLowerCase().includes('glasses')) {
          mesh.visible = Boolean(look.hasGlasses);
        }

        const applyRecolor = (mat: THREE.Material): THREE.Material => {
          const matClone = mat.clone();
          createdMaterials.push(matClone);
          const matchedKey = Object.keys(colorMap).find(
            (key) => matClone.name === key || matClone.name.startsWith(`${key}.`)
          );
          if (matchedKey && 'color' in matClone) {
            (matClone as THREE.MeshStandardMaterial).color.set(colorMap[matchedKey]);
          }
          return matClone;
        };

        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map(applyRecolor);
        } else if (mesh.material) {
          mesh.material = applyRecolor(mesh.material);
        }
      }
    });

    return { clonedScene: clone, clonedMaterials: createdMaterials };
  }, [
    scene,
    look.skinColor,
    look.outfitColor,
    look.pantsColor,
    look.hairColor,
    look.accentColor,
    look.hasGlasses,
  ]);

  useEffect(() => {
    return () => {
      clonedMaterials.forEach((m) => m.dispose());
    };
  }, [clonedMaterials]);

  return <primitive object={clonedScene} />;
}

function CasualStudentActor({
  student,
  phaseOffset,
}: {
  student: CasualStudentData;
  phaseOffset: number;
}) {
  const openCasual = useGameStore((s) => s.openCasual);
  const talkedCasualIds = useGameStore((s) => s.talkedCasualIds);
  const [hovered, setHovered] = useState(false);

  const bodyRef = useRef<THREE.Group>(null);
  const hasTalked = talkedCasualIds.includes(student.id);

  useEffect(() => {
    if (hovered) document.body.style.cursor = 'pointer';
    return () => {
      if (hovered) document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (bodyRef.current) {
      const breathe = 1 + Math.sin(t * 2.0 + phaseOffset) * 0.012;
      bodyRef.current.scale.set(1, breathe, 1);
      bodyRef.current.position.y = Math.sin(t * 1.45 + phaseOffset) * 0.016;
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    openCasual(student.id);
  };

  return (
    <group position={student.position} rotation={[0, student.rotationY, 0]}>
      <group ref={bodyRef}>
        <ClonedStudentMesh look={student} />
      </group>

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
  look: Appearance;
}> = [
  {
    id: 'jogger-1',
    radius: 7.3,
    speed: 4.1,
    startOffset: 0,
    look: {
      skinColor: '#e0ac69',
      outfitColor: '#ef4444',
      pantsColor: '#111827',
      hairColor: '#27272a',
      accentColor: '#fca5a5',
    },
  },
  {
    id: 'jogger-2',
    radius: 8.7,
    speed: 3.55,
    startOffset: 44,
    look: {
      skinColor: '#8d5524',
      outfitColor: '#0ea5e9',
      pantsColor: '#1e293b',
      hairColor: '#09090b',
      accentColor: '#7dd3fc',
    },
  },
];

function TrackJoggers() {
  const groupRefs = useRef<Array<THREE.Group | null>>([null, null]);
  const bodyRefs = useRef<Array<THREE.Group | null>>([null, null]);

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
      const body = bodyRefs.current[i];
      if (body) {
        const stride = t * 11.5 + i * 2.1;
        body.position.y = Math.abs(Math.sin(stride)) * 0.13;
        body.rotation.x = 0.09; // slight athletic forward lean
        body.rotation.z = Math.sin(stride) * 0.045;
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
          <group
            ref={(el) => {
              bodyRefs.current[idx] = el;
            }}
          >
            <ClonedStudentMesh look={j.look} />
          </group>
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

export function CampusLife({ campus }: { campus: CampusId }) {
  const students = useMemo(
    () => CASUAL_STUDENTS.filter((s) => s.campus === campus),
    [campus]
  );

  return (
    <group>
      {students.map((student, idx) => (
        <CasualStudentActor key={student.id} student={student} phaseOffset={idx * 1.37} />
      ))}

      {campus === 'university' && (
        <>
          <TrackJoggers />
          <PondDucks />
          <CampusNoticeboard />
        </>
      )}
    </group>
  );
}
