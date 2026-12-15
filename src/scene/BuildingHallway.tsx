import { useEffect, useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { LOCATIONS } from '../data/campuses';
import { CASUAL_STUDENTS } from '../data/casualStudents';
import { useGameStore } from '../store/gameStore';
import type { CasualStudentData, LocationInfo, SceneId } from '../types/game';
import { WorldSign } from '../ui/WorldSign';
import { CastCharacter } from './CastCharacter';
import {
  PlayerController,
  type InteractableTarget,
  type ObstacleBox,
} from './PlayerController';
import { useRepeatingTexture } from './useTextures';

export interface BuildingHallwayProps {
  sceneId: SceneId;
}

interface HallwayTheme {
  floorTex: string;
  wallColor: string;
  wainscotColor: string;
  ceilingColor: string;
  lightTint: string;
  runnerColor: string;
  runnerTrim: string;
  sofaColor: string;
  pillowColor: string;
  isCozyLounge: boolean;
  hasWovenRug: boolean;
}

const HALLWAY_THEMES: Record<string, HallwayTheme> = {
  'uni-student-center': {
    floorTex: './textures/wood-floor.jpg',
    wallColor: '#f8f2e7',
    wainscotColor: '#8c5a35',
    ceilingColor: '#fdfbf7',
    lightTint: '#fff5e4',
    runnerColor: '#991b1b',
    runnerTrim: '#d97706',
    sofaColor: '#b45309',
    pillowColor: '#fef3c7',
    isCozyLounge: true,
    hasWovenRug: true,
  },
  'uni-humanities-hall': {
    floorTex: './textures/wood-floor.jpg',
    wallColor: '#f5efe6',
    wainscotColor: '#6b442b',
    ceilingColor: '#fbf8f2',
    lightTint: '#fff3dc',
    runnerColor: '#4c1d95',
    runnerTrim: '#c4b5fd',
    sofaColor: '#5b21b6',
    pillowColor: '#fde68a',
    isCozyLounge: true,
    hasWovenRug: true,
  },
  'uni-science-hall': {
    floorTex: './textures/lab-tile.jpg',
    wallColor: '#eef8f4',
    wainscotColor: '#0f766e',
    ceilingColor: '#f8fafc',
    lightTint: '#f0fdf4',
    runnerColor: '#047857',
    runnerTrim: '#6ee7b7',
    sofaColor: '#0f766e',
    pillowColor: '#ccfbf1',
    isCozyLounge: false,
    hasWovenRug: false,
  },
  'uni-engineering-hall': {
    floorTex: './textures/lab-tile.jpg',
    wallColor: '#eef2f9',
    wainscotColor: '#334155',
    ceilingColor: '#f8fafc',
    lightTint: '#eff6ff',
    runnerColor: '#1d4ed8',
    runnerTrim: '#93c5fd',
    sofaColor: '#1e40af',
    pillowColor: '#dbeafe',
    isCozyLounge: false,
    hasWovenRug: false,
  },
  'cc-student-center': {
    floorTex: './textures/wood-floor.jpg',
    wallColor: '#f0f9ff',
    wainscotColor: '#0891b2',
    ceilingColor: '#ffffff',
    lightTint: '#f0f9ff',
    runnerColor: '#0891b2',
    runnerTrim: '#67e8f9',
    sofaColor: '#0891b2',
    pillowColor: '#fef3c7',
    isCozyLounge: true,
    hasWovenRug: true,
  },
  'cc-health-hall': {
    floorTex: './textures/lab-tile.jpg',
    wallColor: '#fff5f7',
    wainscotColor: '#be123c',
    ceilingColor: '#ffffff',
    lightTint: '#fff5f5',
    runnerColor: '#e11d48',
    runnerTrim: '#fda4af',
    sofaColor: '#0f766e',
    pillowColor: '#fecdd3',
    isCozyLounge: true,
    hasWovenRug: false,
  },
  'cc-tech-hall': {
    floorTex: './textures/lab-tile.jpg',
    wallColor: '#f1f5f9',
    wainscotColor: '#475569',
    ceilingColor: '#f8fafc',
    lightTint: '#fffbeb',
    runnerColor: '#c2410c',
    runnerTrim: '#fdba74',
    sofaColor: '#334155',
    pillowColor: '#fed7aa',
    isCozyLounge: false,
    hasWovenRug: false,
  },
};

const HALL_H = 4.6;
const CASUAL_MODELS = ['char_pilot', 'ped_adult_a', 'ped_adult_b', 'ped_adult_c', 'ped_kid_a'] as const;

function DoorPulseRing({
  color,
  hovered,
  completed,
}: {
  color: string;
  hovered: boolean;
  completed: boolean;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ringRef.current) return;
    const t = state.clock.getElapsedTime();
    const s = 1 + Math.sin(t * 3.0) * 0.06;
    ringRef.current.scale.set(s, s, 1);
  });

  return (
    <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0.95]}>
      <ringGeometry args={[0.62, 0.88, 28]} />
      <meshBasicMaterial
        color={hovered ? '#fde047' : completed ? '#34d399' : color}
        transparent
        opacity={hovered ? 0.9 : 0.62}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

/** 3D Plush Sofa with seat cushions, back cushions, armrests, legs & throw pillow. */
function CozySofa({
  position,
  rotationY = 0,
  fabricColor,
  pillowColor,
}: {
  position: [number, number, number];
  rotationY?: number;
  fabricColor: string;
  pillowColor: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Four tapered wooden legs */}
      {[
        [-1.08, -0.34],
        [1.08, -0.34],
        [-1.08, 0.34],
        [1.08, 0.34],
      ].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.1, lz]} castShadow>
          <cylinderGeometry args={[0.045, 0.032, 0.2, 8]} />
          <meshStandardMaterial color="#5c3a21" roughness={0.65} />
        </mesh>
      ))}
      {/* Lower wooden frame rail */}
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.38, 0.12, 0.88]} />
        <meshStandardMaterial color="#6b442b" roughness={0.65} />
      </mesh>
      {/* Backrest outer shell */}
      <mesh position={[0, 0.72, -0.35]} castShadow receiveShadow>
        <boxGeometry args={[2.38, 0.84, 0.18]} />
        <meshStandardMaterial color={fabricColor} roughness={0.85} />
      </mesh>
      {/* Left & Right plush armrests */}
      {[-1.08, 1.08].map((ax) => (
        <group key={ax} position={[ax, 0.56, 0.02]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.22, 0.52, 0.88]} />
            <meshStandardMaterial color={fabricColor} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.27, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.86, 10]} />
            <meshStandardMaterial color={fabricColor} roughness={0.85} />
          </mesh>
        </group>
      ))}
      {/* Three plush seat cushions */}
      {[-0.64, 0, 0.64].map((cx, i) => (
        <mesh key={`seat-${i}`} position={[cx, 0.42, 0.06]} castShadow receiveShadow>
          <boxGeometry args={[0.61, 0.22, 0.72]} />
          <meshStandardMaterial color={fabricColor} roughness={0.88} />
        </mesh>
      ))}
      {/* Three plush back cushions */}
      {[-0.64, 0, 0.64].map((cx, i) => (
        <mesh
          key={`back-${i}`}
          position={[cx, 0.76, -0.2]}
          rotation={[-0.14, 0, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.6, 0.46, 0.18]} />
          <meshStandardMaterial color={fabricColor} roughness={0.88} />
        </mesh>
      ))}
      {/* Accent throw pillow */}
      <mesh position={[0.76, 0.64, -0.02]} rotation={[0.15, -0.35, 0.2]} castShadow>
        <boxGeometry args={[0.34, 0.34, 0.12]} />
        <meshStandardMaterial color={pillowColor} roughness={0.9} />
      </mesh>
    </group>
  );
}

/** Low wooden coffee table with a stack of books/magazines. */
function CoffeeTable({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Tabletop */}
      <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.82, 0.06, 1.48]} />
        <meshStandardMaterial color="#8c5a35" roughness={0.55} />
      </mesh>
      {/* Lower magazine shelf */}
      <mesh position={[0, 0.18, 0]} receiveShadow>
        <boxGeometry args={[0.68, 0.04, 1.32]} />
        <meshStandardMaterial color="#6b442b" roughness={0.65} />
      </mesh>
      {/* Four legs */}
      {[
        [-0.34, -0.64],
        [0.34, -0.64],
        [-0.34, 0.64],
        [0.34, 0.64],
      ].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.22, lz]} castShadow>
          <boxGeometry args={[0.06, 0.44, 0.06]} />
          <meshStandardMaterial color="#5c3a21" roughness={0.65} />
        </mesh>
      ))}
      {/* Stack of colorful books/magazines */}
      <mesh position={[-0.06, 0.495, -0.22]} rotation={[0, 0.15, 0]} castShadow>
        <boxGeometry args={[0.28, 0.045, 0.36]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.6} />
      </mesh>
      <mesh position={[-0.04, 0.54, -0.2]} rotation={[0, -0.08, 0]} castShadow>
        <boxGeometry args={[0.25, 0.04, 0.33]} />
        <meshStandardMaterial color="#d97706" roughness={0.6} />
      </mesh>
      <mesh position={[-0.05, 0.578, -0.21]} rotation={[0, 0.24, 0]} castShadow>
        <boxGeometry args={[0.22, 0.032, 0.29]} />
        <meshStandardMaterial color="#059669" roughness={0.6} />
      </mesh>
      {/* Campus brochure magazine */}
      <mesh position={[0.1, 0.482, 0.34]} rotation={[0, -0.25, 0]}>
        <boxGeometry args={[0.24, 0.02, 0.32]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>
    </group>
  );
}

/** Sleek modern slatted bench for STEM/Tech hallways. */
function ModernBench({
  position,
  rotationY = 0,
  accentColor,
}: {
  position: [number, number, number];
  rotationY?: number;
  accentColor: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Steel U-legs */}
      {[-0.95, 0.95].map((lx) => (
        <mesh key={lx} position={[lx, 0.23, 0]} castShadow>
          <boxGeometry args={[0.08, 0.46, 0.62]} />
          <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.35} />
        </mesh>
      ))}
      {/* Horizontal support bar */}
      <mesh position={[0, 0.38, 0]}>
        <boxGeometry args={[2.0, 0.06, 0.22]} />
        <meshStandardMaterial color={accentColor} metalness={0.35} roughness={0.45} />
      </mesh>
      {/* Slatted light-oak seat */}
      {[-0.22, 0, 0.22].map((sz, i) => (
        <mesh key={i} position={[0, 0.46, sz]} castShadow receiveShadow>
          <boxGeometry args={[2.25, 0.06, 0.17]} />
          <meshStandardMaterial color="#d6b48c" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

/** Glass display pedestal with a slowly rotating glowing STEM sculpture inside. */
function GlassDisplayPedestal({
  position,
  accentColor,
}: {
  position: [number, number, number];
  accentColor: string;
}) {
  const artifactRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!artifactRef.current) return;
    const t = state.clock.getElapsedTime();
    artifactRef.current.rotation.y = t * 0.65;
    artifactRef.current.position.y = 1.44 + Math.sin(t * 2.0) * 0.04;
  });

  return (
    <group position={position}>
      {/* Sleek pedestal base */}
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.96, 0.96, 0.96]} />
        <meshStandardMaterial color="#1e293b" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.98, 0]}>
        <boxGeometry args={[0.88, 0.05, 0.88]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.35}
          roughness={0.35}
        />
      </mesh>
      {/* Rotating glowing model inside vitrine */}
      <group ref={artifactRef} position={[0, 1.44, 0]}>
        <mesh castShadow>
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={0.45}
            metalness={0.5}
            roughness={0.25}
          />
        </mesh>
        <mesh rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[0.34, 0.025, 10, 28]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.75} roughness={0.22} />
        </mesh>
        <mesh rotation={[-Math.PI / 3, Math.PI / 4, 0]}>
          <torusGeometry args={[0.34, 0.025, 10, 28]} />
          <meshStandardMaterial color="#facc15" metalness={0.75} roughness={0.22} />
        </mesh>
      </group>
      {/* Clear glass showcase enclosure */}
      <mesh position={[0, 1.48, 0]}>
        <boxGeometry args={[0.92, 0.96, 0.92]} />
        <meshStandardMaterial
          color="#e0f2fe"
          transparent
          opacity={0.22}
          roughness={0.1}
        />
      </mesh>
    </group>
  );
}

/** Potted indoor plant. */
function PottedPlant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Terracotta/ceramic pot */}
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.28, 0.21, 0.56, 14]} />
        <meshStandardMaterial color="#b45309" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.54, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.06, 14]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      {/* Lush foliage cluster */}
      <mesh position={[0, 0.92, 0]} castShadow>
        <dodecahedronGeometry args={[0.36, 0]} />
        <meshStandardMaterial color="#15803d" roughness={0.78} />
      </mesh>
      <mesh position={[0.2, 0.78, 0.14]} castShadow>
        <dodecahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial color="#16a34a" roughness={0.78} />
      </mesh>
      <mesh position={[-0.18, 0.82, -0.14]} castShadow>
        <dodecahedronGeometry args={[0.25, 0]} />
        <meshStandardMaterial color="#22c55e" roughness={0.78} />
      </mesh>
    </group>
  );
}

/** Warm wall sconce fixture. */
function WallSconce({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh>
        <boxGeometry args={[0.16, 0.28, 0.06]} />
        <meshStandardMaterial color="#b45309" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.06, 0.1]}>
        <cylinderGeometry args={[0.1, 0.06, 0.22, 12]} />
        <meshStandardMaterial
          color="#fef3c7"
          emissive="#fde68a"
          emissiveIntensity={0.85}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}

/** Framed campus art / poster on the hallway walls. */
function HallwayArtFrame({
  position,
  rotationY,
  accentA,
  accentB,
}: {
  position: [number, number, number];
  rotationY: number;
  accentA: string;
  accentB: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh castShadow>
        <boxGeometry args={[1.38, 1.02, 0.06]} />
        <meshStandardMaterial color="#5c3a21" roughness={0.58} />
      </mesh>
      <mesh position={[0, 0, 0.035]}>
        <boxGeometry args={[1.2, 0.84, 0.02]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.75} />
      </mesh>
      <mesh position={[-0.22, 0.1, 0.05]}>
        <boxGeometry args={[0.5, 0.44, 0.015]} />
        <meshStandardMaterial color={accentA} roughness={0.65} />
      </mesh>
      <mesh position={[0.28, -0.12, 0.05]}>
        <boxGeometry args={[0.42, 0.38, 0.015]} />
        <meshStandardMaterial color={accentB} roughness={0.65} />
      </mesh>
    </group>
  );
}

/** Sleek dark-steel modern-industrial hanging pendant lamp for CC hallways. */
function IndustrialPendantLamp({
  position,
  accentColor = '#f59e0b',
}: {
  position: [number, number, number];
  accentColor?: string;
}) {
  return (
    <group position={position}>
      {/* Ceiling canopy */}
      <mesh position={[0, -0.03, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.06, 12]} />
        <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.3} />
      </mesh>
      {/* Steel downrod */}
      <mesh position={[0, -0.42, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.78, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.28} />
      </mesh>
      {/* Accent collar */}
      <mesh position={[0, -0.78, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 0.08, 12]} />
        <meshStandardMaterial color={accentColor} metalness={0.6} roughness={0.35} />
      </mesh>
      {/* Matte dark-steel industrial dome shade */}
      <mesh position={[0, -0.92, 0]} castShadow>
        <coneGeometry args={[0.3, 0.24, 16, 1, true]} />
        <meshStandardMaterial
          color="#1e293b"
          metalness={0.65}
          roughness={0.38}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Warm glowing Edison bulb */}
      <mesh position={[0, -0.98, 0]}>
        <sphereGeometry args={[0.085, 12, 12]} />
        <meshStandardMaterial
          color="#fef3c7"
          emissive="#fbbf24"
          emissiveIntensity={0.95}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

/** Hallway casual student hanging out in the common area. */
function HallwayStudentActor({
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
          opacity={hovered ? 0.85 : 0.45}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Crisp floating nametag */}
      <Html position={[0, 2.22, 0]} center distanceFactor={9} zIndexRange={[10, 0]}>
        <WorldSign
          size="sm"
          tone={student.campus === 'university' ? 'uni' : 'cc'}
          icon={hasTalked ? '✓' : '💬'}
          title={student.name}
          subtitle={student.majorOrYear}
          hovered={hovered}
        />
      </Html>
    </group>
  );
}

interface WingDoorSpec {
  key: 'left' | 'end' | 'right';
  arrow: string;
  targetLoc: LocationInfo;
  position: [number, number, number];
  rotationY: number;
  targetPos: [number, number, number];
}

export function BuildingHallway({ sceneId }: BuildingHallwayProps) {
  const travelTo = useGameStore((s) => s.travelTo);
  const openCasual = useGameStore((s) => s.openCasual);
  const completedTaskIds = useGameStore((s) => s.completedTaskIds);

  const [hoveredDoorId, setHoveredDoorId] = useState<SceneId | null>(null);
  const [exitHovered, setExitHovered] = useState(false);

  const loc = LOCATIONS[sceneId];
  const theme = HALLWAY_THEMES[sceneId] ?? HALLWAY_THEMES['uni-student-center'];
  const floorTexture = useRepeatingTexture(theme.floorTex, [6, 7]);

  const outdoorScene: SceneId =
    loc.campus === 'university' ? 'uni-quad' : 'cc-courtyard';

  useEffect(() => {
    if (hoveredDoorId || exitHovered) {
      document.body.style.cursor = 'pointer';
    } else {
      document.body.style.cursor = 'auto';
    }
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredDoorId, exitHovered]);

  const hallwayStudents = useMemo(
    () => CASUAL_STUDENTS.filter((s) => s.sceneId === sceneId),
    [sceneId]
  );

  const wingDoors = useMemo<WingDoorSpec[]>(() => {
    if (!loc.hallwayDoors) return [];
    const specs: WingDoorSpec[] = [];
    const leftLoc = LOCATIONS[loc.hallwayDoors.left];
    const endLoc = LOCATIONS[loc.hallwayDoors.end];
    const rightLoc = LOCATIONS[loc.hallwayDoors.right];

    if (leftLoc) {
      specs.push({
        key: 'left',
        arrow: '←',
        targetLoc: leftLoc,
        position: [-3.1, 0, -3.4],
        rotationY: Math.PI / 2,
        targetPos: [-2.3, 0, -3.4],
      });
    }
    if (endLoc) {
      specs.push({
        key: 'end',
        arrow: '↑',
        targetLoc: endLoc,
        position: [0, 0, -8.35],
        rotationY: 0,
        targetPos: [0, 0, -7.4],
      });
    }
    if (rightLoc) {
      specs.push({
        key: 'right',
        arrow: '→',
        targetLoc: rightLoc,
        position: [3.1, 0, -3.4],
        rotationY: -Math.PI / 2,
        targetPos: [2.3, 0, -3.4],
      });
    }
    return specs;
  }, [loc.hallwayDoors]);

  const targets = useMemo<InteractableTarget[]>(() => {
    const list: InteractableTarget[] = [];

    for (const door of wingDoors) {
      const total = door.targetLoc.tasks.length;
      const done = door.targetLoc.tasks.filter((t) => completedTaskIds.includes(t.id)).length;
      const progressText =
        total > 0
          ? done >= total
            ? '✓ All tasks complete'
            : `${done}/${total} tasks done`
          : `Room in ${loc.buildingName}`;
      list.push({
        id: `hall-door-${door.targetLoc.id}`,
        position: door.targetPos,
        radius: 2.35,
        label: `Enter ${door.targetLoc.shortName}`,
        sublabel: progressText,
        action: () => travelTo(door.targetLoc.id),
      });
    }

    for (const student of hallwayStudents) {
      list.push({
        id: `hall-student-${student.id}`,
        position: student.position,
        radius: 2.4,
        label: `Chat with ${student.name}`,
        sublabel: student.majorOrYear,
        action: () => openCasual(student.id),
      });
    }

    list.push({
      id: `hall-exit-${sceneId}`,
      position: [0, 0, 8.2],
      radius: 1.85,
      label: 'Exit to Campus',
      sublabel:
        loc.campus === 'university'
          ? 'Return to Maplewood University Quad'
          : 'Return to Harborview CC Courtyard',
      action: () => travelTo(outdoorScene),
    });

    return list;
  }, [
    wingDoors,
    hallwayStudents,
    completedTaskIds,
    loc.buildingName,
    loc.campus,
    sceneId,
    outdoorScene,
    travelTo,
    openCasual,
  ]);

  const obstacles = useMemo<ObstacleBox[]>(
    () => [
      // Northwest & Northeast wall recesses forming the T-shaped middle hallway
      { minX: -7.0, maxX: -3.1, minZ: -9.0, maxZ: 1.5 },
      { minX: 3.1, maxX: 7.0, minZ: -9.0, maxZ: 1.5 },
      // West lounge seating + coffee table / glass display pedestal
      { minX: -6.3, maxX: -3.3, minZ: 3.6, maxZ: 6.8 },
      // East lounge seating
      { minX: 4.8, maxX: 6.3, minZ: 3.8, maxZ: 6.6 },
    ],
    []
  );

  const leftWing = loc.hallwayDoors ? LOCATIONS[loc.hallwayDoors.left] : undefined;
  const endWing = loc.hallwayDoors ? LOCATIONS[loc.hallwayDoors.end] : undefined;
  const rightWing = loc.hallwayDoors ? LOCATIONS[loc.hallwayDoors.right] : undefined;
  const isCcHallway =
    sceneId === 'cc-student-center' ||
    sceneId === 'cc-health-hall' ||
    sceneId === 'cc-tech-hall';

  return (
    <>
      {/* Warm welcoming indoor lighting */}
      <color attach="background" args={['#dbeafe']} />
      <hemisphereLight args={[theme.lightTint, '#94a3b8', 0.98]} />
      <directionalLight
        position={[4, 7, 6]}
        intensity={0.9}
        color={theme.lightTint}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        shadow-bias={-0.0005}
      />
      <pointLight position={[0, HALL_H - 0.5, 5.2]} intensity={1.15} distance={16} color="#fff7ed" />
      <pointLight position={[0, HALL_H - 0.5, -1.0]} intensity={0.95} distance={14} color="#fff7ed" />
      <pointLight position={[0, HALL_H - 0.5, -6.2]} intensity={0.95} distance={14} color="#fff7ed" />

      {/* First-person controller */}
      <PlayerController
        bounds={{ minX: -6.5, maxX: 6.5, minZ: -8.0, maxZ: 8.4 }}
        obstacles={obstacles}
        targets={targets}
        moveSpeed={5.2}
      />

      {/* ============ FLOORS ============ */}
      {/* South Common Area floor (x: -7..+7, z: +1.5..+9.0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 5.25]} receiveShadow>
        <planeGeometry args={[14, 7.5]} />
        <meshStandardMaterial map={floorTexture} roughness={0.78} />
      </mesh>
      {/* Middle Hallway floor (x: -3.2..+3.2, z: -8.5..+1.5) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -3.5]} receiveShadow>
        <planeGeometry args={[6.4, 10]} />
        <meshStandardMaterial map={floorTexture} roughness={0.78} />
      </mesh>

      {/* Common Area Woven Rug (wood-floor halls) or Sleek Entry Runner (tile halls) */}
      {theme.hasWovenRug ? (
        <group position={[0, 0.012, 5.2]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[5.8, 4.2]} />
            <meshStandardMaterial color={theme.runnerTrim} roughness={0.92} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow>
            <planeGeometry args={[5.3, 3.7]} />
            <meshStandardMaterial color={theme.runnerColor} roughness={0.95} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} receiveShadow>
            <planeGeometry args={[4.5, 2.9]} />
            <meshStandardMaterial color={theme.wallColor} transparent opacity={0.18} roughness={0.95} />
          </mesh>
        </group>
      ) : (
        <group position={[0, 0.012, 5.1]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[2.7, 6.2]} />
            <meshStandardMaterial color={theme.runnerTrim} roughness={0.85} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow>
            <planeGeometry args={[2.3, 5.9]} />
            <meshStandardMaterial color={theme.runnerColor} roughness={0.88} />
          </mesh>
        </group>
      )}

      {/* Middle Hallway Runner Carpet */}
      <group position={[0, 0.012, -3.3]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[2.5, 9.4]} />
          <meshStandardMaterial color={theme.runnerTrim} roughness={0.88} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow>
          <planeGeometry args={[2.1, 9.0]} />
          <meshStandardMaterial color={theme.runnerColor} roughness={0.92} />
        </mesh>
      </group>

      {/* ============ CEILINGS & BEAMS ============ */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, HALL_H, 5.25]}>
        <planeGeometry args={[14, 7.5]} />
        <meshStandardMaterial color={theme.ceilingColor} roughness={0.9} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, HALL_H, -3.5]}>
        <planeGeometry args={[6.4, 10]} />
        <meshStandardMaterial color={theme.ceilingColor} roughness={0.9} />
      </mesh>

      {/* Common area ceiling beams */}
      {[3.4, 6.8].map((bz) => (
        <mesh key={`cbeam-${bz}`} position={[0, HALL_H - 0.11, bz]}>
          <boxGeometry args={[13.84, 0.22, 0.22]} />
          <meshStandardMaterial color={theme.wainscotColor} roughness={0.78} />
        </mesh>
      ))}
      {/* Middle hallway ceiling beams */}
      {[-6.2, -3.4, -0.6].map((bz) => (
        <mesh key={`hbeam-${bz}`} position={[0, HALL_H - 0.11, bz]}>
          <boxGeometry args={[6.24, 0.22, 0.22]} />
          <meshStandardMaterial color={theme.wainscotColor} roughness={0.78} />
        </mesh>
      ))}

      {/* Recessed ceiling light panels */}
      {[
        [-3.4, 5.2],
        [3.4, 5.2],
        [0, 5.2],
        [0, -0.6],
        [0, -3.4],
        [0, -6.2],
      ].map(([lx, lz], i) => (
        <mesh key={`clight-${i}`} position={[lx, HALL_H - 0.03, lz]}>
          <boxGeometry args={[1.6, 0.06, 0.85]} />
          <meshStandardMaterial color="#ffffff" emissive="#fffbeb" emissiveIntensity={0.85} />
        </mesh>
      ))}

      {/* Modern Coastal-Industrial Dark-Steel Hanging Pendant Lamps in CC Hallways */}
      {isCcHallway && (
        <>
          {[
            [-2.8, 5.2],
            [2.8, 5.2],
            [0, 0.2],
            [0, -3.4],
            [0, -6.6],
          ].map(([px, pz], idx) => (
            <IndustrialPendantLamp
              key={`cc-pendant-${idx}`}
              position={[px, HALL_H, pz]}
              accentColor={
                sceneId === 'cc-tech-hall'
                  ? '#f97316'
                  : sceneId === 'cc-health-hall'
                  ? '#e11d48'
                  : '#0891b2'
              }
            />
          ))}
        </>
      )}

      {/* ============ WALLS, WAINSCOTING & CROWN MOLDING ============ */}
      {/* 1. South Entry Wall (z = +9.0, x: -7..+7) */}
      <mesh position={[0, HALL_H / 2, 9.0]} receiveShadow>
        <boxGeometry args={[14.16, HALL_H, 0.16]} />
        <meshStandardMaterial color={theme.wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.55, 8.91]} receiveShadow>
        <boxGeometry args={[14.0, 1.1, 0.04]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.78} />
      </mesh>
      <mesh position={[0, HALL_H - 0.08, 8.89]}>
        <boxGeometry args={[14.0, 0.16, 0.08]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.75} />
      </mesh>

      {/* 2. West Common Area Wall (x = -7.0, z: +1.5..+9.0) */}
      <mesh position={[-7.0, HALL_H / 2, 5.25]} receiveShadow>
        <boxGeometry args={[0.16, HALL_H, 7.5]} />
        <meshStandardMaterial color={theme.wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[-6.91, 0.55, 5.25]} receiveShadow>
        <boxGeometry args={[0.04, 1.1, 7.5]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.78} />
      </mesh>
      <mesh position={[-6.89, HALL_H - 0.08, 5.25]}>
        <boxGeometry args={[0.08, 0.16, 7.5]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.75} />
      </mesh>

      {/* 3. East Common Area Wall (x = +7.0, z: +1.5..+9.0) */}
      <mesh position={[7.0, HALL_H / 2, 5.25]} receiveShadow>
        <boxGeometry args={[0.16, HALL_H, 7.5]} />
        <meshStandardMaterial color={theme.wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[6.91, 0.55, 5.25]} receiveShadow>
        <boxGeometry args={[0.04, 1.1, 7.5]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.78} />
      </mesh>
      <mesh position={[6.89, HALL_H - 0.08, 5.25]}>
        <boxGeometry args={[0.08, 0.16, 7.5]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.75} />
      </mesh>

      {/* 4. Northwest Transition Wall (z = +1.5, x: -7.0..-3.2) */}
      <mesh position={[-5.1, HALL_H / 2, 1.5]} receiveShadow>
        <boxGeometry args={[3.8, HALL_H, 0.16]} />
        <meshStandardMaterial color={theme.wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[-5.1, 0.55, 1.59]} receiveShadow>
        <boxGeometry args={[3.8, 1.1, 0.04]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.78} />
      </mesh>
      <mesh position={[-5.1, HALL_H - 0.08, 1.61]}>
        <boxGeometry args={[3.8, 0.16, 0.08]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.75} />
      </mesh>

      {/* 5. Northeast Transition Wall (z = +1.5, x: +3.2..+7.0) */}
      <mesh position={[5.1, HALL_H / 2, 1.5]} receiveShadow>
        <boxGeometry args={[3.8, HALL_H, 0.16]} />
        <meshStandardMaterial color={theme.wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[5.1, 0.55, 1.59]} receiveShadow>
        <boxGeometry args={[3.8, 1.1, 0.04]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.78} />
      </mesh>
      <mesh position={[5.1, HALL_H - 0.08, 1.61]}>
        <boxGeometry args={[3.8, 0.16, 0.08]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.75} />
      </mesh>

      {/* 6. West Hallway Wall (x = -3.2, z: -8.5..+1.5) */}
      <mesh position={[-3.2, HALL_H / 2, -3.5]} receiveShadow>
        <boxGeometry args={[0.16, HALL_H, 10.0]} />
        <meshStandardMaterial color={theme.wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[-3.11, 0.55, -3.5]} receiveShadow>
        <boxGeometry args={[0.04, 1.1, 10.0]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.78} />
      </mesh>
      <mesh position={[-3.09, HALL_H - 0.08, -3.5]}>
        <boxGeometry args={[0.08, 0.16, 10.0]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.75} />
      </mesh>

      {/* 7. East Hallway Wall (x = +3.2, z: -8.5..+1.5) */}
      <mesh position={[3.2, HALL_H / 2, -3.5]} receiveShadow>
        <boxGeometry args={[0.16, HALL_H, 10.0]} />
        <meshStandardMaterial color={theme.wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[3.11, 0.55, -3.5]} receiveShadow>
        <boxGeometry args={[0.04, 1.1, 10.0]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.78} />
      </mesh>
      <mesh position={[3.09, HALL_H - 0.08, -3.5]}>
        <boxGeometry args={[0.08, 0.16, 10.0]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.75} />
      </mesh>

      {/* 8. North End Wall (z = -8.5, x: -3.2..+3.2) */}
      <mesh position={[0, HALL_H / 2, -8.5]} receiveShadow>
        <boxGeometry args={[6.56, HALL_H, 0.16]} />
        <meshStandardMaterial color={theme.wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.55, -8.41]} receiveShadow>
        <boxGeometry args={[6.4, 1.1, 0.04]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.78} />
      </mesh>
      <mesh position={[0, HALL_H - 0.08, -8.39]}>
        <boxGeometry args={[6.4, 0.16, 0.08]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.75} />
      </mesh>

      {/* Decorative Hallway Entrance Portal Arch at z = +1.5 */}
      <mesh position={[-3.12, HALL_H / 2, 1.52]} castShadow>
        <boxGeometry args={[0.26, HALL_H, 0.28]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.7} />
      </mesh>
      <mesh position={[3.12, HALL_H / 2, 1.52]} castShadow>
        <boxGeometry args={[0.26, HALL_H, 0.28]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.7} />
      </mesh>
      <mesh position={[0, HALL_H - 0.32, 1.52]} castShadow>
        <boxGeometry args={[6.5, 0.64, 0.28]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.7} />
      </mesh>
      <mesh position={[0, HALL_H - 0.55, 1.67]}>
        <boxGeometry args={[6.2, 0.14, 0.04]} />
        <meshStandardMaterial color={loc.color} roughness={0.45} />
      </mesh>

      {/* Sunlit windows on West & East common area walls */}
      {[-1, 1].map((side) => (
        <group
          key={`lobby-win-${side}`}
          position={[side * 6.89, 2.55, 5.2]}
          rotation={[0, side === -1 ? Math.PI / 2 : -Math.PI / 2, 0]}
        >
          <mesh>
            <boxGeometry args={[3.0, 2.2, 0.08]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <boxGeometry args={[2.72, 1.92, 0.05]} />
            <meshStandardMaterial
              color="#bae6fd"
              emissive="#e0f2fe"
              emissiveIntensity={0.65}
              roughness={0.2}
            />
          </mesh>
          <mesh position={[0, 0, 0.06]}>
            <boxGeometry args={[0.07, 1.92, 0.04]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 0.18, 0.06]}>
            <boxGeometry args={[2.72, 0.07, 0.04]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
        </group>
      ))}

      {/* ============ SOUTH COMMON AREA FURNITURE & DECOR ============ */}
      {theme.isCozyLounge ? (
        <>
          <CozySofa
            position={[-5.5, 0, 5.2]}
            rotationY={Math.PI / 2}
            fabricColor={theme.sofaColor}
            pillowColor={theme.pillowColor}
          />
          <CoffeeTable position={[-3.95, 0, 5.2]} />
          <CozySofa
            position={[5.5, 0, 5.2]}
            rotationY={-Math.PI / 2}
            fabricColor={theme.sofaColor}
            pillowColor={theme.pillowColor}
          />
        </>
      ) : (
        <>
          <ModernBench
            position={[-5.45, 0, 5.2]}
            rotationY={Math.PI / 2}
            accentColor={loc.color}
          />
          <GlassDisplayPedestal position={[-3.95, 0, 5.2]} accentColor={loc.color} />
          <ModernBench
            position={[5.5, 0, 5.2]}
            rotationY={-Math.PI / 2}
            accentColor={loc.color}
          />
        </>
      )}

      {/* Potted plants flanking the front entrance & hallway transition */}
      <PottedPlant position={[-2.35, 0, 8.2]} />
      <PottedPlant position={[2.35, 0, 8.2]} />
      <PottedPlant position={[-3.65, 0, 2.05]} />
      <PottedPlant position={[3.65, 0, 2.05]} />

      {/* Warm wall sconces along hallway and common area */}
      <WallSconce position={[-3.08, 2.55, -0.7]} rotationY={Math.PI / 2} />
      <WallSconce position={[-3.08, 2.55, -6.1]} rotationY={Math.PI / 2} />
      <WallSconce position={[3.08, 2.55, -0.7]} rotationY={-Math.PI / 2} />
      <WallSconce position={[3.08, 2.55, -6.1]} rotationY={-Math.PI / 2} />
      {sceneId !== 'cc-tech-hall' && (
        <WallSconce position={[-5.1, 2.55, 1.62]} rotationY={0} />
      )}

      {/* ============ CC HALLWAY-SPECIFIC FOCAL PROPS (South Common Area) ============ */}
      {sceneId === 'cc-student-center' && (
        <>
          {/* Coastal Hydration & Coffee Bar against West Common-Area Wall */}
          <group position={[-6.4, 0, 2.8]} rotation={[0, Math.PI / 2, 0]}>
            {/* Teal coastal cabinet base with dark-steel kickplate */}
            <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.95, 0.9, 0.72]} />
              <meshStandardMaterial color="#0e7490" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.06, 0.02]}>
              <boxGeometry args={[1.9, 0.12, 0.7]} />
              <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
            </mesh>
            {/* Warm light-oak butcher-block counter top */}
            <mesh position={[0, 0.93, 0.02]} castShadow receiveShadow>
              <boxGeometry args={[2.06, 0.07, 0.82]} />
              <meshStandardMaterial color="#d6b48c" roughness={0.48} />
            </mesh>
            {/* Sleek Espresso & Filtered Water Dispenser */}
            <group position={[-0.45, 0.97, -0.05]}>
              <mesh position={[0, 0.28, 0]} castShadow>
                <boxGeometry args={[0.56, 0.56, 0.44]} />
                <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.32} />
              </mesh>
              <mesh position={[0, 0.42, 0.23]}>
                <boxGeometry args={[0.48, 0.14, 0.03]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
              </mesh>
              {/* Glowing hydration/brew status strip */}
              <mesh position={[0.14, 0.44, 0.25]}>
                <boxGeometry args={[0.14, 0.04, 0.015]} />
                <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={0.9} />
              </mesh>
              {/* Dual chrome spouts & drip tray */}
              <mesh position={[-0.1, 0.28, 0.24]}>
                <cylinderGeometry args={[0.02, 0.016, 0.1, 8]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
              </mesh>
              <mesh position={[0.1, 0.28, 0.24]}>
                <cylinderGeometry args={[0.02, 0.016, 0.1, 8]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
              </mesh>
              <mesh position={[0, 0.02, 0.22]}>
                <boxGeometry args={[0.46, 0.04, 0.16]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.28} />
              </mesh>
            </group>
            {/* Stacked Coffee Cups & Insulated Tumblers */}
            {[
              { x: 0.25, h: 0.26, col: '#f8fafc' },
              { x: 0.45, h: 0.2, col: '#fef3c7' },
              { x: 0.65, h: 0.15, col: '#0891b2' },
            ].map((stack, i) => (
              <mesh key={i} position={[stack.x, 0.97 + stack.h / 2, 0.06]} castShadow>
                <cylinderGeometry args={[0.065, 0.052, stack.h, 12]} />
                <meshStandardMaterial color={stack.col} roughness={0.45} />
              </mesh>
            ))}
            {/* Stirrer & napkin caddy */}
            <mesh position={[0.72, 1.04, -0.18]} castShadow>
              <boxGeometry args={[0.24, 0.14, 0.18]} />
              <meshStandardMaterial color="#334155" roughness={0.5} />
            </mesh>
          </group>

          {/* Glowing Campus Digital Info Kiosk on East Side */}
          <group position={[6.2, 0, 2.8]} rotation={[0, -Math.PI / 2 - 0.18, 0]}>
            {/* Weighted dark-steel base */}
            <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.88, 0.12, 0.66]} />
              <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
            </mesh>
            {/* Cyan accent base rim */}
            <mesh position={[0, 0.13, 0]}>
              <boxGeometry args={[0.82, 0.03, 0.6]} />
              <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={0.65} />
            </mesh>
            {/* Slim pedestal column */}
            <mesh position={[0, 0.85, -0.06]} castShadow>
              <boxGeometry args={[0.42, 1.44, 0.24]} />
              <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.38} />
            </mesh>
            {/* Angled touchscreen bezel & luminous campus display */}
            <group position={[0, 1.56, 0.04]} rotation={[-0.24, 0, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.96, 1.24, 0.09]} />
                <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0, 0.05]}>
                <boxGeometry args={[0.84, 1.1, 0.015]} />
                <meshStandardMaterial
                  color="#083344"
                  emissive="#0ea5e9"
                  emissiveIntensity={0.75}
                  roughness={0.18}
                />
              </mesh>
              {/* Stylized glowing UI header & info tiles */}
              <mesh position={[0, 0.4, 0.062]}>
                <boxGeometry args={[0.72, 0.14, 0.01]} />
                <meshStandardMaterial color="#67e8f9" emissive="#22d3ee" emissiveIntensity={0.9} />
              </mesh>
              {[-0.2, 0.2].map((tx, idx) => (
                <mesh key={idx} position={[tx, 0.06, 0.062]}>
                  <boxGeometry args={[0.32, 0.34, 0.01]} />
                  <meshStandardMaterial
                    color={idx === 0 ? '#bae6fd' : '#fef08a'}
                    emissive={idx === 0 ? '#38bdf8' : '#f59e0b'}
                    emissiveIntensity={0.6}
                  />
                </mesh>
              ))}
              <mesh position={[0, -0.32, 0.062]}>
                <boxGeometry args={[0.72, 0.24, 0.01]} />
                <meshStandardMaterial color="#a7f3d0" emissive="#10b981" emissiveIntensity={0.55} />
              </mesh>
            </group>
          </group>
        </>
      )}

      {sceneId === 'cc-health-hall' && (
        <>
          {/* Glowing Framed Clinical Anatomy & Vital Signs Wall Display */}
          <group position={[-6.8, 2.3, 4.5]} rotation={[0, Math.PI / 2, 0]}>
            {/* Brushed dark-slate aluminum frame */}
            <mesh castShadow>
              <boxGeometry args={[2.35, 1.48, 0.09]} />
              <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.35} />
            </mesh>
            {/* Clinical rose-crimson top accent strip */}
            <mesh position={[0, 0.72, 0.03]}>
              <boxGeometry args={[2.35, 0.06, 0.06]} />
              <meshStandardMaterial color="#e11d48" emissive="#be123c" emissiveIntensity={0.45} />
            </mesh>
            {/* Illuminated dark medical monitor screen */}
            <mesh position={[0, 0, 0.05]}>
              <boxGeometry args={[2.15, 1.28, 0.02]} />
              <meshStandardMaterial color="#0f172a" roughness={0.25} />
            </mesh>
            {/* Left panel: stylized glowing cyan anatomy silhouette + heart pulse */}
            <group position={[-0.6, 0, 0.07]}>
              <mesh position={[0, 0.36, 0]}>
                <sphereGeometry args={[0.12, 12, 12]} />
                <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.75} />
              </mesh>
              <mesh position={[0, 0.02, 0]}>
                <boxGeometry args={[0.34, 0.46, 0.015]} />
                <meshStandardMaterial color="#0284c7" emissive="#38bdf8" emissiveIntensity={0.55} />
              </mesh>
              {/* Glowing heart indicator */}
              <mesh position={[0.05, 0.1, 0.012]}>
                <sphereGeometry args={[0.06, 10, 10]} />
                <meshStandardMaterial color="#fb7185" emissive="#e11d48" emissiveIntensity={0.95} />
              </mesh>
              {[-0.08, 0.08].map((lx, i) => (
                <mesh key={i} position={[lx, -0.36, 0]}>
                  <boxGeometry args={[0.1, 0.32, 0.015]} />
                  <meshStandardMaterial color="#0284c7" emissive="#38bdf8" emissiveIntensity={0.45} />
                </mesh>
              ))}
            </group>
            {/* Right panel: glowing green ECG waveform bars + SpO2/BP bars */}
            <group position={[0.32, 0, 0.07]}>
              {[-0.45, -0.22, 0.0, 0.22, 0.45].map((bx, i) => (
                <mesh
                  key={i}
                  position={[bx, i % 2 === 0 ? 0.3 : 0.12, 0]}
                  rotation={[0, 0, i % 2 === 0 ? 0.48 : -0.48]}
                >
                  <boxGeometry args={[0.22, 0.04, 0.015]} />
                  <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={0.9} />
                </mesh>
              ))}
              {/* SpO2 cyan bar */}
              <mesh position={[0, -0.14, 0]}>
                <boxGeometry args={[1.05, 0.11, 0.015]} />
                <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.8} />
              </mesh>
              {/* BP / Temp amber-rose bar */}
              <mesh position={[-0.1, -0.36, 0]}>
                <boxGeometry args={[0.85, 0.11, 0.015]} />
                <meshStandardMaterial color="#fb7185" emissive="#e11d48" emissiveIntensity={0.8} />
              </mesh>
            </group>
          </group>

          {/* Modern Hand-Sanitizer & First-Aid Pedestal near Entryway */}
          <group position={[5.8, 0, 7.2]} rotation={[0, -0.45, 0]}>
            {/* Brushed steel circular weighted base */}
            <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.32, 0.35, 0.08, 16]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.32} />
            </mesh>
            {/* Vertical brushed-steel post */}
            <mesh position={[0, 0.72, 0]} castShadow>
              <cylinderGeometry args={[0.045, 0.045, 1.36, 12]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
            </mesh>
            {/* Touchless Sanitizer Dispenser Head */}
            <group position={[0, 1.36, 0.08]}>
              <mesh castShadow>
                <boxGeometry args={[0.22, 0.34, 0.18]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.35} />
              </mesh>
              {/* Translucent sanitizer level window */}
              <mesh position={[0, 0.02, 0.095]}>
                <boxGeometry args={[0.08, 0.16, 0.015]} />
                <meshStandardMaterial
                  color="#67e8f9"
                  emissive="#06b6d4"
                  emissiveIntensity={0.45}
                  transparent
                  opacity={0.85}
                />
              </mesh>
              {/* Green ready LED */}
              <mesh position={[0, 0.13, 0.095]}>
                <boxGeometry args={[0.05, 0.025, 0.015]} />
                <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={0.9} />
              </mesh>
              {/* Drip catch tray */}
              <mesh position={[0, -0.22, 0.06]}>
                <boxGeometry args={[0.24, 0.03, 0.16]} />
                <meshStandardMaterial color="#0f766e" roughness={0.4} />
              </mesh>
            </group>
            {/* Compact Mounted First-Aid Box with Red Cross */}
            <group position={[0, 0.68, 0.1]}>
              <mesh castShadow>
                <boxGeometry args={[0.34, 0.28, 0.14]} />
                <meshStandardMaterial color="#ffffff" roughness={0.4} />
              </mesh>
              <mesh position={[0, 0, 0.076]}>
                <boxGeometry args={[0.16, 0.045, 0.01]} />
                <meshStandardMaterial color="#e11d48" roughness={0.4} />
              </mesh>
              <mesh position={[0, 0, 0.076]}>
                <boxGeometry args={[0.045, 0.16, 0.01]} />
                <meshStandardMaterial color="#e11d48" roughness={0.4} />
              </mesh>
            </group>
          </group>
        </>
      )}

      {sceneId === 'cc-tech-hall' && (
        <>
          {/* Student Maker Project Display Case (Solar-Powered Rover in Glass Box) */}
          <group position={[-5.6, 0, 3.4]}>
            {/* Dark-steel industrial pedestal */}
            <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.08, 0.96, 1.08]} />
              <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.4} />
            </mesh>
            {/* Safety-orange industrial accent band */}
            <mesh position={[0, 0.9, 0]}>
              <boxGeometry args={[1.11, 0.09, 1.11]} />
              <meshStandardMaterial color="#f97316" roughness={0.42} />
            </mesh>
            {/* Illuminated display deck */}
            <mesh position={[0, 0.98, 0]}>
              <boxGeometry args={[0.96, 0.04, 0.96]} />
              <meshStandardMaterial color="#334155" emissive="#f97316" emissiveIntensity={0.22} />
            </mesh>
            {/* Miniature Student Solar-Powered Rover */}
            <group position={[0, 1.08, 0]} rotation={[0, 0.42, 0]}>
              {/* Aluminum rover chassis */}
              <mesh position={[0, 0.12, 0]} castShadow>
                <boxGeometry args={[0.48, 0.12, 0.34]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.75} roughness={0.28} />
              </mesh>
              {/* Safety-orange bumper & sensor bar */}
              <mesh position={[0.24, 0.12, 0]}>
                <boxGeometry args={[0.05, 0.09, 0.32]} />
                <meshStandardMaterial color="#f97316" roughness={0.4} />
              </mesh>
              {/* 4 rugged wheels */}
              {[
                [-0.17, -0.2],
                [0.17, -0.2],
                [-0.17, 0.2],
                [0.17, 0.2],
              ].map(([wx, wz], idx) => (
                <mesh key={idx} position={[wx, 0.08, wz]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <cylinderGeometry args={[0.085, 0.085, 0.06, 12]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.8} />
                </mesh>
              ))}
              {/* Tilted Photovoltaic Solar Array */}
              <mesh position={[-0.04, 0.27, 0]} rotation={[0, 0, -0.22]} castShadow>
                <boxGeometry args={[0.42, 0.025, 0.36]} />
                <meshStandardMaterial
                  color="#1d4ed8"
                  emissive="#38bdf8"
                  emissiveIntensity={0.35}
                  metalness={0.65}
                  roughness={0.2}
                />
              </mesh>
              {/* Mini camera mast & glowing cyan sensor lens */}
              <mesh position={[0.16, 0.28, 0]}>
                <cylinderGeometry args={[0.016, 0.016, 0.24, 8]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.25} />
              </mesh>
              <mesh position={[0.18, 0.4, 0]}>
                <boxGeometry args={[0.09, 0.07, 0.12]} />
                <meshStandardMaterial color="#1e293b" roughness={0.4} />
              </mesh>
              <mesh position={[0.23, 0.4, 0]}>
                <sphereGeometry args={[0.025, 8, 8]} />
                <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.9} />
              </mesh>
            </group>
            {/* Clear glass showcase box */}
            <mesh position={[0, 1.46, 0]}>
              <boxGeometry args={[1.02, 0.92, 1.02]} />
              <meshStandardMaterial
                color="#e0f2fe"
                transparent
                opacity={0.22}
                roughness={0.1}
              />
            </mesh>
            {/* Top dark-steel cap frame */}
            <mesh position={[0, 1.93, 0]}>
              <boxGeometry args={[1.06, 0.05, 1.06]} />
              <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
            </mesh>
          </group>

          {/* Industrial Corrugated-Steel Accent Wall Panel with Safety-Orange Trim */}
          <group position={[-5.1, 2.35, 1.62]}>
            {/* Backing steel plate */}
            <mesh castShadow>
              <boxGeometry args={[2.75, 1.95, 0.05]} />
              <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.4} />
            </mesh>
            {/* Vertical corrugated steel ribs */}
            {[-1.12, -0.84, -0.56, -0.28, 0, 0.28, 0.56, 0.84, 1.12].map((rx, idx) => (
              <mesh key={idx} position={[rx, 0, 0.035]}>
                <boxGeometry args={[0.12, 1.76, 0.04]} />
                <meshStandardMaterial color="#64748b" metalness={0.72} roughness={0.32} />
              </mesh>
            ))}
            {/* Safety-orange top & bottom industrial trim rails */}
            <mesh position={[0, 0.94, 0.055]}>
              <boxGeometry args={[2.8, 0.11, 0.05]} />
              <meshStandardMaterial color="#f97316" roughness={0.4} />
            </mesh>
            <mesh position={[0, -0.94, 0.055]}>
              <boxGeometry args={[2.8, 0.11, 0.05]} />
              <meshStandardMaterial color="#f97316" roughness={0.4} />
            </mesh>
          </group>
        </>
      )}

      {/* Framed campus art/posters in the middle hallway (clear of z = -3.4 doors) */}
      <HallwayArtFrame
        position={[-3.09, 2.15, -0.7]}
        rotationY={Math.PI / 2}
        accentA={loc.color}
        accentB={theme.runnerTrim}
      />
      <HallwayArtFrame
        position={[-3.09, 2.15, -6.1]}
        rotationY={Math.PI / 2}
        accentA={theme.runnerColor}
        accentB={loc.color}
      />
      <HallwayArtFrame
        position={[3.09, 2.15, -0.7]}
        rotationY={-Math.PI / 2}
        accentA={theme.runnerTrim}
        accentB={loc.color}
      />
      <HallwayArtFrame
        position={[3.09, 2.15, -6.1]}
        rotationY={-Math.PI / 2}
        accentA={loc.color}
        accentB={theme.wainscotColor}
      />

      {/* Building Directory Board on Northeast Transition Wall */}
      <group position={[5.1, 2.2, 1.64]}>
        {/* Outer wood/metal frame */}
        <mesh castShadow>
          <boxGeometry args={[2.55, 1.75, 0.1]} />
          <meshStandardMaterial color={theme.wainscotColor} roughness={0.55} />
        </mesh>
        {/* Dark directory backing */}
        <mesh position={[0, 0, 0.055]}>
          <boxGeometry args={[2.32, 1.52, 0.03]} />
          <meshStandardMaterial color="#0f172a" roughness={0.45} />
        </mesh>
        {/* Accent header bar */}
        <mesh position={[0, 0.58, 0.075]}>
          <boxGeometry args={[2.16, 0.24, 0.02]} />
          <meshStandardMaterial color={loc.color} roughness={0.4} />
        </mesh>
        <Html position={[0, 0, 0.14]} center distanceFactor={8.5} zIndexRange={[10, 0]}>
          <div className="pointer-events-none w-52 rounded-lg border border-amber-300/40 bg-slate-950/90 px-3 py-2 text-left text-slate-100 shadow-lg">
            <div className="mb-1.5 border-b border-white/15 pb-1 text-center text-[11px] font-bold tracking-wide text-amber-300 uppercase">
              {loc.icon} {loc.buildingName}
            </div>
            <div className="space-y-1 text-[11px] leading-tight">
              {leftWing && (
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-amber-200">← Left</span>
                  <span className="truncate text-slate-200">
                    {leftWing.icon} {leftWing.shortName}
                  </span>
                </div>
              )}
              {endWing && (
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-amber-200">↑ Straight Ahead</span>
                  <span className="truncate text-slate-200">
                    {endWing.icon} {endWing.shortName}
                  </span>
                </div>
              )}
              {rightWing && (
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-amber-200">→ Right</span>
                  <span className="truncate text-slate-200">
                    {rightWing.icon} {rightWing.shortName}
                  </span>
                </div>
              )}
            </div>
          </div>
        </Html>
      </group>

      {/* ============ HALLWAY STUDENTS ============ */}
      {hallwayStudents.map((student, idx) => (
        <HallwayStudentActor
          key={student.id}
          student={student}
          castModel={CASUAL_MODELS[idx % CASUAL_MODELS.length]}
          phaseOffset={idx * 1.37}
        />
      ))}

      {/* ============ 3 GLOWING WING ROOM DOORWAYS ============ */}
      {wingDoors.map(({ key, arrow, targetLoc, position, rotationY }) => {
        const isHovered = hoveredDoorId === targetLoc.id;
        const total = targetLoc.tasks.length;
        const done = targetLoc.tasks.filter((t) => completedTaskIds.includes(t.id)).length;
        const allDone = total > 0 && done >= total;
        const subtitleText =
          total > 0
            ? allDone
              ? '✓ Complete · Click or press E'
              : `${done}/${total} tasks · Click or press E`
            : 'Click or press E';

        return (
          <group
            key={`wing-${key}-${targetLoc.id}`}
            position={position}
            rotation={[0, rotationY, 0]}
            onClick={(e) => {
              e.stopPropagation();
              travelTo(targetLoc.id);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredDoorId(targetLoc.id);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              setHoveredDoorId((prev) => (prev === targetLoc.id ? null : prev));
            }}
          >
            {/* Handsome wood/metal outer frame */}
            <mesh position={[0, 1.42, 0]} castShadow>
              <boxGeometry args={[2.22, 2.84, 0.16]} />
              <meshStandardMaterial
                color={theme.isCozyLounge ? '#5c3a21' : '#334155'}
                roughness={0.55}
              />
            </mesh>
            {/* Room-colored glowing transom header */}
            <mesh position={[0, 2.94, 0.02]}>
              <boxGeometry args={[2.32, 0.24, 0.18]} />
              <meshStandardMaterial
                color={isHovered ? '#f59e0b' : allDone ? '#10b981' : targetLoc.color}
                emissive={isHovered ? '#f59e0b' : allDone ? '#10b981' : targetLoc.color}
                emissiveIntensity={isHovered ? 0.65 : 0.32}
                roughness={0.4}
              />
            </mesh>
            {/* Door leaf */}
            <mesh position={[0, 1.36, 0.06]}>
              <boxGeometry args={[1.88, 2.6, 0.08]} />
              <meshStandardMaterial
                color={
                  isHovered
                    ? '#9a6539'
                    : theme.isCozyLounge
                    ? '#7c4d2b'
                    : '#475569'
                }
                roughness={0.55}
              />
            </mesh>
            {/* Glowing tinted glass panels */}
            {[-0.44, 0.44].map((px) => (
              <mesh key={px} position={[px, 1.88, 0.105]}>
                <boxGeometry args={[0.68, 1.05, 0.03]} />
                <meshStandardMaterial
                  color={isHovered ? '#fef08a' : '#e0f2fe'}
                  emissive={isHovered ? '#f59e0b' : targetLoc.color}
                  emissiveIntensity={isHovered ? 0.72 : 0.38}
                  roughness={0.18}
                />
              </mesh>
            ))}
            {/* Door handle */}
            <mesh position={[0.7, 1.15, 0.135]}>
              <boxGeometry args={[0.07, 0.24, 0.08]} />
              <meshStandardMaterial color="#facc15" metalness={0.78} roughness={0.25} />
            </mesh>

            {/* Pulsing floor ring (green when all room tasks done) */}
            <DoorPulseRing
              color={targetLoc.color}
              hovered={isHovered}
              completed={allDone}
            />

            {/* Crisp room label & progress sign */}
            <Html position={[0, 3.36, 0.24]} center distanceFactor={9} zIndexRange={[10, 0]}>
              <WorldSign
                size="sm"
                tone={targetLoc.campus === 'university' ? 'uni' : 'cc'}
                icon={allDone ? '✓' : targetLoc.icon}
                title={`${arrow} ${targetLoc.shortName}`}
                subtitle={subtitleText}
                progress={total > 0 ? { done, total } : undefined}
                hovered={isHovered}
              />
            </Html>
          </group>
        );
      })}

      {/* ============ SOUTH FRONT ENTRANCE DOUBLE EXIT DOORS ============ */}
      <group
        position={[0, 0, 8.85]}
        onClick={(e) => {
          e.stopPropagation();
          travelTo(outdoorScene);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setExitHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setExitHovered(false);
        }}
      >
        {/* Outer double-door frame */}
        <mesh position={[0, 1.45, 0]}>
          <boxGeometry args={[3.2, 2.9, 0.16]} />
          <meshStandardMaterial color="#334155" roughness={0.55} />
        </mesh>
        {/* Left & Right glass-and-wood door leaves */}
        {[-0.72, 0.72].map((dx, i) => (
          <group key={i} position={[dx, 1.38, -0.06]}>
            <mesh>
              <boxGeometry args={[1.36, 2.66, 0.08]} />
              <meshStandardMaterial
                color={exitHovered ? '#b45309' : '#6b442b'}
                roughness={0.55}
              />
            </mesh>
            {/* Bright daylight glass window */}
            <mesh position={[0, 0.18, -0.045]}>
              <boxGeometry args={[1.04, 1.82, 0.03]} />
              <meshStandardMaterial
                color={exitHovered ? '#fef08a' : '#bae6fd'}
                emissive={exitHovered ? '#f59e0b' : '#38bdf8'}
                emissiveIntensity={exitHovered ? 0.6 : 0.32}
                roughness={0.18}
              />
            </mesh>
            {/* Horizontal silver push-bar */}
            <mesh position={[0, -0.22, -0.07]}>
              <boxGeometry args={[1.06, 0.07, 0.06]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.75} roughness={0.25} />
            </mesh>
          </group>
        ))}
        {/* Illuminated green EXIT sign above doors */}
        <mesh position={[0, 3.1, -0.08]}>
          <boxGeometry args={[0.96, 0.3, 0.08]} />
          <meshStandardMaterial
            color="#10b981"
            emissive="#10b981"
            emissiveIntensity={0.85}
          />
        </mesh>

        <Html position={[0, 3.25, -0.25]} center distanceFactor={9} zIndexRange={[10, 0]}>
          <WorldSign
            size="sm"
            tone="exit"
            icon="🚪"
            title="Exit to Campus"
            subtitle={
              loc.campus === 'university'
                ? 'Maplewood Quad · Click or press E'
                : 'Harborview Courtyard · Click or press E'
            }
            hovered={exitHovered}
          />
        </Html>
      </group>
    </>
  );
}
