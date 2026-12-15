import { useEffect, useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WorldSign } from '../ui/WorldSign';
import { LOCATIONS } from '../data/campuses';
import { NPCS } from '../data/npcs';
import { POSTERS } from '../data/posters';
import { useGameStore } from '../store/gameStore';
import type { MinigameId, SceneId } from '../types/game';
import { GlbProp } from './GlbProp';
import { NpcCharacter } from './NpcCharacter';
import {
  PlayerController,
  type InteractableTarget,
  type ObstacleBox,
} from './PlayerController';
import { useRepeatingTexture } from './useTextures';

export interface InteriorRoomProps {
  sceneId: SceneId;
}

interface RoomTheme {
  floorTex: string;
  wallColor: string;
  wainscotColor: string;
  ceilingColor: string;
  lightTint: string;
}

const ROOM_THEMES: Record<string, RoomTheme> = {
  'uni-student-center': {
    floorTex: './textures/wood-floor.jpg',
    wallColor: '#f8f3e8',
    wainscotColor: '#d6c7b2',
    ceilingColor: '#fdfbf7',
    lightTint: '#fff5e4',
  },
  'uni-orientation': {
    floorTex: './textures/wood-floor.jpg',
    wallColor: '#faf4e8',
    wainscotColor: '#b45309',
    ceilingColor: '#fdfbf7',
    lightTint: '#fff6e5',
  },
  'uni-scholarships': {
    floorTex: './textures/wood-floor.jpg',
    wallColor: '#f3faf6',
    wainscotColor: '#0f766e',
    ceilingColor: '#fbfefc',
    lightTint: '#f0fdf4',
  },
  'uni-clubs': {
    floorTex: './textures/wood-floor.jpg',
    wallColor: '#fef9ef',
    wainscotColor: '#d97706',
    ceilingColor: '#fffdf8',
    lightTint: '#fff7e6',
  },
  'uni-library': {
    floorTex: './textures/wood-floor.jpg',
    wallColor: '#f5efe2',
    wainscotColor: '#6b4c35',
    ceilingColor: '#fbf7ee',
    lightTint: '#fff4da',
  },
  'uni-philosophy': {
    floorTex: './textures/wood-floor.jpg',
    wallColor: '#f3efe6',
    wainscotColor: '#785a46',
    ceilingColor: '#faf7f2',
    lightTint: '#fff3dc',
  },
  'uni-history': {
    floorTex: './textures/wood-floor.jpg',
    wallColor: '#f7f3eb',
    wainscotColor: '#7c2d12',
    ceilingColor: '#fcfaf5',
    lightTint: '#fff4e0',
  },
  'uni-literature': {
    floorTex: './textures/wood-floor.jpg',
    wallColor: '#f8f2e9',
    wainscotColor: '#5c2d16',
    ceilingColor: '#fcf9f3',
    lightTint: '#fff2d8',
  },
  'uni-biology': {
    floorTex: './textures/lab-tile.jpg',
    wallColor: '#eff8f4',
    wainscotColor: '#cbd5e1',
    ceilingColor: '#f8fafc',
    lightTint: '#f0fdf4',
  },
  'uni-chemistry': {
    floorTex: './textures/lab-tile.jpg',
    wallColor: '#f0fdfa',
    wainscotColor: '#0d9488',
    ceilingColor: '#f8fafc',
    lightTint: '#ecfeff',
  },
  'uni-physics': {
    floorTex: './textures/lab-tile.jpg',
    wallColor: '#eef2ff',
    wainscotColor: '#1e3a8a',
    ceilingColor: '#f8fafc',
    lightTint: '#eff6ff',
  },
  'uni-engineering': {
    floorTex: './textures/lab-tile.jpg',
    wallColor: '#eef2f9',
    wainscotColor: '#94a3b8',
    ceilingColor: '#f8fafc',
    lightTint: '#eff6ff',
  },
  'uni-cs': {
    floorTex: './textures/lab-tile.jpg',
    wallColor: '#eef2ff',
    wainscotColor: '#4f46e5',
    ceilingColor: '#f8fafc',
    lightTint: '#eef2ff',
  },
  'uni-mech': {
    floorTex: './textures/lab-tile.jpg',
    wallColor: '#f0f7ff',
    wainscotColor: '#334155',
    ceilingColor: '#f8fafc',
    lightTint: '#f0f9ff',
  },
  'uni-rec-center': {
    floorTex: './textures/wood-floor.jpg',
    wallColor: '#f8fafc',
    wainscotColor: '#b91c1c',
    ceilingColor: '#ffffff',
    lightTint: '#fff7ed',
  },
  'cc-student-center': {
    floorTex: './textures/wood-floor.jpg',
    wallColor: '#f0f9ff',
    wainscotColor: '#bae6fd',
    ceilingColor: '#ffffff',
    lightTint: '#f0f9ff',
  },
  'cc-transfer': {
    floorTex: './textures/wood-floor.jpg',
    wallColor: '#f0f9ff',
    wainscotColor: '#0891b2',
    ceilingColor: '#ffffff',
    lightTint: '#f0f9ff',
  },
  'cc-aid': {
    floorTex: './textures/wood-floor.jpg',
    wallColor: '#fefce8',
    wainscotColor: '#0f766e',
    ceilingColor: '#fffef7',
    lightTint: '#fffbeb',
  },
  'cc-career': {
    floorTex: './textures/wood-floor.jpg',
    wallColor: '#f8fafc',
    wainscotColor: '#0369a1',
    ceilingColor: '#ffffff',
    lightTint: '#f0f9ff',
  },
  'cc-culinary': {
    floorTex: './textures/lab-tile.jpg',
    wallColor: '#fffbeb',
    wainscotColor: '#b45309',
    ceilingColor: '#fffdf7',
    lightTint: '#fff7ed',
  },
  'cc-marine': {
    floorTex: './textures/wood-floor.jpg',
    wallColor: '#f0f9ff',
    wainscotColor: '#0e7490',
    ceilingColor: '#f8fafc',
    lightTint: '#ecfeff',
  },
  'cc-nursing': {
    floorTex: './textures/lab-tile.jpg',
    wallColor: '#f8fafc',
    wainscotColor: '#cbd5e1',
    ceilingColor: '#ffffff',
    lightTint: '#f8fafc',
  },
  'cc-allied-health': {
    floorTex: './textures/lab-tile.jpg',
    wallColor: '#fff1f2',
    wainscotColor: '#e11d48',
    ceilingColor: '#ffffff',
    lightTint: '#fff5f5',
  },
  'cc-medlab': {
    floorTex: './textures/lab-tile.jpg',
    wallColor: '#f0fdfa',
    wainscotColor: '#0f766e',
    ceilingColor: '#ffffff',
    lightTint: '#f0fdfa',
  },
  'cc-trades': {
    floorTex: './textures/lab-tile.jpg',
    wallColor: '#e7e5e4',
    wainscotColor: '#57534e',
    ceilingColor: '#f5f5f4',
    lightTint: '#fffbeb',
  },
  'cc-cyber': {
    floorTex: './textures/lab-tile.jpg',
    wallColor: '#f1f5f9',
    wainscotColor: '#0284c7',
    ceilingColor: '#f8fafc',
    lightTint: '#f0f9ff',
  },
  'cc-fab': {
    floorTex: './textures/lab-tile.jpg',
    wallColor: '#eceae6',
    wainscotColor: '#b45309',
    ceilingColor: '#f5f5f4',
    lightTint: '#fffbeb',
  },
};

const RUG_ROOMS = new Set<SceneId>([
  'uni-student-center',
  'uni-orientation',
  'uni-scholarships',
  'uni-clubs',
  'uni-library',
  'uni-philosophy',
  'uni-history',
  'uni-literature',
  'cc-student-center',
  'cc-transfer',
  'cc-aid',
  'cc-career',
]);

const ACTIVITY_LABELS: Record<MinigameId, { title: string; subtitle: string; icon: string }> = {
  syllogisms: {
    title: 'Silly Syllogisms',
    subtitle: 'Logic Challenge',
    icon: '🧩',
  },
  microscope: {
    title: 'Virtual Microscope',
    subtitle: 'Cell Focus Lab',
    icon: '🔬',
  },
  bridge: {
    title: 'Bridge Load Simulator',
    subtitle: 'Structural Stress Test',
    icon: '🌉',
  },
  vitals: {
    title: 'Patient Vitals Check',
    subtitle: 'Clinical Simulation',
    icon: '🩺',
  },
  circuit: {
    title: 'Circuit Breaker Puzzle',
    subtitle: '40-Amp Panel Lab',
    icon: '⚡',
  },
  'cyber-defense': {
    title: 'Cyber Phishing Defense',
    subtitle: 'Security Ops Challenge',
    icon: '🛡️',
  },
};

const ROOM_W = 16;
const ROOM_H = 4.8;
const Z_NORTH = -6.4;
const Z_SOUTH = 8.4;
const ROOM_D = Z_SOUTH - Z_NORTH;
const Z_CENTER = (Z_NORTH + Z_SOUTH) / 2;

function ActivityPulseRing({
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
    <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
      <ringGeometry args={[0.95, 1.25, 32]} />
      <meshBasicMaterial
        color={hovered ? '#fde047' : completed ? '#34d399' : color}
        transparent
        opacity={hovered ? 0.9 : 0.6}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function BlinkingLed({
  position,
  color,
  speed = 2.4,
  phase = 0,
}: {
  position: [number, number, number];
  color: string;
  speed?: number;
  phase?: number;
}) {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((state) => {
    if (!matRef.current) return;
    const t = state.clock.getElapsedTime();
    matRef.current.emissiveIntensity = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * speed + phase));
  });

  return (
    <mesh position={position}>
      <boxGeometry args={[0.07, 0.04, 0.02]} />
      <meshStandardMaterial
        ref={matRef}
        color={color}
        emissive={color}
        emissiveIntensity={0.8}
      />
    </mesh>
  );
}

/** Warm modern-industrial hanging pendant light for CC technical & waterfront rooms. */
function IndustrialPendant({
  position,
  drop = 0.85,
  shadeColor = '#1e293b',
  collarColor = '#d97706',
}: {
  position: [number, number, number];
  drop?: number;
  shadeColor?: string;
  collarColor?: string;
}) {
  return (
    <group position={position}>
      {/* Ceiling steel canopy */}
      <mesh position={[0, -0.03, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.06, 12]} />
        <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.32} />
      </mesh>
      {/* Slender dark-steel downrod */}
      <mesh position={[0, -drop / 2, 0]}>
        <cylinderGeometry args={[0.016, 0.016, drop, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.28} />
      </mesh>
      {/* Metallic accent collar */}
      <mesh position={[0, -drop + 0.04, 0]}>
        <cylinderGeometry args={[0.055, 0.075, 0.08, 12]} />
        <meshStandardMaterial color={collarColor} metalness={0.65} roughness={0.32} />
      </mesh>
      {/* Wide modern-industrial cone dome shade */}
      <mesh position={[0, -drop - 0.08, 0]} castShadow>
        <coneGeometry args={[0.28, 0.22, 16, 1, true]} />
        <meshStandardMaterial
          color={shadeColor}
          metalness={0.62}
          roughness={0.38}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Warm glowing Edison bulb */}
      <mesh position={[0, -drop - 0.14, 0]}>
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

export function InteriorRoom({ sceneId }: InteriorRoomProps) {
  const travelTo = useGameStore((s) => s.travelTo);
  const openNpc = useGameStore((s) => s.openNpc);
  const openPoster = useGameStore((s) => s.openPoster);
  const openMinigame = useGameStore((s) => s.openMinigame);
  const completedTaskIds = useGameStore((s) => s.completedTaskIds);

  const [posterHovered, setPosterHovered] = useState(false);
  const [activityHovered, setActivityHovered] = useState(false);
  const [exitHovered, setExitHovered] = useState(false);

  const loc = LOCATIONS[sceneId];
  const theme = ROOM_THEMES[sceneId] ?? ROOM_THEMES['uni-student-center'];
  const npc = loc.npcId ? NPCS[loc.npcId] : undefined;
  const secondaryNpc = loc.secondaryNpcId ? NPCS[loc.secondaryNpcId] : undefined;
  const poster = loc.posterId ? POSTERS[loc.posterId] : undefined;
  const minigameId = loc.minigameId;

  const floorTexture = useRepeatingTexture(theme.floorTex, [6, 6]);

  const posterTask = loc.tasks.find((t) => t.type === 'poster');
  const posterDone = posterTask ? completedTaskIds.includes(posterTask.id) : false;

  const activityTask = loc.tasks.find((t) => t.type === 'activity');
  const activityDone = activityTask ? completedTaskIds.includes(activityTask.id) : false;

  const outdoorScene: SceneId =
    loc.campus === 'university' ? 'uni-quad' : 'cc-courtyard';
  const parentLoc = loc.parentBuildingId ? LOCATIONS[loc.parentBuildingId] : undefined;
  const exitDestination: SceneId = parentLoc ? parentLoc.id : outdoorScene;
  const exitLabel = parentLoc ? `Back to ${parentLoc.shortName}` : 'Exit to Campus';
  const exitSublabel = parentLoc
    ? 'Return to middle hallway & other rooms'
    : loc.campus === 'university'
    ? 'Return to Maplewood University Quad'
    : 'Return to Harborview CC Courtyard';

  useEffect(() => {
    if (posterHovered || activityHovered || exitHovered) {
      document.body.style.cursor = 'pointer';
    } else {
      document.body.style.cursor = 'auto';
    }
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [posterHovered, activityHovered, exitHovered]);

  const npcPos: [number, number, number] = [-3.0, 0, -1.6];
  const secondaryNpcPos: [number, number, number] = [3.0, 0, -1.6];
  const posterPos: [number, number, number] = [0, 2.25, Z_NORTH + 0.1];
  const activityPos: [number, number, number] = [3.2, 0, -1.0];
  const exitPos: [number, number, number] = [0, 0, Z_SOUTH - 0.1];

  const targets = useMemo<InteractableTarget[]>(() => {
    const list: InteractableTarget[] = [];

    if (npc) {
      list.push({
        id: `npc-${npc.id}`,
        position: npcPos,
        radius: 2.7,
        label: `Talk to ${npc.name}`,
        sublabel: npc.title,
        action: () => openNpc(npc.id),
      });
    }

    if (secondaryNpc) {
      list.push({
        id: `npc-${secondaryNpc.id}`,
        position: secondaryNpcPos,
        radius: 2.7,
        label: `Talk to ${secondaryNpc.name}`,
        sublabel: secondaryNpc.title,
        action: () => openNpc(secondaryNpc.id),
      });
    }

    if (poster) {
      list.push({
        id: `poster-${poster.id}`,
        position: [posterPos[0], 0, Z_NORTH + 1.1],
        radius: 2.8,
        label: `Inspect "${poster.title}" Poster`,
        sublabel: 'Interactive Discipline Tree',
        action: () => openPoster(poster.id),
      });
    }

    if (minigameId) {
      const meta = ACTIVITY_LABELS[minigameId];
      list.push({
        id: `activity-${minigameId}`,
        position: activityPos,
        radius: 2.7,
        label: `Start ${meta.title}`,
        sublabel: meta.subtitle,
        action: () => openMinigame(minigameId),
      });
    }

    list.push({
      id: `exit-${sceneId}`,
      position: exitPos,
      radius: 1.65,
      label: exitLabel,
      sublabel: exitSublabel,
      action: () => travelTo(exitDestination),
    });

    return list;
  }, [
    npc,
    secondaryNpc,
    poster,
    minigameId,
    sceneId,
    exitLabel,
    exitSublabel,
    exitDestination,
    openNpc,
    openPoster,
    openMinigame,
    travelTo,
  ]);

  const obstacles = useMemo<ObstacleBox[]>(() => {
    const list: ObstacleBox[] = [
      // Activity station footprint
      ...(minigameId
        ? [{ minX: 2.3, maxX: 4.1, minZ: -1.8, maxZ: -0.2 }]
        : []),
    ];
    return list;
  }, [minigameId]);

  const showFloorRug = RUG_ROOMS.has(sceneId);

  return (
    <>
      {/* Warm indoor lighting */}
      <color attach="background" args={['#dbeafe']} />
      <hemisphereLight args={[theme.lightTint, '#94a3b8', 0.95]} />
      <directionalLight
        position={[5, 7, 5]}
        intensity={0.95}
        color={theme.lightTint}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        shadow-bias={-0.0005}
      />
      <pointLight position={[0, ROOM_H - 0.5, -2.0]} intensity={1.15} distance={18} color="#fff7ed" />
      <pointLight position={[0, ROOM_H - 0.5, 4.0]} intensity={0.85} distance={16} color="#fff7ed" />

      {/* Player controller */}
      <PlayerController
        bounds={{
          minX: -ROOM_W / 2 + 0.55,
          maxX: ROOM_W / 2 - 0.55,
          minZ: Z_NORTH + 0.75,
          maxZ: Z_SOUTH - 0.55,
        }}
        obstacles={obstacles}
        targets={targets}
        moveSpeed={5.2}
      />

      {/* Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, Z_CENTER]}
        receiveShadow
      >
        <planeGeometry args={[ROOM_W, ROOM_D]} />
        <meshStandardMaterial map={floorTexture} roughness={0.8} />
      </mesh>

      {/* Soft Center Floor Rug in Humanities & Student Rooms */}
      {showFloorRug && (
        <group position={[0, 0.012, 1.4]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[7.8, 5.4]} />
            <meshStandardMaterial color={theme.wainscotColor} roughness={0.92} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow>
            <planeGeometry args={[7.2, 4.8]} />
            <meshStandardMaterial color={theme.wallColor} roughness={0.95} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} receiveShadow>
            <planeGeometry args={[6.4, 4.0]} />
            <meshStandardMaterial
              color={loc.color}
              transparent
              opacity={0.14}
              roughness={0.95}
            />
          </mesh>
        </group>
      )}

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM_H, Z_CENTER]}>
        <planeGeometry args={[ROOM_W, ROOM_D]} />
        <meshStandardMaterial color={theme.ceilingColor} roughness={0.9} />
      </mesh>

      {/* Subtle Ceiling Beams */}
      {[-3.4, 1.0, 5.4].map((bz) => (
        <mesh key={`beam-${bz}`} position={[0, ROOM_H - 0.12, bz]}>
          <boxGeometry args={[ROOM_W - 0.16, 0.22, 0.24]} />
          <meshStandardMaterial color={theme.wainscotColor} roughness={0.78} />
        </mesh>
      ))}

      {/* Warm Crown Molding Perimeter */}
      <mesh position={[0, ROOM_H - 0.08, Z_NORTH + 0.11]}>
        <boxGeometry args={[ROOM_W, 0.16, 0.08]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.75} />
      </mesh>
      <mesh position={[0, ROOM_H - 0.08, Z_SOUTH - 0.11]}>
        <boxGeometry args={[ROOM_W, 0.16, 0.08]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.75} />
      </mesh>
      <mesh position={[-ROOM_W / 2 + 0.11, ROOM_H - 0.08, Z_CENTER]}>
        <boxGeometry args={[0.08, 0.16, ROOM_D]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.75} />
      </mesh>
      <mesh position={[ROOM_W / 2 - 0.11, ROOM_H - 0.08, Z_CENTER]}>
        <boxGeometry args={[0.08, 0.16, ROOM_D]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.75} />
      </mesh>

      {/* Recessed ceiling light panels */}
      {[-4.0, 4.0].map((lx) =>
        [-2.0, 3.4].map((lz) => (
          <mesh key={`light-${lx}-${lz}`} position={[lx, ROOM_H - 0.04, lz]}>
            <boxGeometry args={[1.9, 0.08, 0.95]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#fffbeb"
              emissiveIntensity={0.85}
            />
          </mesh>
        ))
      )}

      {/* North Wall (z = Z_NORTH) */}
      <mesh position={[0, ROOM_H / 2, Z_NORTH]} receiveShadow>
        <boxGeometry args={[ROOM_W, ROOM_H, 0.16]} />
        <meshStandardMaterial color={theme.wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.55, Z_NORTH + 0.09]} receiveShadow>
        <boxGeometry args={[ROOM_W, 1.1, 0.04]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.8} />
      </mesh>

      {/* South Wall (z = Z_SOUTH) */}
      <mesh position={[0, ROOM_H / 2, Z_SOUTH]} receiveShadow>
        <boxGeometry args={[ROOM_W, ROOM_H, 0.16]} />
        <meshStandardMaterial color={theme.wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.55, Z_SOUTH - 0.09]} receiveShadow>
        <boxGeometry args={[ROOM_W, 1.1, 0.04]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.8} />
      </mesh>

      {/* West Wall (x = -ROOM_W / 2) */}
      <mesh position={[-ROOM_W / 2, ROOM_H / 2, Z_CENTER]} receiveShadow>
        <boxGeometry args={[0.16, ROOM_H, ROOM_D]} />
        <meshStandardMaterial color={theme.wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[-ROOM_W / 2 + 0.09, 0.55, Z_CENTER]} receiveShadow>
        <boxGeometry args={[0.04, 1.1, ROOM_D]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.8} />
      </mesh>

      {/* East Wall (x = +ROOM_W / 2) */}
      <mesh position={[ROOM_W / 2, ROOM_H / 2, Z_CENTER]} receiveShadow>
        <boxGeometry args={[0.16, ROOM_H, ROOM_D]} />
        <meshStandardMaterial color={theme.wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[ROOM_W / 2 - 0.09, 0.55, Z_CENTER]} receiveShadow>
        <boxGeometry args={[0.04, 1.1, ROOM_D]} />
        <meshStandardMaterial color={theme.wainscotColor} roughness={0.8} />
      </mesh>

      {/* Taller bright daylight windows on West & East walls (clear of z=2.2 wing doors) */}
      {[-1, 1].map((side) =>
        [-2.8, 5.4].map((wz) => (
          <group
            key={`win-${side}-${wz}`}
            position={[side * (ROOM_W / 2 - 0.11), 2.65, wz]}
            rotation={[0, side === -1 ? Math.PI / 2 : -Math.PI / 2, 0]}
          >
            {/* Window trim */}
            <mesh>
              <boxGeometry args={[2.5, 2.35, 0.08]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.6} />
            </mesh>
            {/* Sunlit sky glass */}
            <mesh position={[0, 0, 0.03]}>
              <boxGeometry args={[2.24, 2.08, 0.05]} />
              <meshStandardMaterial
                color="#bae6fd"
                emissive="#e0f2fe"
                emissiveIntensity={0.68}
                roughness={0.2}
              />
            </mesh>
            {/* Vertical & horizontal mullions */}
            <mesh position={[0, 0, 0.06]}>
              <boxGeometry args={[0.07, 2.08, 0.04]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[0, 0.2, 0.06]}>
              <boxGeometry args={[2.24, 0.07, 0.04]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
          </group>
        ))
      )}

      {/* Room Accent Header Strip on North Wall */}
      <mesh position={[0, ROOM_H - 0.34, Z_NORTH + 0.1]}>
        <boxGeometry args={[ROOM_W - 0.2, 0.32, 0.06]} />
        <meshStandardMaterial color={loc.color} roughness={0.5} />
      </mesh>

      {/* ============ INTERACTIVE DISCIPLINE TREE POSTER ============ */}
      {poster && (
        <group
          position={posterPos}
          onClick={(e) => {
            e.stopPropagation();
            openPoster(poster.id);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setPosterHovered(true);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setPosterHovered(false);
          }}
        >
          {/* Glowing backing frame */}
          <mesh castShadow>
            <boxGeometry args={[2.7, 1.85, 0.1]} />
            <meshStandardMaterial
              color={posterHovered ? '#fde047' : poster.accentColor}
              emissive={posterHovered ? '#f59e0b' : poster.accentColor}
              emissiveIntensity={posterHovered ? 0.65 : 0.28}
              roughness={0.4}
            />
          </mesh>
          {/* Poster paper canvas */}
          <mesh position={[0, 0, 0.06]}>
            <boxGeometry args={[2.46, 1.62, 0.03]} />
            <meshStandardMaterial color="#ffffff" roughness={0.7} />
          </mesh>
          {/* Stylized tree graphic header & nodes on the poster */}
          <mesh position={[0, 0.52, 0.085]}>
            <boxGeometry args={[1.6, 0.26, 0.02]} />
            <meshStandardMaterial color={poster.accentColor} />
          </mesh>
          {[-0.75, 0, 0.75].map((nx, idx) => (
            <group key={idx} position={[nx, -0.05, 0.085]}>
              <mesh>
                <boxGeometry args={[0.56, 0.42, 0.02]} />
                <meshStandardMaterial color="#e2e8f0" />
              </mesh>
              <mesh position={[0, 0.14, 0.012]}>
                <boxGeometry args={[0.48, 0.09, 0.01]} />
                <meshStandardMaterial color={poster.accentColor} />
              </mesh>
            </group>
          ))}
          {/* Floor indicator strip under poster */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.22, 0.85]}>
            <ringGeometry args={[0.58, 0.8, 28]} />
            <meshBasicMaterial
              color={posterHovered ? '#fde047' : posterDone ? '#34d399' : poster.accentColor}
              transparent
              opacity={posterHovered ? 0.85 : 0.55}
              side={THREE.DoubleSide}
            />
          </mesh>

          <Html position={[0, 1.25, 0.2]} center distanceFactor={9} zIndexRange={[10, 0]}>
            <WorldSign
              size="sm"
              icon={posterDone ? '✓' : '🗺️'}
              title="Discipline Poster"
              subtitle="Click or press E"
              hovered={posterHovered}
            />
          </Html>
        </group>
      )}

      {/* ============ INTERACTIVE NPC CHARACTER ============ */}
      {npc && (
        <NpcCharacter
          npc={npc}
          position={npcPos}
          rotationY={0.32}
          onInteract={() => openNpc(npc.id)}
        />
      )}

      {/* ============ SECONDARY NPC CHARACTER (e.g. Financial Aid Counselor) ============ */}
      {secondaryNpc && (
        <NpcCharacter
          npc={secondaryNpc}
          position={secondaryNpcPos}
          rotationY={-0.32}
          onInteract={() => openNpc(secondaryNpc.id)}
        />
      )}

      {/* ============ INTERACTIVE HANDS-ON ACTIVITY STATION ============ */}
      {minigameId && (
        <group
          position={activityPos}
          onClick={(e) => {
            e.stopPropagation();
            openMinigame(minigameId);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setActivityHovered(true);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setActivityHovered(false);
          }}
        >
          <ActivityPulseRing
            color={loc.color}
            hovered={activityHovered}
            completed={activityDone}
          />

          {/* Scene-specific interactive 3D prop */}
          {sceneId === 'uni-philosophy' && (
            <GlbProp model="podium" position={[0, 0, 0]} rotation={[0, -0.35, 0]} scale={1.08} />
          )}

          {sceneId === 'uni-biology' && (
            <group>
              <GlbProp model="lab-table" position={[0, 0, 0]} rotation={[0, -0.25, 0]} />
              <GlbProp model="microscope" position={[0, 0.92, 0.05]} rotation={[0, -0.4, 0]} scale={1.25} />
            </group>
          )}

          {sceneId === 'uni-engineering' && (
            <group>
              {/* Sturdy test table pedestal */}
              <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
                <boxGeometry args={[2.1, 0.84, 1.1]} />
                <meshStandardMaterial color="#334155" roughness={0.6} />
              </mesh>
              <GlbProp model="bridge-model" position={[0, 0.85, 0]} rotation={[0, -0.2, 0]} scale={1.05} />
            </group>
          )}

          {sceneId === 'cc-nursing' && (
            <GlbProp model="medical-cart" position={[0, 0, 0]} rotation={[0, -0.45, 0]} scale={1.1} />
          )}

          {sceneId === 'cc-trades' && (
            <GlbProp model="workbench" position={[0, 0, 0]} rotation={[0, -0.3, 0]} scale={1.05} />
          )}

          {sceneId === 'cc-cyber' && (
            <group rotation={[0, -0.32, 0]}>
              {/* Sleek dark security console desk */}
              <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
                <boxGeometry args={[1.95, 0.08, 0.96]} />
                <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.45} />
              </mesh>
              {/* Glowing cyan desk edge trim */}
              <mesh position={[0, 0.78, 0.485]}>
                <boxGeometry args={[1.92, 0.035, 0.02]} />
                <meshStandardMaterial
                  color="#22d3ee"
                  emissive="#06b6d4"
                  emissiveIntensity={0.85}
                />
              </mesh>
              {/* Pedestal legs */}
              {[-0.84, 0.84].map((lx) => (
                <mesh key={lx} position={[lx, 0.39, 0]} castShadow>
                  <boxGeometry args={[0.12, 0.78, 0.84]} />
                  <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.4} />
                </mesh>
              ))}
              {/* Central glowing security ops terminal & angled side monitors */}
              {[
                { x: -0.62, z: -0.14, rotY: 0.28, col: '#0ea5e9' },
                { x: 0, z: -0.24, rotY: 0, col: '#22d3ee' },
                { x: 0.62, z: -0.14, rotY: -0.28, col: '#10b981' },
              ].map((mon, idx) => (
                <group key={idx} position={[mon.x, 1.18, mon.z]} rotation={[0, mon.rotY, 0]}>
                  <mesh castShadow>
                    <boxGeometry args={[0.62, 0.44, 0.05]} />
                    <meshStandardMaterial color="#0f172a" roughness={0.35} />
                  </mesh>
                  <mesh position={[0, 0, 0.03]}>
                    <boxGeometry args={[0.55, 0.37, 0.015]} />
                    <meshStandardMaterial
                      color="#083344"
                      emissive={mon.col}
                      emissiveIntensity={0.85}
                      roughness={0.2}
                    />
                  </mesh>
                  <mesh position={[0, -0.28, -0.02]}>
                    <boxGeometry args={[0.07, 0.16, 0.06]} />
                    <meshStandardMaterial color="#475569" />
                  </mesh>
                </group>
              ))}
              {/* Illuminated keyboard & alert LED strip */}
              <mesh position={[0, 0.835, 0.18]}>
                <boxGeometry args={[0.72, 0.03, 0.24]} />
                <meshStandardMaterial
                  color="#1e293b"
                  emissive="#0284c7"
                  emissiveIntensity={0.45}
                />
              </mesh>
              <BlinkingLed position={[-0.65, 0.84, 0.34]} color="#22d3ee" speed={3.2} phase={0.2} />
              <BlinkingLed position={[-0.52, 0.84, 0.34]} color="#34d399" speed={2.6} phase={1.1} />
              <BlinkingLed position={[0.65, 0.84, 0.34]} color="#f59e0b" speed={4.0} phase={2.0} />
            </group>
          )}

          {/* Forgiving click hitbox for activity */}
          <mesh position={[0, 1.0, 0]}>
            <cylinderGeometry args={[1.15, 1.15, 2.0, 12]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>

          <Html position={[0, 2.25, 0]} center distanceFactor={9} zIndexRange={[10, 0]}>
            <WorldSign
              size="sm"
              tone="shuttle"
              icon={activityDone ? '✓' : ACTIVITY_LABELS[minigameId].icon}
              title={ACTIVITY_LABELS[minigameId].title}
              subtitle="Hands-on activity · click or press E"
              hovered={activityHovered}
            />
          </Html>
        </group>
      )}

      {/* ============ ROOM-SPECIFIC DECOR & FURNITURE ============ */}
      {sceneId === 'uni-orientation' && (
        <>
          {/* Warm Welcome & Advising Desk */}
          <mesh position={[-3.0, 0.5, -3.5]} castShadow receiveShadow>
            <boxGeometry args={[2.9, 1.0, 0.92]} />
            <meshStandardMaterial color="#b45309" roughness={0.62} />
          </mesh>
          <mesh position={[-3.0, 1.03, -3.5]} castShadow>
            <boxGeometry args={[3.05, 0.08, 1.04]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.42} />
          </mesh>
          {/* Student orientation pamphlets on desk */}
          {[-0.85, -0.35, 0.15].map((px, i) => (
            <mesh key={i} position={[-3.0 + px, 1.1, -3.35]} castShadow>
              <boxGeometry args={[0.28, 0.06, 0.34]} />
              <meshStandardMaterial
                color={i === 0 ? '#d97706' : i === 1 ? '#2563eb' : '#059669'}
                roughness={0.55}
              />
            </mesh>
          ))}
          {/* Campus Welcome Banner on East Wall */}
          <group position={[ROOM_W / 2 - 0.14, 2.55, 1.3]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh>
              <boxGeometry args={[3.1, 1.35, 0.06]} />
              <meshStandardMaterial color="#b45309" roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.54, 0.04]}>
              <boxGeometry args={[2.85, 0.14, 0.02]} />
              <meshStandardMaterial color="#fde68a" roughness={0.4} />
            </mesh>
            <Html position={[0, -0.04, 0.1]} center distanceFactor={9} zIndexRange={[10, 0]}>
              <WorldSign
                size="sm"
                tone="uni"
                icon="🏛️"
                title="Welcome to Maplewood!"
                subtitle="Advising · Tours · Campus Life"
              />
            </Html>
          </group>
          <GlbProp model="bookshelf" position={[-6.0, 0, -5.5]} />
          <GlbProp model="bookshelf" position={[6.0, 0, -5.5]} />
          <GlbProp model="bench" position={[-5.4, 0, 2.8]} rotation={[0, Math.PI / 2, 0]} />
          <GlbProp model="bench" position={[5.2, 0, 2.8]} rotation={[0, -Math.PI / 2, 0]} />
        </>
      )}

      {sceneId === 'uni-scholarships' && (
        <>
          {/* Warm Gold & Emerald Counselor Desk */}
          <group position={[-3.0, 0, -3.5]}>
            <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.8, 0.96, 0.95]} />
              <meshStandardMaterial color="#0f766e" roughness={0.52} />
            </mesh>
            <mesh position={[0, 1.0, 0]} castShadow>
              <boxGeometry args={[2.95, 0.08, 1.08]} />
              <meshStandardMaterial color="#fef3c7" roughness={0.4} />
            </mesh>
            {/* Gold brass desk nameplate */}
            <mesh position={[0.6, 1.09, 0.34]} rotation={[-0.25, 0, 0]}>
              <boxGeometry args={[0.55, 0.12, 0.06]} />
              <meshStandardMaterial color="#eab308" metalness={0.75} roughness={0.28} />
            </mesh>
            {/* Laptop on desk */}
            <mesh position={[-0.55, 1.06, 0.05]}>
              <boxGeometry args={[0.46, 0.03, 0.34]} />
              <meshStandardMaterial color="#334155" roughness={0.4} />
            </mesh>
            <mesh position={[-0.55, 1.21, -0.11]} rotation={[0.18, 0, 0]}>
              <boxGeometry args={[0.46, 0.3, 0.025]} />
              <meshStandardMaterial color="#1e293b" emissive="#10b981" emissiveIntensity={0.25} />
            </mesh>
          </group>

          {/* Framed "FAFSA & Scholarships" Board on East Wall */}
          <group position={[ROOM_W / 2 - 0.14, 2.45, 1.2]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh castShadow>
              <boxGeometry args={[3.2, 1.65, 0.08]} />
              <meshStandardMaterial color="#b45309" metalness={0.4} roughness={0.45} />
            </mesh>
            <mesh position={[0, 0, 0.045]}>
              <boxGeometry args={[2.96, 1.42, 0.02]} />
              <meshStandardMaterial color="#064e3b" roughness={0.7} />
            </mesh>
            <Html position={[0, 0, 0.12]} center distanceFactor={9} zIndexRange={[10, 0]}>
              <WorldSign
                size="sm"
                tone="cc"
                icon="🎓"
                title="FAFSA & Scholarships"
                subtitle="Grants · Merit Aid · Work-Study"
              />
            </Html>
          </group>

          {/* Tall Filing Cabinets near Northeast Corner */}
          {[4.6, 5.65].map((fx, idx) => (
            <group key={idx} position={[fx, 0, -5.4]}>
              <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.82, 1.7, 0.72]} />
                <meshStandardMaterial color="#d6d3d1" roughness={0.5} metalness={0.2} />
              </mesh>
              {[0.32, 0.72, 1.12, 1.48].map((dy, dIdx) => (
                <group key={dIdx} position={[0, dy, 0.37]}>
                  <mesh>
                    <boxGeometry args={[0.7, 0.3, 0.02]} />
                    <meshStandardMaterial color="#e7e5e4" roughness={0.45} />
                  </mesh>
                  <mesh position={[0, 0.02, 0.025]}>
                    <boxGeometry args={[0.2, 0.04, 0.03]} />
                    <meshStandardMaterial color="#d97706" metalness={0.7} roughness={0.3} />
                  </mesh>
                </group>
              ))}
            </group>
          ))}

          {/* Cozy Visitor Chairs & Side Table */}
          {[0.4, 2.2].map((cz, i) => (
            <group key={i} position={[4.5, 0, cz]} rotation={[0, -Math.PI / 2, 0]}>
              <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.82, 0.18, 0.76]} />
                <meshStandardMaterial color="#0f766e" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.82, -0.3]} castShadow>
                <boxGeometry args={[0.82, 0.64, 0.16]} />
                <meshStandardMaterial color="#0f766e" roughness={0.85} />
              </mesh>
              {[-0.38, 0.38].map((ax) => (
                <mesh key={ax} position={[ax, 0.6, 0.02]} castShadow>
                  <boxGeometry args={[0.12, 0.32, 0.72]} />
                  <meshStandardMaterial color="#115e59" roughness={0.85} />
                </mesh>
              ))}
              {[
                [-0.32, -0.28],
                [0.32, -0.28],
                [-0.32, 0.28],
                [0.32, 0.28],
              ].map(([lx, lz], li) => (
                <mesh key={li} position={[lx, 0.18, lz]}>
                  <cylinderGeometry args={[0.035, 0.028, 0.36, 8]} />
                  <meshStandardMaterial color="#5c3a21" roughness={0.65} />
                </mesh>
              ))}
            </group>
          ))}
          <GlbProp model="bookshelf" position={[-6.0, 0, -5.5]} />
        </>
      )}

      {sceneId === 'uni-student-center' && (
        <>
          {/* Welcome Desk */}
          <mesh position={[-3.0, 0.5, -3.5]} castShadow receiveShadow>
            <boxGeometry args={[2.8, 1.0, 0.9]} />
            <meshStandardMaterial color="#b45309" roughness={0.65} />
          </mesh>
          <mesh position={[-3.0, 1.02, -3.5]} castShadow>
            <boxGeometry args={[2.95, 0.08, 1.02]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.45} />
          </mesh>
          {/* Scholarships & Financial Aid Desk behind Rosa Delgado */}
          <group position={[3.0, 0, -3.5]}>
            <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.7, 1.0, 0.9]} />
              <meshStandardMaterial color="#0f766e" roughness={0.55} />
            </mesh>
            <mesh position={[0, 1.02, 0]} castShadow>
              <boxGeometry args={[2.85, 0.08, 1.02]} />
              <meshStandardMaterial color="#ccfbf1" roughness={0.4} />
            </mesh>
            <Html position={[0, 1.55, 0.35]} center distanceFactor={9} zIndexRange={[10, 0]}>
              <WorldSign
                size="sm"
                tone="cc"
                icon="🎓"
                title="Scholarships & Aid"
                subtitle="Free grants & FAFSA help"
              />
            </Html>
          </group>
          <GlbProp model="bookshelf" position={[-6.0, 0, -5.5]} rotation={[0, 0, 0]} />
          <GlbProp model="bookshelf" position={[6.0, 0, -5.5]} rotation={[0, 0, 0]} />
          <GlbProp model="bench" position={[-5.4, 0, 2.8]} rotation={[0, Math.PI / 2, 0]} />
          <GlbProp model="bench" position={[5.2, 0, 5.4]} rotation={[0, Math.PI, 0]} />
          {/* Campus Banner on West Wall */}
          <mesh position={[-ROOM_W / 2 + 0.14, 2.55, 1.3]} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[2.8, 1.25, 0.06]} />
            <meshStandardMaterial color="#d97706" roughness={0.6} />
          </mesh>
        </>
      )}

      {sceneId === 'uni-clubs' && (
        <>
          {/* Club Fair Table with Colorful Brochure Stacks */}
          <group position={[4.2, 0, -1.6]}>
            {/* Tablecloth base */}
            <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.8, 0.88, 1.15]} />
              <meshStandardMaterial color="#d97706" roughness={0.75} />
            </mesh>
            {/* Table runner */}
            <mesh position={[0, 0.89, 0]}>
              <boxGeometry args={[2.85, 0.03, 0.55]} />
              <meshStandardMaterial color="#fef3c7" roughness={0.65} />
            </mesh>
            {/* Colorful brochure stacks */}
            {[
              { x: -0.95, color: '#ef4444' },
              { x: -0.48, color: '#3b82f6' },
              { x: 0.0, color: '#10b981' },
              { x: 0.48, color: '#8b5cf6' },
              { x: 0.95, color: '#f59e0b' },
            ].map((stack, i) => (
              <mesh key={i} position={[stack.x, 0.96, 0.25]} castShadow>
                <boxGeometry args={[0.3, 0.12, 0.4]} />
                <meshStandardMaterial color={stack.color} roughness={0.5} />
              </mesh>
            ))}
            {/* Tri-fold club fair display board */}
            <mesh position={[0, 1.32, -0.32]} castShadow>
              <boxGeometry args={[1.6, 0.85, 0.06]} />
              <meshStandardMaterial color="#1e3a8a" roughness={0.55} />
            </mesh>
            <mesh position={[-0.98, 1.32, -0.16]} rotation={[0, 0.55, 0]} castShadow>
              <boxGeometry args={[0.6, 0.85, 0.06]} />
              <meshStandardMaterial color="#2563eb" roughness={0.55} />
            </mesh>
            <mesh position={[0.98, 1.32, -0.16]} rotation={[0, -0.55, 0]} castShadow>
              <boxGeometry args={[0.6, 0.85, 0.06]} />
              <meshStandardMaterial color="#2563eb" roughness={0.55} />
            </mesh>
          </group>

          {/* Large Globe / Study-Abroad Display Pedestal */}
          <group position={[4.8, 0, 2.8]}>
            {/* Wooden pedestal */}
            <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.55, 0.65, 1.04, 16]} />
              <meshStandardMaterial color="#78350f" roughness={0.6} />
            </mesh>
            {/* Brass meridian arc */}
            <mesh position={[0, 1.62, 0]} rotation={[0, 0.4, 0.32]}>
              <torusGeometry args={[0.58, 0.03, 10, 28]} />
              <meshStandardMaterial color="#d4a338" metalness={0.75} roughness={0.28} />
            </mesh>
            {/* Blue ocean globe sphere */}
            <mesh position={[0, 1.62, 0]} castShadow>
              <sphereGeometry args={[0.48, 24, 24]} />
              <meshStandardMaterial color="#0284c7" roughness={0.45} />
            </mesh>
            {/* Stylized green continents */}
            <mesh position={[0.26, 1.78, 0.34]}>
              <sphereGeometry args={[0.16, 12, 12]} />
              <meshStandardMaterial color="#22c55e" roughness={0.7} />
            </mesh>
            <mesh position={[-0.28, 1.56, 0.34]}>
              <sphereGeometry args={[0.18, 12, 12]} />
              <meshStandardMaterial color="#16a34a" roughness={0.7} />
            </mesh>
            <mesh position={[0.1, 1.48, -0.4]}>
              <sphereGeometry args={[0.19, 12, 12]} />
              <meshStandardMaterial color="#22c55e" roughness={0.7} />
            </mesh>
          </group>

          {/* Colorful Pennants on the East Wall */}
          <group position={[ROOM_W / 2 - 0.14, 2.75, 1.1]} rotation={[0, -Math.PI / 2, 0]}>
            {[
              { x: -1.8, color: '#dc2626' },
              { x: -0.9, color: '#2563eb' },
              { x: 0.0, color: '#d97706' },
              { x: 0.9, color: '#059669' },
              { x: 1.8, color: '#7c3aed' },
            ].map((p, idx) => (
              <mesh key={idx} position={[p.x, 0, 0]} rotation={[0, 0, Math.PI]}>
                <coneGeometry args={[0.34, 0.95, 3]} />
                <meshStandardMaterial color={p.color} roughness={0.55} />
              </mesh>
            ))}
          </group>

          {/* Cozy Lounge Benches & Bookshelves */}
          <GlbProp model="bench" position={[-5.4, 0, -3.8]} rotation={[0, Math.PI / 4, 0]} />
          <GlbProp model="bench" position={[4.6, 0, 5.6]} rotation={[0, Math.PI, 0]} />
          <GlbProp model="bookshelf" position={[-6.0, 0, -5.5]} />
          <GlbProp model="bookshelf" position={[6.0, 0, -5.5]} />
        </>
      )}

      {sceneId === 'uni-library' && (
        <>
          {/* Grand rows of bookshelves lining the reading hall */}
          <GlbProp model="bookshelf" position={[-6.0, 0, -5.6]} />
          <GlbProp model="bookshelf" position={[-2.8, 0, -5.6]} />
          <GlbProp model="bookshelf" position={[2.8, 0, -5.6]} />
          <GlbProp model="bookshelf" position={[6.0, 0, -5.6]} />
          <GlbProp model="bookshelf" position={[-6.8, 0, 1.0]} rotation={[0, Math.PI / 2, 0]} />
          <GlbProp model="bookshelf" position={[6.8, 0, 1.0]} rotation={[0, -Math.PI / 2, 0]} />

          {/* Two classic wooden reading tables with emerald banker lamps */}
          {[-3.2, 3.2].map((tx) => (
            <group key={tx} position={[tx, 0, 1.0]}>
              <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
                <boxGeometry args={[2.5, 0.09, 1.3]} />
                <meshStandardMaterial color="#6b3f22" roughness={0.62} />
              </mesh>
              {[
                [-1.08, -0.5],
                [1.08, -0.5],
                [-1.08, 0.5],
                [1.08, 0.5],
              ].map(([lx, lz], i) => (
                <mesh key={i} position={[lx, 0.39, lz]} castShadow>
                  <boxGeometry args={[0.09, 0.78, 0.09]} />
                  <meshStandardMaterial color="#4a2b17" roughness={0.72} />
                </mesh>
              ))}
              {/* Brass & emerald banker lamp */}
              <mesh position={[0, 0.86, 0]}>
                <cylinderGeometry args={[0.1, 0.12, 0.06, 12]} />
                <meshStandardMaterial color="#d4a338" metalness={0.7} roughness={0.35} />
              </mesh>
              <mesh position={[0, 1.04, 0]}>
                <cylinderGeometry args={[0.025, 0.025, 0.32, 8]} />
                <meshStandardMaterial color="#d4a338" metalness={0.7} roughness={0.35} />
              </mesh>
              <mesh position={[0, 1.2, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.11, 0.11, 0.34, 10, 1, false, 0, Math.PI]} />
                <meshStandardMaterial
                  color="#15803d"
                  emissive="#22c55e"
                  emissiveIntensity={0.45}
                  roughness={0.25}
                />
              </mesh>
            </group>
          ))}

          {/* Sunlit central rotunda skylight oculus */}
          <mesh position={[0, ROOM_H - 0.04, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.2, 2.6, 32]} />
            <meshStandardMaterial color="#d9cdb4" roughness={0.7} />
          </mesh>
          <mesh position={[0, ROOM_H - 0.02, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[2.2, 32]} />
            <meshStandardMaterial
              color="#fff9db"
              emissive="#fde68a"
              emissiveIntensity={0.65}
            />
          </mesh>

          {/* Center Archive & Glossary Podium (clickable) */}
          <group
            position={[0, 0, -3.2]}
            onClick={(e) => {
              e.stopPropagation();
              useGameStore.getState().openMap('glossary');
            }}
          >
            <GlbProp model="podium" position={[0, 0, 0]} scale={1.0} />
            <Html position={[0, 1.85, 0]} center distanceFactor={9} zIndexRange={[10, 0]}>
              <WorldSign
                size="sm"
                tone="uni"
                icon="📖"
                title="Campus Glossary Archive"
                subtitle="Click to browse college terms"
              />
            </Html>
          </group>
        </>
      )}

      {sceneId === 'uni-philosophy' && (
        <>
          <GlbProp model="bookshelf" position={[-5.8, 0, -5.5]} />
          <GlbProp model="bookshelf" position={[5.8, 0, -5.5]} />
          <GlbProp model="bench" position={[-5.6, 0, 3.2]} rotation={[0, Math.PI / 2, 0]} />
          {/* Classic green seminar chalkboard on West wall (clear of East wing door) */}
          <group position={[-ROOM_W / 2 + 0.14, 2.25, 1.3]} rotation={[0, Math.PI / 2, 0]}>
            <mesh>
              <boxGeometry args={[3.4, 1.55, 0.08]} />
              <meshStandardMaterial color="#78350f" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0, 0.04]}>
              <boxGeometry args={[3.15, 1.32, 0.03]} />
              <meshStandardMaterial color="#14532d" roughness={0.9} />
            </mesh>
          </group>
        </>
      )}

      {sceneId === 'uni-history' && (
        <>
          {/* Museum Exhibit Pedestal 1: Golden Amphora / Vessel */}
          <group position={[4.2, 0, -1.4]}>
            <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.15, 1.0, 1.15]} />
              <meshStandardMaterial color="#5c2d16" roughness={0.62} />
            </mesh>
            <mesh position={[0, 1.02, 0]}>
              <boxGeometry args={[0.92, 0.06, 0.92]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.85} />
            </mesh>
            {/* Golden artifact */}
            <mesh position={[0, 1.32, 0]} castShadow>
              <cylinderGeometry args={[0.16, 0.24, 0.5, 16]} />
              <meshStandardMaterial color="#eab308" metalness={0.82} roughness={0.22} />
            </mesh>
            <mesh position={[0, 1.62, 0]}>
              <cylinderGeometry args={[0.2, 0.1, 0.16, 16]} />
              <meshStandardMaterial color="#facc15" metalness={0.82} roughness={0.22} />
            </mesh>
            {/* Glass display case */}
            <mesh position={[0, 1.52, 0]}>
              <boxGeometry args={[1.05, 1.02, 1.05]} />
              <meshStandardMaterial
                color="#e0f2fe"
                transparent
                opacity={0.26}
                roughness={0.12}
              />
            </mesh>
          </group>

          {/* Museum Exhibit Pedestal 2: Golden Medallion & Scroll */}
          <group position={[4.2, 0, 2.2]}>
            <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.15, 1.0, 1.15]} />
              <meshStandardMaterial color="#5c2d16" roughness={0.62} />
            </mesh>
            <mesh position={[0, 1.02, 0]}>
              <boxGeometry args={[0.92, 0.06, 0.92]} />
              <meshStandardMaterial color="#1e3a8a" roughness={0.85} />
            </mesh>
            {/* Golden crown / ring artifact */}
            <mesh position={[0, 1.24, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[0.24, 0.065, 12, 24]} />
              <meshStandardMaterial color="#f59e0b" metalness={0.85} roughness={0.2} />
            </mesh>
            <mesh position={[0, 1.12, 0.24]} rotation={[0, 0.2, Math.PI / 2]}>
              <cylinderGeometry args={[0.055, 0.055, 0.58, 12]} />
              <meshStandardMaterial color="#fef3c7" roughness={0.75} />
            </mesh>
            {/* Glass display case */}
            <mesh position={[0, 1.52, 0]}>
              <boxGeometry args={[1.05, 1.02, 1.05]} />
              <meshStandardMaterial
                color="#e0f2fe"
                transparent
                opacity={0.26}
                roughness={0.12}
              />
            </mesh>
          </group>

          {/* Framed Historical Map & Art Canvases on East Wall */}
          {[
            { z: -0.2, bg: '#f5e6c8', accent: '#9a3412', secondary: '#1d4ed8' },
            { z: 2.5, bg: '#e7e5e4', accent: '#7c2d12', secondary: '#b45309' },
          ].map((art, i) => (
            <group
              key={i}
              position={[ROOM_W / 2 - 0.14, 2.5, art.z]}
              rotation={[0, -Math.PI / 2, 0]}
            >
              {/* Ornate gold-bronze frame */}
              <mesh castShadow>
                <boxGeometry args={[2.1, 1.45, 0.08]} />
                <meshStandardMaterial color="#92400e" metalness={0.45} roughness={0.45} />
              </mesh>
              <mesh position={[0, 0, 0.045]}>
                <boxGeometry args={[1.86, 1.22, 0.03]} />
                <meshStandardMaterial color={art.bg} roughness={0.8} />
              </mesh>
              <mesh position={[-0.35, 0.12, 0.065]}>
                <boxGeometry args={[0.75, 0.48, 0.015]} />
                <meshStandardMaterial color={art.accent} roughness={0.75} />
              </mesh>
              <mesh position={[0.42, -0.18, 0.065]}>
                <boxGeometry args={[0.68, 0.44, 0.015]} />
                <meshStandardMaterial color={art.secondary} roughness={0.75} />
              </mesh>
            </group>
          ))}

          {/* Archive Bookshelves */}
          <GlbProp model="bookshelf" position={[-6.0, 0, -5.5]} />
          <GlbProp model="bookshelf" position={[6.0, 0, -5.5]} />
          <GlbProp model="bookshelf" position={[-6.6, 0, -2.0]} rotation={[0, Math.PI / 2, 0]} />
        </>
      )}

      {sceneId === 'uni-literature' && (
        <>
          {/* Tall Dark-Wood Bookshelves */}
          <GlbProp model="bookshelf" position={[-6.0, 0, -5.5]} />
          <GlbProp model="bookshelf" position={[6.0, 0, -5.5]} />
          <GlbProp model="bookshelf" position={[-6.6, 0, 0.8]} rotation={[0, Math.PI / 2, 0]} />
          <GlbProp model="bookshelf" position={[6.6, 0, -2.2]} rotation={[0, -Math.PI / 2, 0]} />

          {/* Classic Writing Desk with Vintage Lamp & Book Stacks */}
          <group position={[4.1, 0, -1.2]}>
            <mesh position={[0, 0.76, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.3, 0.09, 1.15]} />
              <meshStandardMaterial color="#5c2d16" roughness={0.58} />
            </mesh>
            {[
              [-0.98, -0.44],
              [0.98, -0.44],
              [-0.98, 0.44],
              [0.98, 0.44],
            ].map(([lx, lz], i) => (
              <mesh key={i} position={[lx, 0.38, lz]} castShadow>
                <boxGeometry args={[0.1, 0.76, 0.1]} />
                <meshStandardMaterial color="#451a03" roughness={0.68} />
              </mesh>
            ))}
            {/* Vintage brass lamp with warm glowing shade */}
            <mesh position={[-0.65, 0.84, -0.22]}>
              <cylinderGeometry args={[0.11, 0.14, 0.06, 12]} />
              <meshStandardMaterial color="#d4a338" metalness={0.75} roughness={0.3} />
            </mesh>
            <mesh position={[-0.65, 1.06, -0.22]}>
              <cylinderGeometry args={[0.028, 0.028, 0.4, 8]} />
              <meshStandardMaterial color="#d4a338" metalness={0.75} roughness={0.3} />
            </mesh>
            <mesh position={[-0.65, 1.32, -0.22]}>
              <coneGeometry args={[0.24, 0.24, 16, 1, true]} />
              <meshStandardMaterial
                color="#fef3c7"
                emissive="#fbbf24"
                emissiveIntensity={0.65}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Open manuscript & colorful book stacks */}
            <mesh position={[0.05, 0.82, 0.1]} rotation={[0, 0.08, 0]}>
              <boxGeometry args={[0.48, 0.03, 0.34]} />
              <meshStandardMaterial color="#fefce8" roughness={0.8} />
            </mesh>
            <mesh position={[0.72, 0.84, -0.15]} rotation={[0, -0.15, 0]} castShadow>
              <boxGeometry args={[0.32, 0.07, 0.42]} />
              <meshStandardMaterial color="#991b1b" roughness={0.65} />
            </mesh>
            <mesh position={[0.7, 0.91, -0.14]} rotation={[0, 0.12, 0]} castShadow>
              <boxGeometry args={[0.28, 0.065, 0.38]} />
              <meshStandardMaterial color="#1e3a8a" roughness={0.65} />
            </mesh>
            <mesh position={[0.71, 0.97, -0.16]} rotation={[0, -0.05, 0]} castShadow>
              <boxGeometry args={[0.25, 0.055, 0.34]} />
              <meshStandardMaterial color="#065f46" roughness={0.65} />
            </mesh>
          </group>

          {/* Cozy Reading Armchair */}
          <group position={[4.5, 0, 2.5]} rotation={[0, -2.15, 0]}>
            <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.02, 0.24, 0.94]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.88} />
            </mesh>
            <mesh position={[0, 0.88, -0.36]} rotation={[-0.12, 0, 0]} castShadow>
              <boxGeometry args={[1.02, 0.78, 0.2]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.88} />
            </mesh>
            {[-0.46, 0.46].map((ax) => (
              <mesh key={ax} position={[ax, 0.64, 0.04]} castShadow>
                <boxGeometry args={[0.18, 0.4, 0.88]} />
                <meshStandardMaterial color="#991b1b" roughness={0.88} />
              </mesh>
            ))}
            {[
              [-0.4, -0.36],
              [0.4, -0.36],
              [-0.4, 0.36],
              [0.4, 0.36],
            ].map(([lx, lz], i) => (
              <mesh key={i} position={[lx, 0.16, lz]}>
                <cylinderGeometry args={[0.04, 0.03, 0.32, 8]} />
                <meshStandardMaterial color="#451a03" roughness={0.65} />
              </mesh>
            ))}
          </group>
        </>
      )}

      {sceneId === 'uni-biology' && (
        <>
          <GlbProp model="lab-table" position={[-5.6, 0, 2.2]} rotation={[0, Math.PI / 2, 0]} />
          <GlbProp model="bookshelf" position={[5.8, 0, -5.5]} />
          <GlbProp model="bookshelf" position={[-5.8, 0, -5.5]} />
        </>
      )}

      {sceneId === 'uni-chemistry' && (
        <>
          {/* Chemistry Lab Benches with Glowing Emerald, Cyan & Amber Glass Flasks */}
          {[
            { z: -1.4, flasks: ['#10b981', '#06b6d4', '#f59e0b'] },
            { z: 2.2, flasks: ['#06b6d4', '#f59e0b', '#10b981'] },
          ].map((bench, bIdx) => (
            <group key={bIdx} position={[4.2, 0, bench.z]}>
              {/* Slate-topped lab bench */}
              <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
                <boxGeometry args={[2.6, 0.88, 1.05]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
              </mesh>
              <mesh position={[0, 0.91, 0]} castShadow>
                <boxGeometry args={[2.72, 0.08, 1.15]} />
                <meshStandardMaterial color="#1e293b" roughness={0.4} />
              </mesh>
              {/* Glowing Erlenmeyer flasks & beakers */}
              {bench.flasks.map((col, fIdx) => {
                const fx = -0.8 + fIdx * 0.8;
                return (
                  <group key={fIdx} position={[fx, 0.96, 0]}>
                    {/* Conical flask body */}
                    <mesh position={[0, 0.16, 0]} castShadow>
                      <coneGeometry args={[0.17, 0.32, 16]} />
                      <meshStandardMaterial
                        color={col}
                        emissive={col}
                        emissiveIntensity={0.45}
                        transparent
                        opacity={0.82}
                        roughness={0.18}
                      />
                    </mesh>
                    {/* Glass neck */}
                    <mesh position={[0, 0.36, 0]}>
                      <cylinderGeometry args={[0.045, 0.055, 0.16, 12]} />
                      <meshStandardMaterial
                        color="#e0f2fe"
                        transparent
                        opacity={0.7}
                        roughness={0.12}
                      />
                    </mesh>
                    {/* Small side beaker */}
                    <mesh position={[0.26, 0.11, 0.18]}>
                      <cylinderGeometry args={[0.085, 0.085, 0.22, 14]} />
                      <meshStandardMaterial
                        color={col}
                        emissive={col}
                        emissiveIntensity={0.32}
                        transparent
                        opacity={0.75}
                        roughness={0.2}
                      />
                    </mesh>
                  </group>
                );
              })}
            </group>
          ))}

          {/* Tall Laboratory Fume-Hood Cabinet */}
          <group position={[5.9, 0, -5.1]}>
            {/* Lower chemical storage cabinet */}
            <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.1, 0.96, 1.1]} />
              <meshStandardMaterial color="#0f766e" roughness={0.5} />
            </mesh>
            {/* Upper hood chamber */}
            <mesh position={[0, 1.78, -0.1]} castShadow>
              <boxGeometry args={[2.1, 1.65, 0.95]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.4} />
            </mesh>
            {/* Lit interior glass sash */}
            <mesh position={[0, 1.65, 0.4]}>
              <boxGeometry args={[1.82, 1.1, 0.05]} />
              <meshStandardMaterial
                color="#ccfbf1"
                emissive="#5eead4"
                emissiveIntensity={0.35}
                transparent
                opacity={0.62}
                roughness={0.15}
              />
            </mesh>
            {/* Exhaust duct to ceiling */}
            <mesh position={[0, 3.6, -0.1]}>
              <cylinderGeometry args={[0.24, 0.24, 2.1, 14]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.4} />
            </mesh>
          </group>

          {/* Small Potted Plant Terrarium */}
          <group position={[-5.8, 0, -4.8]}>
            <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.05, 0.9, 1.05]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.55} />
            </mesh>
            {/* Soil base */}
            <mesh position={[0, 0.98, 0]}>
              <boxGeometry args={[0.82, 0.14, 0.82]} />
              <meshStandardMaterial color="#78350f" roughness={0.9} />
            </mesh>
            {/* Terrarium foliage */}
            <mesh position={[0, 1.22, 0]} castShadow>
              <dodecahedronGeometry args={[0.24, 0]} />
              <meshStandardMaterial color="#16a34a" roughness={0.75} />
            </mesh>
            <mesh position={[0.18, 1.15, 0.12]}>
              <dodecahedronGeometry args={[0.15, 0]} />
              <meshStandardMaterial color="#22c55e" roughness={0.75} />
            </mesh>
            {/* Clear glass terrarium box */}
            <mesh position={[0, 1.32, 0]}>
              <boxGeometry args={[0.88, 0.82, 0.88]} />
              <meshStandardMaterial
                color="#e0f2fe"
                transparent
                opacity={0.28}
                roughness={0.1}
              />
            </mesh>
          </group>
        </>
      )}

      {sceneId === 'uni-physics' && (
        <>
          {/* Dark-Navy Star & Planet Chart on East Wall */}
          <group position={[ROOM_W / 2 - 0.14, 2.5, 1.2]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh castShadow>
              <boxGeometry args={[3.4, 1.75, 0.08]} />
              <meshStandardMaterial color="#334155" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0, 0.045]}>
              <boxGeometry args={[3.16, 1.52, 0.02]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} />
            </mesh>
            {/* Glowing Sun & orbiting planet spheres */}
            <mesh position={[-1.0, 0.05, 0.08]}>
              <sphereGeometry args={[0.24, 16, 16]} />
              <meshStandardMaterial color="#facc15" emissive="#f59e0b" emissiveIntensity={0.85} />
            </mesh>
            {[
              { x: -0.45, y: 0.18, r: 0.08, col: '#38bdf8' },
              { x: 0.05, y: -0.14, r: 0.11, col: '#fb7185' },
              { x: 0.65, y: 0.12, r: 0.16, col: '#fbbf24' },
              { x: 1.18, y: -0.1, r: 0.12, col: '#818cf8' },
            ].map((p, idx) => (
              <mesh key={idx} position={[p.x, p.y, 0.08]}>
                <sphereGeometry args={[p.r, 14, 14]} />
                <meshStandardMaterial color={p.col} emissive={p.col} emissiveIntensity={0.45} />
              </mesh>
            ))}
          </group>

          {/* Brass Telescope on Tripod */}
          <group position={[4.6, 0, 2.5]} rotation={[0, -0.7, 0]}>
            {[0, 2.09, 4.19].map((ang, i) => (
              <mesh
                key={i}
                position={[Math.cos(ang) * 0.34, 0.68, Math.sin(ang) * 0.34]}
                rotation={[Math.sin(ang) * 0.28, 0, -Math.cos(ang) * 0.28]}
                castShadow
              >
                <cylinderGeometry args={[0.03, 0.025, 1.45, 8]} />
                <meshStandardMaterial color="#475569" metalness={0.55} roughness={0.4} />
              </mesh>
            ))}
            <mesh position={[0, 1.38, 0]}>
              <cylinderGeometry args={[0.1, 0.12, 0.14, 12]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
            </mesh>
            <group position={[0, 1.56, 0]} rotation={[0.45, 0, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.11, 0.08, 1.55, 18]} />
                <meshStandardMaterial color="#d4a338" metalness={0.82} roughness={0.22} />
              </mesh>
              <mesh position={[0, 0, 0.78]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.125, 0.11, 0.12, 18]} />
                <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.4} roughness={0.12} />
              </mesh>
              <mesh position={[0, 0, -0.82]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.04, 0.05, 0.2, 12]} />
                <meshStandardMaterial color="#1e293b" roughness={0.4} />
              </mesh>
            </group>
          </group>

          {/* Optics & Prism Lab Bench */}
          <group position={[4.2, 0, -1.4]}>
            <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.6, 0.88, 1.08]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.91, 0]} castShadow>
              <boxGeometry args={[2.72, 0.08, 1.16]} />
              <meshStandardMaterial color="#1e293b" roughness={0.4} />
            </mesh>
            <mesh position={[-0.95, 1.06, 0]} castShadow>
              <boxGeometry args={[0.38, 0.18, 0.2]} />
              <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh position={[-0.42, 1.06, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.015, 0.015, 0.72, 8]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.2} />
            </mesh>
            <mesh position={[0.04, 1.08, 0]} rotation={[0, Math.PI / 6, 0]} castShadow>
              <cylinderGeometry args={[0.18, 0.18, 0.26, 3]} />
              <meshStandardMaterial color="#e0f2fe" transparent opacity={0.62} roughness={0.08} />
            </mesh>
            {[
              { z: -0.14, rotY: 0.22, col: '#ef4444' },
              { z: 0.0, rotY: 0.0, col: '#22c55e' },
              { z: 0.14, rotY: -0.22, col: '#818cf8' },
            ].map((ray, rIdx) => (
              <mesh
                key={rIdx}
                position={[0.58, 1.06, ray.z]}
                rotation={[0, ray.rotY, Math.PI / 2]}
              >
                <cylinderGeometry args={[0.013, 0.013, 0.85, 8]} />
                <meshStandardMaterial color={ray.col} emissive={ray.col} emissiveIntensity={1.1} />
              </mesh>
            ))}
          </group>

          <GlbProp model="bookshelf" position={[-5.8, 0, -5.5]} />
          <GlbProp model="bookshelf" position={[5.8, 0, -5.5]} />
        </>
      )}

      {sceneId === 'uni-engineering' && (
        <>
          <GlbProp model="lab-table" position={[-5.6, 0, 2.2]} rotation={[0, Math.PI / 2, 0]} />
          <GlbProp model="bookshelf" position={[5.8, 0, -5.5]} />
          <GlbProp model="bookshelf" position={[-5.8, 0, -5.5]} />
        </>
      )}

      {sceneId === 'uni-cs' && (
        <>
          {/* Coding Workstations with Glowing Dark-Blue Dual Monitors */}
          {[-1.5, 1.9].map((wz, idx) => (
            <group key={idx} position={[4.2, 0, wz]}>
              {/* Modern studio desk */}
              <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
                <boxGeometry args={[2.5, 0.08, 1.1]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.45} />
              </mesh>
              {[-1.12, 1.12].map((lx) => (
                <mesh key={lx} position={[lx, 0.37, 0]} castShadow>
                  <boxGeometry args={[0.08, 0.74, 0.96]} />
                  <meshStandardMaterial color="#334155" roughness={0.5} />
                </mesh>
              ))}
              {/* Dual glowing dark-blue monitors */}
              {[-0.56, 0.56].map((mx, mIdx) => (
                <group
                  key={mIdx}
                  position={[mx, 1.16, -0.22]}
                  rotation={[0, mIdx === 0 ? 0.14 : -0.14, 0]}
                >
                  <mesh castShadow>
                    <boxGeometry args={[0.92, 0.56, 0.05]} />
                    <meshStandardMaterial color="#0f172a" roughness={0.4} />
                  </mesh>
                  <mesh position={[0, 0, 0.03]}>
                    <boxGeometry args={[0.84, 0.48, 0.015]} />
                    <meshStandardMaterial
                      color="#1e3a8a"
                      emissive="#3b82f6"
                      emissiveIntensity={0.55}
                      roughness={0.25}
                    />
                  </mesh>
                  {/* Monitor stand */}
                  <mesh position={[0, -0.34, -0.02]}>
                    <boxGeometry args={[0.1, 0.18, 0.08]} />
                    <meshStandardMaterial color="#475569" />
                  </mesh>
                </group>
              ))}
              {/* Keyboards */}
              <mesh position={[0, 0.8, 0.22]}>
                <boxGeometry args={[0.72, 0.03, 0.24]} />
                <meshStandardMaterial color="#1e293b" roughness={0.5} />
              </mesh>
            </group>
          ))}

          {/* Tall Server Rack with Blinking LED Indicator Lights */}
          <group position={[6.1, 0, -5.0]}>
            <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.15, 2.5, 1.0]} />
              <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.4} />
            </mesh>
            {[0.45, 0.85, 1.25, 1.65, 2.05].map((sy, idx) => (
              <group key={idx} position={[0, sy, 0.51]}>
                <mesh>
                  <boxGeometry args={[0.98, 0.26, 0.02]} />
                  <meshStandardMaterial color="#1e293b" roughness={0.5} />
                </mesh>
                <BlinkingLed
                  position={[-0.34, 0, 0.02]}
                  color="#22d3ee"
                  speed={2.2 + idx * 0.5}
                  phase={idx * 1.1}
                />
                <BlinkingLed
                  position={[-0.2, 0, 0.02]}
                  color="#34d399"
                  speed={3.1 + idx * 0.4}
                  phase={idx * 0.7}
                />
                <BlinkingLed
                  position={[-0.06, 0, 0.02]}
                  color={idx % 2 === 0 ? '#818cf8' : '#f59e0b'}
                  speed={1.8 + idx * 0.6}
                  phase={idx * 1.7}
                />
              </group>
            ))}
          </group>

          {/* Cute Wheeled Robotics Prototype on Display Pedestal */}
          <group position={[-5.8, 0, -4.8]}>
            <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.62, 0.68, 0.9, 18]} />
              <meshStandardMaterial color="#312e81" roughness={0.5} />
            </mesh>
            {/* Robot chassis */}
            <mesh position={[0, 1.06, 0]} castShadow>
              <boxGeometry args={[0.62, 0.22, 0.52]} />
              <meshStandardMaterial color="#6366f1" roughness={0.35} metalness={0.3} />
            </mesh>
            {/* Four wheels */}
            {[
              [-0.34, 0.98, -0.18],
              [0.34, 0.98, -0.18],
              [-0.34, 0.98, 0.18],
              [0.34, 0.98, 0.18],
            ].map(([wx, wy, wz], i) => (
              <mesh key={i} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.1, 0.1, 0.08, 12]} />
                <meshStandardMaterial color="#1e293b" roughness={0.7} />
              </mesh>
            ))}
            {/* Robot head & glowing cyan visor */}
            <mesh position={[0, 1.38, 0]} castShadow>
              <boxGeometry args={[0.42, 0.34, 0.36]} />
              <meshStandardMaterial color="#e0e7ff" roughness={0.35} />
            </mesh>
            <mesh position={[0, 1.4, 0.19]}>
              <boxGeometry args={[0.3, 0.11, 0.02]} />
              <meshStandardMaterial
                color="#22d3ee"
                emissive="#22d3ee"
                emissiveIntensity={0.85}
              />
            </mesh>
            {/* Antenna */}
            <mesh position={[0, 1.66, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 0.22, 8]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.7} />
            </mesh>
            <mesh position={[0, 1.79, 0]}>
              <sphereGeometry args={[0.045, 10, 10]} />
              <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.7} />
            </mesh>
          </group>
        </>
      )}

      {sceneId === 'uni-mech' && (
        <>
          {/* Engineering Blueprints Display on East Wall */}
          <group position={[ROOM_W / 2 - 0.14, 2.5, 1.2]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh castShadow>
              <boxGeometry args={[3.4, 1.7, 0.08]} />
              <meshStandardMaterial color="#475569" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0, 0.045]}>
              <boxGeometry args={[3.16, 1.48, 0.02]} />
              <meshStandardMaterial color="#1d4ed8" roughness={0.65} />
            </mesh>
            <mesh position={[-0.75, 0, 0.06]}>
              <ringGeometry args={[0.38, 0.43, 24]} />
              <meshBasicMaterial color="#e0f2fe" />
            </mesh>
            <mesh position={[0.6, 0.28, 0.06]}>
              <boxGeometry args={[1.35, 0.05, 0.01]} />
              <meshBasicMaterial color="#e0f2fe" />
            </mesh>
            <mesh position={[0.6, -0.05, 0.06]}>
              <boxGeometry args={[1.1, 0.05, 0.01]} />
              <meshBasicMaterial color="#93c5fd" />
            </mesh>
            <mesh position={[0.6, -0.35, 0.06]}>
              <boxGeometry args={[1.35, 0.05, 0.01]} />
              <meshBasicMaterial color="#e0f2fe" />
            </mesh>
          </group>

          {/* Sleek Workbench with Aerospace Quadcopter Drone / Turbine Model */}
          <group position={[4.2, 0, -1.4]}>
            <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.7, 0.88, 1.15]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.48} />
            </mesh>
            <mesh position={[0, 0.91, 0]} castShadow>
              <boxGeometry args={[2.82, 0.08, 1.22]} />
              <meshStandardMaterial color="#1e293b" roughness={0.42} />
            </mesh>
            {/* Quadcopter Drone Prototype */}
            <group position={[-0.62, 1.06, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.38, 0.14, 0.32]} />
                <meshStandardMaterial color="#2563eb" metalness={0.4} roughness={0.35} />
              </mesh>
              {[
                [-0.36, -0.3],
                [0.36, -0.3],
                [-0.36, 0.3],
                [0.36, 0.3],
              ].map(([rx, rz], i) => (
                <group key={i} position={[rx, 0.06, rz]}>
                  <mesh>
                    <cylinderGeometry args={[0.16, 0.16, 0.02, 16]} />
                    <meshStandardMaterial color="#38bdf8" transparent opacity={0.55} />
                  </mesh>
                  <mesh position={[0, -0.04, 0]}>
                    <cylinderGeometry args={[0.04, 0.04, 0.08, 10]} />
                    <meshStandardMaterial color="#334155" metalness={0.6} />
                  </mesh>
                </group>
              ))}
            </group>
            {/* Jet Turbine Cutaway Model */}
            <group position={[0.68, 1.22, 0]} rotation={[0, 0, Math.PI / 2]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.24, 0.28, 0.78, 18]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.28} />
              </mesh>
              <mesh position={[0, 0.4, 0]}>
                <coneGeometry args={[0.14, 0.24, 14]} />
                <meshStandardMaterial color="#f59e0b" metalness={0.6} roughness={0.3} />
              </mesh>
            </group>
          </group>

          {/* Red Rolling Mechanic Tool Chest */}
          <group position={[5.9, 0, -5.0]}>
            <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.45, 1.24, 0.78]} />
              <meshStandardMaterial color="#dc2626" roughness={0.42} metalness={0.25} />
            </mesh>
            {[0.24, 0.5, 0.76, 1.02].map((dy, idx) => (
              <mesh key={idx} position={[0, dy, 0.41]}>
                <boxGeometry args={[1.22, 0.06, 0.04]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.75} roughness={0.25} />
              </mesh>
            ))}
          </group>

          <GlbProp model="bookshelf" position={[-5.8, 0, -5.5]} />
          <GlbProp model="lab-table" position={[-5.6, 0, 2.4]} rotation={[0, Math.PI / 2, 0]} />
        </>
      )}

      {sceneId === 'uni-rec-center' && (
        <>
          {/* Painted Half-Court Basketball Lines on Maple Floor */}
          <group position={[2.4, 0.014, 1.1]}>
            {/* Painted red key lane leading toward the East Wall hoop */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.1, 0, 0]}>
              <planeGeometry args={[3.8, 2.6]} />
              <meshStandardMaterial color="#dc2626" transparent opacity={0.28} roughness={0.65} />
            </mesh>
            {/* Key perimeter lines */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.1, 0.002, -1.3]}>
              <planeGeometry args={[3.8, 0.07]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.1, 0.002, 1.3]}>
              <planeGeometry args={[3.8, 0.07]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.2, 0.002, 0]}>
              <planeGeometry args={[0.07, 2.68]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            {/* Free-throw circle */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.2, 0.002, 0]}>
              <ringGeometry args={[1.23, 1.3, 32]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            {/* Outer court sidelines */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, -3.5]}>
              <planeGeometry args={[10.4, 0.07]} />
              <meshBasicMaterial color="#dc2626" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 3.5]}>
              <planeGeometry args={[10.4, 0.07]} />
              <meshBasicMaterial color="#dc2626" />
            </mesh>
          </group>

          {/* Basketball Hoop & Backboard mounted on East Wall */}
          <group position={[ROOM_W / 2 - 0.18, 2.85, 1.1]} rotation={[0, -Math.PI / 2, 0]}>
            {/* Wall support bracket */}
            <mesh position={[0, 0, 0.12]}>
              <boxGeometry args={[0.22, 0.9, 0.24]} />
              <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
            </mesh>
            {/* Clear/white glass backboard */}
            <mesh position={[0, 0.15, 0.28]} castShadow>
              <boxGeometry args={[1.8, 1.15, 0.06]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.25} />
            </mesh>
            {/* Red shooter's square */}
            <mesh position={[0, 0.02, 0.32]}>
              <boxGeometry args={[0.62, 0.45, 0.02]} />
              <meshStandardMaterial color="#dc2626" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.02, 0.335]}>
              <boxGeometry args={[0.5, 0.33, 0.02]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.3} />
            </mesh>
            {/* Orange rim */}
            <mesh position={[0, -0.18, 0.62]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.26, 0.028, 10, 24]} />
              <meshStandardMaterial color="#ea580c" metalness={0.4} roughness={0.35} />
            </mesh>
            {/* White net cone */}
            <mesh position={[0, -0.44, 0.62]}>
              <cylinderGeometry args={[0.24, 0.14, 0.46, 12, 1, true]} />
              <meshStandardMaterial
                color="#f1f5f9"
                wireframe
                transparent
                opacity={0.85}
              />
            </mesh>
          </group>

          {/* Sports Equipment Rack with Basketballs & Soccer Balls on West Side */}
          <group position={[-6.4, 0, 1.1]}>
            {/* Steel rack frame */}
            <mesh position={[0, 0.55, -0.9]} castShadow>
              <boxGeometry args={[0.45, 1.1, 0.08]} />
              <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.55, 0.9]} castShadow>
              <boxGeometry args={[0.45, 1.1, 0.08]} />
              <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.45} />
            </mesh>
            {[0.28, 0.82].map((ry) => (
              <mesh key={ry} position={[0, ry, 0]}>
                <boxGeometry args={[0.42, 0.05, 1.85]} />
                <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.4} />
              </mesh>
            ))}
            {/* Top shelf: Basketballs */}
            {[-0.55, 0, 0.55].map((bz, idx) => (
              <mesh key={`bball-${idx}`} position={[0, 1.0, bz]} castShadow>
                <sphereGeometry args={[0.17, 16, 16]} />
                <meshStandardMaterial color="#ea580c" roughness={0.65} />
              </mesh>
            ))}
            {/* Bottom shelf: Soccer & volleyballs */}
            {[-0.55, 0, 0.55].map((bz, idx) => (
              <mesh key={`sball-${idx}`} position={[0, 0.46, bz]} castShadow>
                <sphereGeometry args={[0.16, 16, 16]} />
                <meshStandardMaterial
                  color={idx === 1 ? '#2563eb' : '#f8fafc'}
                  roughness={0.55}
                />
              </mesh>
            ))}
          </group>

          {/* Maplewood Athletics Championship Banner on West Wall */}
          <group position={[-ROOM_W / 2 + 0.14, 2.75, 1.2]} rotation={[0, Math.PI / 2, 0]}>
            <mesh>
              <boxGeometry args={[2.2, 1.45, 0.06]} />
              <meshStandardMaterial color="#991b1b" roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.58, 0.04]}>
              <boxGeometry args={[2.0, 0.14, 0.02]} />
              <meshStandardMaterial color="#facc15" roughness={0.4} />
            </mesh>
            <Html position={[0, -0.05, 0.1]} center distanceFactor={9} zIndexRange={[10, 0]}>
              <WorldSign
                size="sm"
                tone="uni"
                icon="🏆"
                title="Maplewood Athletics"
                subtitle="Varsity · Club · Intramurals"
              />
            </Html>
          </group>

          {/* Trophy Display Case near North-East Corner */}
          <group position={[5.8, 0, -5.4]}>
            {/* Wooden base cabinet */}
            <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.6, 0.9, 0.7]} />
              <meshStandardMaterial color="#78350f" roughness={0.6} />
            </mesh>
            {/* Glass display top */}
            <mesh position={[0, 1.38, 0]}>
              <boxGeometry args={[1.54, 0.96, 0.64]} />
              <meshStandardMaterial
                color="#e0f2fe"
                transparent
                opacity={0.35}
                roughness={0.15}
              />
            </mesh>
            {/* Golden trophies inside */}
            {[-0.45, 0, 0.45].map((tx, idx) => (
              <group key={`trophy-${idx}`} position={[tx, 0.95, 0]}>
                <mesh position={[0, 0.06, 0]}>
                  <boxGeometry args={[0.16, 0.12, 0.16]} />
                  <meshStandardMaterial color="#1e293b" roughness={0.5} />
                </mesh>
                <mesh position={[0, 0.24, 0]}>
                  <cylinderGeometry args={[0.1, 0.04, 0.24, 12]} />
                  <meshStandardMaterial color="#facc15" metalness={0.75} roughness={0.25} />
                </mesh>
              </group>
            ))}
          </group>

          {/* Gym Benches */}
          <GlbProp model="bench" position={[-5.6, 0, 4.4]} rotation={[0, Math.PI / 2, 0]} />
          <GlbProp model="bench" position={[5.0, 0, 5.6]} rotation={[0, Math.PI, 0]} />
        </>
      )}

      {sceneId === 'cc-transfer' && (
        <>
          {/* Bright Coastal Teal Advising Desk */}
          <group position={[-3.0, 0, -3.5]}>
            <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.9, 0.96, 0.92]} />
              <meshStandardMaterial color="#0891b2" roughness={0.48} />
            </mesh>
            <mesh position={[0, 0.99, 0]} castShadow>
              <boxGeometry args={[3.05, 0.08, 1.04]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.35} />
            </mesh>
            {/* Advisor desktop monitor */}
            <mesh position={[-0.45, 1.32, -0.15]} castShadow>
              <boxGeometry args={[0.72, 0.46, 0.05]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} />
            </mesh>
            <mesh position={[-0.45, 1.32, -0.12]}>
              <boxGeometry args={[0.64, 0.38, 0.015]} />
              <meshStandardMaterial color="#0e7490" emissive="#38bdf8" emissiveIntensity={0.45} />
            </mesh>
            {/* Stacked transfer articulation binders */}
            <mesh position={[0.75, 1.08, 0.05]} castShadow>
              <boxGeometry args={[0.38, 0.1, 0.46]} />
              <meshStandardMaterial color="#0284c7" roughness={0.6} />
            </mesh>
            <mesh position={[0.77, 1.17, 0.03]} rotation={[0, 0.12, 0]} castShadow>
              <boxGeometry args={[0.34, 0.08, 0.42]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.6} />
            </mesh>
          </group>

          {/* 2+2 Transfer Path Wall Banner on East Wall */}
          <group position={[ROOM_W / 2 - 0.14, 2.45, 1.4]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh castShadow>
              <boxGeometry args={[3.4, 1.4, 0.08]} />
              <meshStandardMaterial color="#0e7490" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.54, 0.05]}>
              <boxGeometry args={[3.16, 0.14, 0.02]} />
              <meshStandardMaterial color="#67e8f9" roughness={0.35} />
            </mesh>
            <Html position={[0, -0.05, 0.12]} center distanceFactor={9} zIndexRange={[10, 0]}>
              <WorldSign
                size="sm"
                tone="cc"
                icon="🎓"
                title="2+2 Transfer Path"
                subtitle="2 yrs Harborview → 2 yrs University"
              />
            </Html>
          </group>

          {/* Partner University Pennants on West Wall */}
          <group position={[-ROOM_W / 2 + 0.14, 2.55, 1.4]} rotation={[0, Math.PI / 2, 0]}>
            {[
              { x: -0.9, col: '#991b1b' },
              { x: 0, col: '#1d4ed8' },
              { x: 0.9, col: '#047857' },
            ].map((p, idx) => (
              <mesh key={idx} position={[p.x, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
                <coneGeometry args={[0.36, 0.95, 3]} />
                <meshStandardMaterial color={p.col} roughness={0.65} />
              </mesh>
            ))}
          </group>

          <GlbProp model="bookshelf" position={[-5.8, 0, -5.5]} />
          <GlbProp model="bookshelf" position={[5.8, 0, -5.5]} />
          <GlbProp model="bench" position={[5.2, 0, 2.2]} rotation={[0, -Math.PI / 2, 0]} />
        </>
      )}

      {sceneId === 'cc-aid' && (
        <>
          {/* Warm Welcoming Financial Aid Counselor Desk */}
          <group position={[-3.0, 0, -3.5]}>
            <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.9, 0.96, 0.94]} />
              <meshStandardMaterial color="#8c5a35" roughness={0.58} />
            </mesh>
            <mesh position={[0, 0.99, 0]} castShadow>
              <boxGeometry args={[3.04, 0.08, 1.06]} />
              <meshStandardMaterial color="#fef3c7" roughness={0.42} />
            </mesh>
            {/* Teal privacy front accent panel */}
            <mesh position={[0, 0.5, 0.48]}>
              <boxGeometry args={[2.5, 0.68, 0.03]} />
              <meshStandardMaterial color="#0f766e" roughness={0.55} />
            </mesh>
            {/* Counselor computer & warm desk lamp */}
            <mesh position={[-0.4, 1.32, -0.15]} castShadow>
              <boxGeometry args={[0.7, 0.44, 0.05]} />
              <meshStandardMaterial color="#1e293b" roughness={0.4} />
            </mesh>
            <mesh position={[-0.4, 1.32, -0.12]}>
              <boxGeometry args={[0.62, 0.36, 0.015]} />
              <meshStandardMaterial color="#065f46" emissive="#34d399" emissiveIntensity={0.45} />
            </mesh>
            <group position={[0.92, 1.03, -0.1]}>
              <mesh position={[0, 0.18, 0]}>
                <cylinderGeometry args={[0.035, 0.08, 0.36, 10]} />
                <meshStandardMaterial color="#d97706" metalness={0.55} roughness={0.35} />
              </mesh>
              <mesh position={[0, 0.42, 0]}>
                <cylinderGeometry args={[0.14, 0.22, 0.22, 14]} />
                <meshStandardMaterial color="#fef3c7" emissive="#fde68a" emissiveIntensity={0.65} />
              </mesh>
            </group>
          </group>

          {/* Framed "Pell Grants & Promise Aid" Wall Board on East Wall */}
          <group position={[ROOM_W / 2 - 0.14, 2.45, 1.4]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh castShadow>
              <boxGeometry args={[3.4, 1.65, 0.09]} />
              <meshStandardMaterial color="#78350f" roughness={0.55} />
            </mesh>
            <mesh position={[0, 0, 0.05]}>
              <boxGeometry args={[3.12, 1.38, 0.02]} />
              <meshStandardMaterial color="#f0fdfa" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.54, 0.065]}>
              <boxGeometry args={[2.95, 0.2, 0.015]} />
              <meshStandardMaterial color="#0f766e" roughness={0.45} />
            </mesh>
            <Html position={[0, -0.06, 0.12]} center distanceFactor={9} zIndexRange={[10, 0]}>
              <WorldSign
                size="sm"
                tone="cc"
                icon="💚"
                title="Pell Grants & Promise Aid"
                subtitle="Free FAFSA help · Zero-debt pathways"
              />
            </Html>
          </group>

          {/* Tiered Brochure Display Stand */}
          <group position={[5.6, 0, -4.8]}>
            <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.35, 1.7, 0.48]} />
              <meshStandardMaterial color="#0f766e" roughness={0.55} />
            </mesh>
            {[0.55, 1.02, 1.48].map((by, rowIdx) => (
              <group key={rowIdx} position={[0, by, 0.26]}>
                {[-0.38, 0, 0.38].map((bx, cIdx) => {
                  const cols = ['#bae6fd', '#bbf7d0', '#fef08a', '#fed7aa', '#fecdd3'];
                  return (
                    <mesh key={cIdx} position={[bx, 0, 0]} rotation={[-0.18, 0, 0]}>
                      <boxGeometry args={[0.28, 0.36, 0.04]} />
                      <meshStandardMaterial color={cols[(rowIdx * 3 + cIdx) % cols.length]} roughness={0.65} />
                    </mesh>
                  );
                })}
              </group>
            ))}
          </group>

          {/* Cozy Waiting Area: Bench + Side Table */}
          <GlbProp model="bench" position={[5.0, 0, 2.2]} rotation={[0, -Math.PI / 2, 0]} />
          <group position={[5.1, 0, 4.1]}>
            <mesh position={[0, 0.52, 0]} castShadow>
              <cylinderGeometry args={[0.42, 0.42, 0.06, 16]} />
              <meshStandardMaterial color="#8c5a35" roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.26, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.12, 0.52, 10]} />
              <meshStandardMaterial color="#5c3a21" roughness={0.65} />
            </mesh>
            {/* Small potted succulent */}
            <mesh position={[0, 0.65, 0]}>
              <cylinderGeometry args={[0.12, 0.09, 0.18, 10]} />
              <meshStandardMaterial color="#ea580c" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.8, 0]}>
              <dodecahedronGeometry args={[0.14, 0]} />
              <meshStandardMaterial color="#16a34a" roughness={0.75} />
            </mesh>
          </group>
          <GlbProp model="bookshelf" position={[-5.8, 0, -5.5]} />
        </>
      )}

      {sceneId === 'cc-career' && (
        <>
          {/* Crisp Job-Board Wall with Colorful Job Postings on East Wall */}
          <group position={[ROOM_W / 2 - 0.14, 2.4, 1.3]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh castShadow>
              <boxGeometry args={[3.8, 1.85, 0.09]} />
              <meshStandardMaterial color="#1e293b" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.05]}>
              <boxGeometry args={[3.56, 1.62, 0.02]} />
              <meshStandardMaterial color="#c49a6c" roughness={0.9} />
            </mesh>
            {[
              { x: -1.2, y: 0.36, col: '#fef08a', rot: 0.04 },
              { x: -0.4, y: 0.4, col: '#bae6fd', rot: -0.05 },
              { x: 0.45, y: 0.34, col: '#bbf7d0', rot: 0.03 },
              { x: 1.22, y: 0.38, col: '#fed7aa', rot: -0.04 },
              { x: -0.95, y: -0.32, col: '#fecdd3', rot: -0.03 },
              { x: 0.0, y: -0.3, col: '#e0e7ff', rot: 0.05 },
              { x: 0.98, y: -0.34, col: '#cffafe', rot: -0.04 },
            ].map((post, idx) => (
              <group key={idx} position={[post.x, post.y, 0.075]} rotation={[0, 0, post.rot]}>
                <mesh>
                  <planeGeometry args={[0.62, 0.52]} />
                  <meshStandardMaterial color={post.col} roughness={0.7} />
                </mesh>
                <mesh position={[0, 0.21, 0.01]}>
                  <sphereGeometry args={[0.028, 8, 8]} />
                  <meshStandardMaterial color="#0369a1" roughness={0.4} />
                </mesh>
              </group>
            ))}
            <Html position={[0, 1.18, 0.12]} center distanceFactor={9} zIndexRange={[10, 0]}>
              <WorldSign
                size="sm"
                tone="cc"
                icon="💼"
                title="Local Job & Internship Board"
                subtitle="Hiring Harborview Grads"
              />
            </Html>
          </group>

          {/* Interview Practice Desk with Laptop & Resume Portfolio */}
          <group position={[4.1, 0, -1.4]}>
            <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.5, 0.08, 1.15]} />
              <meshStandardMaterial color="#d6b48c" roughness={0.48} />
            </mesh>
            {[-1.12, 1.12].map((lx) => (
              <mesh key={lx} position={[lx, 0.37, 0]} castShadow>
                <boxGeometry args={[0.1, 0.74, 0.98]} />
                <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.4} />
              </mesh>
            ))}
            {/* Open laptop */}
            <mesh position={[-0.35, 0.8, 0.05]} castShadow>
              <boxGeometry args={[0.52, 0.03, 0.36]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh position={[-0.35, 0.98, -0.12]} rotation={[-0.22, 0, 0]} castShadow>
              <boxGeometry args={[0.52, 0.36, 0.025]} />
              <meshStandardMaterial color="#0f172a" emissive="#38bdf8" emissiveIntensity={0.45} />
            </mesh>
            {/* Resume folders */}
            <mesh position={[0.55, 0.8, 0.1]} rotation={[0, -0.18, 0]}>
              <boxGeometry args={[0.36, 0.04, 0.48]} />
              <meshStandardMaterial color="#0369a1" roughness={0.6} />
            </mesh>
            <mesh position={[0.6, 0.84, 0.08]} rotation={[0, 0.08, 0]}>
              <boxGeometry args={[0.32, 0.02, 0.42]} />
              <meshStandardMaterial color="#ffffff" roughness={0.7} />
            </mesh>
          </group>

          {/* Apprenticeship Display Stand (Tri-fold Showcase) */}
          <group position={[5.8, 0, -5.0]}>
            <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.9, 0.88, 0.72]} />
              <meshStandardMaterial color="#0369a1" roughness={0.48} />
            </mesh>
            {/* Center & angled display panels */}
            <mesh position={[0, 1.48, -0.18]} castShadow>
              <boxGeometry args={[1.05, 1.15, 0.06]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.6} />
            </mesh>
            <mesh position={[-0.78, 1.48, 0.02]} rotation={[0, 0.52, 0]} castShadow>
              <boxGeometry args={[0.62, 1.15, 0.06]} />
              <meshStandardMaterial color="#e0f2fe" roughness={0.6} />
            </mesh>
            <mesh position={[0.78, 1.48, 0.02]} rotation={[0, -0.52, 0]} castShadow>
              <boxGeometry args={[0.62, 1.15, 0.06]} />
              <meshStandardMaterial color="#e0f2fe" roughness={0.6} />
            </mesh>
            <mesh position={[0, 1.92, -0.14]}>
              <boxGeometry args={[0.96, 0.16, 0.02]} />
              <meshStandardMaterial color="#0284c7" />
            </mesh>
          </group>

          <GlbProp model="bookshelf" position={[-5.8, 0, -5.5]} />
          <GlbProp model="bench" position={[-5.4, 0, 2.2]} rotation={[0, Math.PI / 2, 0]} />
        </>
      )}

      {sceneId === 'cc-culinary' && (
        <>
          {/* Warm Modern-Industrial Bistro Pendant Lights over Prep Island & Café Counter */}
          {[
            [2.8, 0.4],
            [4.8, 0.4],
            [-5.4, 1.6],
            [0.0, 2.4],
          ].map(([px, pz], idx) => (
            <IndustrialPendant
              key={`culinary-pendant-${idx}`}
              position={[px, ROOM_H, pz]}
              drop={0.82}
              shadeColor="#92400e"
              collarColor="#f59e0b"
            />
          ))}

          {/* Stainless-Steel Prep Island Counter */}
          <group position={[3.8, 0, 0.4]}>
            <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[3.4, 0.88, 1.35]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.91, 0]} castShadow>
              <boxGeometry args={[3.52, 0.07, 1.44]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.78} roughness={0.22} />
            </mesh>
            {/* Butcher-block cutting board */}
            <mesh position={[-0.95, 0.97, 0.15]} castShadow>
              <boxGeometry args={[0.78, 0.05, 0.56]} />
              <meshStandardMaterial color="#b47b44" roughness={0.65} />
            </mesh>
            {/* Stainless mixing bowls */}
            <mesh position={[0.1, 1.05, -0.15]} castShadow>
              <cylinderGeometry args={[0.24, 0.14, 0.2, 16]} />
              <meshStandardMaterial color="#f1f5f9" metalness={0.8} roughness={0.2} />
            </mesh>
            {/* Commercial stove burner grates & copper sauté pan */}
            <mesh position={[1.05, 0.96, 0]}>
              <boxGeometry args={[0.92, 0.04, 0.86]} />
              <meshStandardMaterial color="#1e293b" roughness={0.6} />
            </mesh>
            <mesh position={[1.05, 1.03, 0]} castShadow>
              <cylinderGeometry args={[0.22, 0.2, 0.1, 16]} />
              <meshStandardMaterial color="#d97706" metalness={0.72} roughness={0.28} />
            </mesh>
            <mesh position={[1.38, 1.05, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.02, 0.02, 0.36, 8]} />
              <meshStandardMaterial color="#334155" metalness={0.6} />
            </mesh>
          </group>

          {/* Commercial Stainless-Steel Range Hood Overhead */}
          <group position={[3.8, 3.25, 0.4]}>
            <mesh castShadow>
              <boxGeometry args={[3.35, 0.45, 1.45]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.25} />
            </mesh>
            {/* Exhaust duct up to ceiling */}
            <mesh position={[0, 0.78, 0]}>
              <boxGeometry args={[0.82, 1.15, 0.62]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
            </mesh>
            {/* Warm under-hood task light strip */}
            <mesh position={[0, -0.23, 0]}>
              <boxGeometry args={[2.8, 0.03, 0.32]} />
              <meshStandardMaterial
                color="#fffbeb"
                emissive="#fde68a"
                emissiveIntensity={0.85}
              />
            </mesh>
          </group>

          {/* Harbour Café Glass Pastry Display Case */}
          <group position={[-5.4, 0, 1.6]} rotation={[0, Math.PI / 2, 0]}>
            {/* Warm wood bistro counter base */}
            <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.5, 0.92, 0.92]} />
              <meshStandardMaterial color="#7c4d2b" roughness={0.62} />
            </mesh>
            {/* Glass showcase vitrine */}
            <mesh position={[0, 1.24, 0]}>
              <boxGeometry args={[2.42, 0.64, 0.84]} />
              <meshStandardMaterial
                color="#e0f2fe"
                transparent
                opacity={0.3}
                roughness={0.12}
              />
            </mesh>
            {/* Interior pastry shelf */}
            <mesh position={[0, 1.22, 0]}>
              <boxGeometry args={[2.3, 0.04, 0.72]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.4} />
            </mesh>
            {/* Colorful pastries (croissants, berry tarts, cupcakes) */}
            {[-0.82, -0.4, 0.02, 0.44, 0.84].map((px, idx) => {
              const pastryCols = ['#d97706', '#f43f5e', '#fbbf24', '#ec4899', '#92400e'];
              return (
                <group key={idx}>
                  <mesh position={[px, 1.0, 0.08]} castShadow>
                    <cylinderGeometry args={[0.13, 0.11, 0.12, 12]} />
                    <meshStandardMaterial color={pastryCols[idx]} roughness={0.55} />
                  </mesh>
                  <mesh position={[px, 1.32, -0.04]} castShadow>
                    <sphereGeometry args={[0.11, 10, 10]} />
                    <meshStandardMaterial color={pastryCols[(idx + 2) % pastryCols.length]} roughness={0.55} />
                  </mesh>
                </group>
              );
            })}
          </group>

          {/* Shelving Unit of Pans & Colorful Ingredient Jars */}
          <group position={[5.8, 0, -5.0]}>
            <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.2, 2.3, 0.68]} />
              <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.4} />
            </mesh>
            {[0.58, 1.12, 1.66].map((sy, rowIdx) => (
              <group key={rowIdx} position={[0, sy, 0.18]}>
                <mesh>
                  <boxGeometry args={[2.04, 0.05, 0.38]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.3} />
                </mesh>
                {[-0.72, -0.24, 0.24, 0.72].map((jx, jIdx) => {
                  const jarCols = ['#f59e0b', '#dc2626', '#16a34a', '#eab308'];
                  return (
                    <mesh key={jIdx} position={[jx, 0.15, 0.04]} castShadow>
                      <cylinderGeometry args={[0.1, 0.1, 0.24, 12]} />
                      <meshStandardMaterial color={jarCols[(rowIdx + jIdx) % jarCols.length]} roughness={0.35} />
                    </mesh>
                  );
                })}
              </group>
            ))}
          </group>
          <GlbProp model="bookshelf" position={[-5.8, 0, -5.5]} />
        </>
      )}

      {sceneId === 'cc-marine' && (
        <>
          {/* Warm Modern-Industrial Boathouse Pendant Lights */}
          {[
            [-4.6, 2.0],
            [0.0, 1.0],
            [4.1, 1.4],
          ].map(([px, pz], idx) => (
            <IndustrialPendant
              key={`marine-pendant-${idx}`}
              position={[px, ROOM_H, pz]}
              drop={0.95}
              shadeColor="#1e293b"
              collarColor="#0891b2"
            />
          ))}

          {/* Wooden Boathouse Exposed Timber Rafters & Knee Braces */}
          {[-3.4, 1.0, 5.4].map((bz) => (
            <group key={`boathouse-truss-${bz}`} position={[0, ROOM_H - 0.42, bz]}>
              <mesh>
                <boxGeometry args={[ROOM_W - 0.24, 0.26, 0.28]} />
                <meshStandardMaterial color="#7c4d2b" roughness={0.78} />
              </mesh>
              <mesh position={[-ROOM_W / 2 + 0.95, -0.58, 0]} rotation={[0, 0, 0.72]}>
                <boxGeometry args={[1.45, 0.18, 0.2]} />
                <meshStandardMaterial color="#6b442b" roughness={0.78} />
              </mesh>
              <mesh position={[ROOM_W / 2 - 0.95, -0.58, 0]} rotation={[0, 0, -0.72]}>
                <boxGeometry args={[1.45, 0.18, 0.2]} />
                <meshStandardMaterial color="#6b442b" roughness={0.78} />
              </mesh>
            </group>
          ))}

          {/* Sleek Colorful Kayak Resting on Wooden Sawhorses */}
          <group position={[4.1, 0, 1.4]} rotation={[0, -0.22, 0]}>
            {/* Two wooden sawhorses */}
            {[-0.95, 0.95].map((sx, idx) => (
              <group key={idx} position={[sx, 0, 0]}>
                <mesh position={[0, 0.72, 0]} castShadow>
                  <boxGeometry args={[0.14, 0.1, 0.95]} />
                  <meshStandardMaterial color="#8c5a35" roughness={0.75} />
                </mesh>
                <mesh position={[0, 0.36, -0.34]} rotation={[0.18, 0, 0]} castShadow>
                  <boxGeometry args={[0.09, 0.76, 0.09]} />
                  <meshStandardMaterial color="#784826" roughness={0.78} />
                </mesh>
                <mesh position={[0, 0.36, 0.34]} rotation={[-0.18, 0, 0]} castShadow>
                  <boxGeometry args={[0.09, 0.76, 0.09]} />
                  <meshStandardMaterial color="#784826" roughness={0.78} />
                </mesh>
              </group>
            ))}
            {/* Coastal-teal kayak hull */}
            <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.5, 0.28, 0.72]} />
              <meshStandardMaterial color="#0891b2" roughness={0.38} />
            </mesh>
            <mesh position={[1.68, 0.93, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[0.42, 1, 1.1]} castShadow>
              <coneGeometry args={[0.32, 0.92, 8]} />
              <meshStandardMaterial color="#0891b2" roughness={0.38} />
            </mesh>
            <mesh position={[-1.68, 0.93, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.42, 1, 1.1]} castShadow>
              <coneGeometry args={[0.32, 0.92, 8]} />
              <meshStandardMaterial color="#0891b2" roughness={0.38} />
            </mesh>
            {/* Bright yellow cockpit rim & paddle */}
            <mesh position={[0, 1.07, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.35, 0.72, 1]}>
              <torusGeometry args={[0.36, 0.042, 8, 18]} />
              <meshStandardMaterial color="#facc15" roughness={0.45} />
            </mesh>
            <mesh position={[0, 1.02, 0]}>
              <boxGeometry args={[0.88, 0.1, 0.44]} />
              <meshStandardMaterial color="#1e293b" roughness={0.75} />
            </mesh>
            <mesh position={[0, 1.12, 0.18]} rotation={[0, 0.15, Math.PI / 2]}>
              <cylinderGeometry args={[0.02, 0.02, 2.2, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.35} />
            </mesh>
          </group>

          {/* Outboard Motor Test Stand & Water Tank */}
          <group position={[5.8, 0, -4.8]}>
            {/* Blue water test barrel */}
            <mesh position={[0, 0.48, 0.15]} castShadow receiveShadow>
              <cylinderGeometry args={[0.48, 0.44, 0.96, 16]} />
              <meshStandardMaterial color="#0284c7" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.94, 0.15]}>
              <cylinderGeometry args={[0.44, 0.44, 0.04, 16]} />
              <meshStandardMaterial color="#38bdf8" roughness={0.18} />
            </mesh>
            {/* Wooden transom stand */}
            <mesh position={[0, 0.62, -0.34]} castShadow>
              <boxGeometry args={[0.92, 1.24, 0.12]} />
              <meshStandardMaterial color="#784826" roughness={0.75} />
            </mesh>
            {/* Outboard motor cowling & shaft */}
            <mesh position={[0, 1.38, -0.18]} castShadow>
              <boxGeometry args={[0.44, 0.48, 0.56]} />
              <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.4} />
            </mesh>
            <mesh position={[0, 1.46, -0.18]}>
              <boxGeometry args={[0.46, 0.09, 0.52]} />
              <meshStandardMaterial color="#f97316" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.85, -0.12]}>
              <boxGeometry args={[0.14, 0.72, 0.18]} />
              <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.35} />
            </mesh>
          </group>

          {/* Marine Charts & Classic Red-and-White Life-Ring on East Wall */}
          <group position={[ROOM_W / 2 - 0.14, 2.45, 1.4]} rotation={[0, -Math.PI / 2, 0]}>
            {/* Framed nautical bathymetry chart */}
            <group position={[-0.75, 0, 0]}>
              <mesh castShadow>
                <boxGeometry args={[2.1, 1.45, 0.07]} />
                <meshStandardMaterial color="#5c3a21" roughness={0.6} />
              </mesh>
              <mesh position={[0, 0, 0.04]}>
                <boxGeometry args={[1.9, 1.25, 0.02]} />
                <meshStandardMaterial color="#e0f2fe" roughness={0.75} />
              </mesh>
              <mesh position={[-0.35, 0.12, 0.055]}>
                <boxGeometry args={[0.85, 0.62, 0.015]} />
                <meshStandardMaterial color="#7dd3fc" roughness={0.7} />
              </mesh>
              <mesh position={[0.45, -0.2, 0.055]}>
                <boxGeometry args={[0.68, 0.52, 0.015]} />
                <meshStandardMaterial color="#fde68a" roughness={0.75} />
              </mesh>
            </group>
            {/* Classic Life-Ring */}
            <group position={[1.15, 0.05, 0.08]}>
              <mesh castShadow>
                <torusGeometry args={[0.44, 0.11, 12, 24]} />
                <meshStandardMaterial color="#ffffff" roughness={0.55} />
              </mesh>
              {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, idx) => (
                <mesh
                  key={idx}
                  position={[Math.cos(ang) * 0.44, Math.sin(ang) * 0.44, 0]}
                  rotation={[0, 0, ang]}
                >
                  <boxGeometry args={[0.24, 0.16, 0.24]} />
                  <meshStandardMaterial color="#dc2626" roughness={0.5} />
                </mesh>
              ))}
            </group>
          </group>

          {/* Water-Testing Coastal Science Lab Bench */}
          <group position={[-5.5, 0, 2.0]} rotation={[0, Math.PI / 2, 0]}>
            <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.6, 0.88, 1.08]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.48} />
            </mesh>
            <mesh position={[0, 0.91, 0]} castShadow>
              <boxGeometry args={[2.72, 0.07, 1.15]} />
              <meshStandardMaterial color="#0e7490" roughness={0.38} />
            </mesh>
            {/* Water sample beakers & salinity testing jars */}
            {[
              { x: -0.78, col: '#38bdf8' },
              { x: -0.45, col: '#22d3ee' },
              { x: -0.12, col: '#2dd4bf' },
              { x: 0.22, col: '#0ea5e9' },
            ].map((b, idx) => (
              <mesh key={idx} position={[b.x, 1.08, 0.08]} castShadow>
                <cylinderGeometry args={[0.09, 0.09, 0.26, 12]} />
                <meshStandardMaterial color={b.col} transparent opacity={0.78} roughness={0.2} />
              </mesh>
            ))}
            {/* Digital salinity & dissolved-oxygen meter */}
            <mesh position={[0.78, 1.08, -0.1]} castShadow>
              <boxGeometry args={[0.42, 0.28, 0.34]} />
              <meshStandardMaterial color="#1e293b" roughness={0.4} />
            </mesh>
            <mesh position={[0.78, 1.12, 0.08]}>
              <boxGeometry args={[0.3, 0.14, 0.02]} />
              <meshStandardMaterial color="#0f172a" emissive="#22d3ee" emissiveIntensity={0.7} />
            </mesh>
          </group>

          <GlbProp model="bookshelf" position={[-5.8, 0, -5.5]} />
        </>
      )}

      {sceneId === 'cc-student-center' && (
        <>
          {/* Modern Advising Desk */}
          <mesh position={[-3.0, 0.48, -3.5]} castShadow receiveShadow>
            <boxGeometry args={[2.8, 0.96, 0.9]} />
            <meshStandardMaterial color="#0891b2" roughness={0.5} />
          </mesh>
          <mesh position={[-3.0, 0.99, -3.5]} castShadow>
            <boxGeometry args={[2.95, 0.08, 1.02]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.35} />
          </mesh>
          <GlbProp model="bookshelf" position={[-5.8, 0, -5.5]} />
          <GlbProp model="bookshelf" position={[5.8, 0, -5.5]} />
          <GlbProp model="bench" position={[5.2, 0, 2.2]} rotation={[0, -Math.PI / 2, 0]} />
          {/* 2+2 Transfer Path Banner */}
          <group position={[ROOM_W / 2 - 0.14, 2.45, 1.4]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh>
              <boxGeometry args={[3.2, 1.25, 0.06]} />
              <meshStandardMaterial color="#0e7490" roughness={0.45} />
            </mesh>
            <Html position={[0, 0, 0.1]} center distanceFactor={9} zIndexRange={[10, 0]}>
              <WorldSign size="sm" tone="cc" title="2+2 Transfer Path" subtitle="2 yrs Harborview → 2 yrs university" />
            </Html>
          </group>
        </>
      )}

      {sceneId === 'cc-nursing' && (
        <>
          {/* Clinical Exam Bed / Simulation Bay (West Side) */}
          <group position={[-5.6, 0, 2.0]}>
            {/* Caster wheels & steel undercarriage */}
            {[
              [-0.52, -0.98],
              [0.52, -0.98],
              [-0.52, 0.98],
              [0.52, 0.98],
            ].map(([lx, lz], i) => (
              <mesh key={i} position={[lx, 0.07, lz]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.07, 0.07, 0.05, 10]} />
                <meshStandardMaterial color="#334155" roughness={0.6} />
              </mesh>
            ))}
            <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.32, 0.72, 2.4]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.55} />
            </mesh>
            {/* Clinical mattress */}
            <mesh position={[0, 0.9, 0]} castShadow>
              <boxGeometry args={[1.25, 0.18, 2.35]} />
              <meshStandardMaterial color="#38bdf8" roughness={0.68} />
            </mesh>
            {/* Folded coastal-teal blanket across foot of bed */}
            <mesh position={[0, 1.0, 0.62]} castShadow>
              <boxGeometry args={[1.28, 0.06, 0.92]} />
              <meshStandardMaterial color="#0d9488" roughness={0.85} />
            </mesh>
            {/* Pillow */}
            <mesh position={[0, 1.04, -0.85]} castShadow>
              <boxGeometry args={[0.82, 0.16, 0.45]} />
              <meshStandardMaterial color="#ffffff" roughness={0.85} />
            </mesh>
            {/* Headboard & Footboard panels */}
            <mesh position={[0, 1.08, -1.2]} castShadow>
              <boxGeometry args={[1.34, 0.74, 0.08]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.35} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.96, 1.2]} castShadow>
              <boxGeometry args={[1.34, 0.52, 0.08]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.35} roughness={0.4} />
            </mesh>
            {/* Chrome side safety rails */}
            {[-0.65, 0.65].map((rx) => (
              <group key={rx} position={[rx, 1.08, -0.15]}>
                <mesh>
                  <boxGeometry args={[0.04, 0.045, 1.35]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.75} roughness={0.22} />
                </mesh>
                {[-0.52, 0.52].map((rz) => (
                  <mesh key={rz} position={[0, -0.14, rz]}>
                    <cylinderGeometry args={[0.018, 0.018, 0.28, 8]} />
                    <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.25} />
                  </mesh>
                ))}
              </group>
            ))}
          </group>

          {/* Ceiling Privacy Curtain Track & Draped Coastal-Teal Curtains Framing the Bed */}
          <group position={[-5.6, 0, 2.0]}>
            {/* Suspended aluminum ceiling track (north, south, and east rails) */}
            <mesh position={[0.1, 3.25, -1.7]}>
              <boxGeometry args={[3.6, 0.05, 0.05]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
            </mesh>
            <mesh position={[0.1, 3.25, 1.7]}>
              <boxGeometry args={[3.6, 0.05, 0.05]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
            </mesh>
            <mesh position={[1.9, 3.25, 0]}>
              <boxGeometry args={[0.05, 0.05, 3.45]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
            </mesh>
            {/* Ceiling hanger rods */}
            {[
              [1.9, -1.7],
              [1.9, 1.7],
              [-1.4, -1.7],
              [-1.4, 1.7],
            ].map(([hx, hz], idx) => (
              <mesh key={idx} position={[hx, (ROOM_H + 3.25) / 2, hz]}>
                <cylinderGeometry args={[0.015, 0.015, ROOM_H - 3.25, 8]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.28} />
              </mesh>
            ))}
            {/* Draped Coastal-Teal Privacy Curtain Panels (gathered at North & South corners so bed stays open to view) */}
            {[-1.7, 1.7].map((cz, sideIdx) => (
              <group key={sideIdx} position={[0.45, 0, cz]}>
                {/* Sheer mesh top header */}
                <mesh position={[0, 3.04, 0]}>
                  <boxGeometry args={[2.55, 0.38, 0.04]} />
                  <meshStandardMaterial color="#ccfbf1" transparent opacity={0.55} roughness={0.8} />
                </mesh>
                {/* Pleated coastal-teal fabric folds */}
                {[-1.08, -0.72, -0.36, 0, 0.36, 0.72, 1.08].map((px, pIdx) => (
                  <mesh
                    key={pIdx}
                    position={[px, 1.65, pIdx % 2 === 0 ? 0.025 : -0.025]}
                    castShadow
                  >
                    <boxGeometry args={[0.38, 2.42, 0.055]} />
                    <meshStandardMaterial
                      color={pIdx % 2 === 0 ? '#0d9488' : '#14b8a6'}
                      roughness={0.88}
                    />
                  </mesh>
                ))}
              </group>
            ))}
            {/* Gathered corner curtain swag along east rail ends */}
            {[-1.32, 1.32].map((ez, eIdx) => (
              <mesh key={eIdx} position={[1.9, 1.68, ez]} castShadow>
                <cylinderGeometry args={[0.14, 0.18, 2.46, 10]} />
                <meshStandardMaterial color="#0f766e" roughness={0.88} />
              </mesh>
            ))}
          </group>

          {/* Rolling IV Drip Stand beside the Exam Bed */}
          <group position={[-4.45, 0, 0.95]}>
            {/* 4-caster star base */}
            {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, idx) => (
              <group key={idx} rotation={[0, ang, 0]}>
                <mesh position={[0.16, 0.09, 0]} rotation={[0, 0, -0.18]}>
                  <boxGeometry args={[0.32, 0.035, 0.045]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.28} />
                </mesh>
                <mesh position={[0.3, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.038, 0.038, 0.03, 10]} />
                  <meshStandardMaterial color="#1e293b" roughness={0.7} />
                </mesh>
              </group>
            ))}
            {/* Chrome vertical pole */}
            <mesh position={[0, 1.15, 0]} castShadow>
              <cylinderGeometry args={[0.022, 0.028, 2.15, 10]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
            </mesh>
            {/* Top T-hook bar */}
            <mesh position={[0, 2.2, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.014, 0.014, 0.36, 8]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
            </mesh>
            {/* Translucent Hanging Saline IV Bag */}
            <group position={[0.14, 1.98, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.14, 0.28, 0.06]} />
                <meshStandardMaterial
                  color="#bae6fd"
                  transparent
                  opacity={0.72}
                  roughness={0.15}
                />
              </mesh>
              {/* Saline fluid fill inside bag */}
              <mesh position={[0, -0.04, 0]}>
                <boxGeometry args={[0.11, 0.16, 0.045]} />
                <meshStandardMaterial color="#38bdf8" transparent opacity={0.58} roughness={0.2} />
              </mesh>
              {/* Drip chamber & clear tubing */}
              <mesh position={[0, -0.22, 0]}>
                <cylinderGeometry args={[0.012, 0.012, 0.18, 8]} />
                <meshStandardMaterial color="#e0f2fe" transparent opacity={0.7} />
              </mesh>
            </group>
            {/* Clamped Electronic Infusion Pump Module */}
            <group position={[0.08, 1.32, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.2, 0.24, 0.14]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.03, 0.075]}>
                <boxGeometry args={[0.14, 0.09, 0.01]} />
                <meshStandardMaterial color="#0f172a" emissive="#38bdf8" emissiveIntensity={0.6} />
              </mesh>
              <BlinkingLed position={[0.05, -0.06, 0.076]} color="#34d399" speed={2.2} phase={0.4} />
            </group>
          </group>

          {/* Wall-Mounted Glowing Patient Vitals Monitor behind/beside Bed (West Wall) */}
          <group position={[-ROOM_W / 2 + 0.18, 2.15, 0.85]} rotation={[0, Math.PI / 2, 0]}>
            {/* Wall mounting arm */}
            <mesh position={[0, 0, -0.06]}>
              <boxGeometry args={[0.28, 0.22, 0.12]} />
              <meshStandardMaterial color="#475569" metalness={0.65} roughness={0.35} />
            </mesh>
            {/* Clinical monitor bezel */}
            <mesh castShadow>
              <boxGeometry args={[1.28, 0.92, 0.08]} />
              <meshStandardMaterial color="#1e293b" roughness={0.38} />
            </mesh>
            {/* Dark monitor screen */}
            <mesh position={[0, 0, 0.045]}>
              <boxGeometry args={[1.14, 0.78, 0.015]} />
              <meshStandardMaterial color="#0f172a" roughness={0.22} />
            </mesh>
            {/* Glowing Green ECG Waveform Bars */}
            {[-0.4, -0.22, -0.04, 0.14, 0.32].map((bx, i) => (
              <mesh
                key={i}
                position={[bx, i % 2 === 0 ? 0.22 : 0.08, 0.06]}
                rotation={[0, 0, i % 2 === 0 ? 0.52 : -0.52]}
              >
                <boxGeometry args={[0.18, 0.032, 0.01]} />
                <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={0.95} />
              </mesh>
            ))}
            {/* Blue SpO2 Readout Bar & Indicator Block */}
            <mesh position={[-0.14, -0.1, 0.06]}>
              <boxGeometry args={[0.68, 0.085, 0.01]} />
              <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.85} />
            </mesh>
            <mesh position={[0.38, -0.1, 0.06]}>
              <boxGeometry args={[0.22, 0.16, 0.01]} />
              <meshStandardMaterial color="#bae6fd" emissive="#0ea5e9" emissiveIntensity={0.8} />
            </mesh>
            {/* Amber BP / Resp metric strip */}
            <mesh position={[-0.08, -0.28, 0.06]}>
              <boxGeometry args={[0.8, 0.065, 0.01]} />
              <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.75} />
            </mesh>
            <BlinkingLed position={[0.46, 0.36, 0.05]} color="#34d399" speed={3.0} phase={0} />
          </group>

          {/* Clinical Handwashing Sink & Upper Supply Cabinet (Northwest Corner) */}
          <group position={[-5.8, 0, -5.75]}>
            {/* Crisp white lower sink vanity */}
            <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.95, 0.88, 0.82]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.42} />
            </mesh>
            {/* Coastal-teal kickplate */}
            <mesh position={[0, 0.06, 0.03]}>
              <boxGeometry args={[1.9, 0.12, 0.78]} />
              <meshStandardMaterial color="#0f766e" roughness={0.5} />
            </mesh>
            {/* Stainless-steel countertop & recessed sink basin */}
            <mesh position={[0, 0.91, 0]} castShadow>
              <boxGeometry args={[2.04, 0.06, 0.88]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.24} />
            </mesh>
            <mesh position={[-0.25, 0.945, 0.04]}>
              <boxGeometry args={[0.74, 0.02, 0.52]} />
              <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.22} />
            </mesh>
            {/* Chrome gooseneck faucet */}
            <mesh position={[-0.25, 1.12, -0.26]}>
              <cylinderGeometry args={[0.022, 0.026, 0.36, 10]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
            </mesh>
            <mesh position={[-0.25, 1.28, -0.15]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 0.24, 10]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
            </mesh>
            {/* Wall-mounted soap dispenser & nitrile glove-box dispenser */}
            <mesh position={[0.42, 1.38, -0.34]} castShadow>
              <boxGeometry args={[0.16, 0.28, 0.12]} />
              <meshStandardMaterial color="#ffffff" roughness={0.35} />
            </mesh>
            <mesh position={[0.42, 1.38, -0.27]}>
              <boxGeometry args={[0.06, 0.12, 0.02]} />
              <meshStandardMaterial color="#0ea5e9" roughness={0.3} />
            </mesh>
            {/* Nitrile Glove-Box Dispenser */}
            <group position={[0.78, 1.44, -0.34]}>
              <mesh castShadow>
                <boxGeometry args={[0.32, 0.18, 0.13]} />
                <meshStandardMaterial color="#0284c7" roughness={0.4} />
              </mesh>
              <mesh position={[0, 0, 0.07]}>
                <boxGeometry args={[0.18, 0.055, 0.015]} />
                <meshStandardMaterial color="#e0f2fe" roughness={0.5} />
              </mesh>
            </group>
            {/* Upper Clinical Supply Cabinet */}
            <group position={[0, 2.48, -0.16]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[1.95, 0.92, 0.5]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.42} />
              </mesh>
              <mesh position={[0, 0.44, 0.26]}>
                <boxGeometry args={[1.95, 0.06, 0.02]} />
                <meshStandardMaterial color="#0d9488" roughness={0.45} />
              </mesh>
              {[-0.14, 0.14].map((hx) => (
                <mesh key={hx} position={[hx, -0.12, 0.27]}>
                  <boxGeometry args={[0.03, 0.22, 0.04]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.25} />
                </mesh>
              ))}
            </group>
          </group>

          <GlbProp model="bookshelf" position={[5.8, 0, -5.5]} />
        </>
      )}

      {sceneId === 'cc-allied-health' && (
        <>
          {/* EMT Training Stretcher / Gurney */}
          <group position={[4.2, 0, 1.6]}>
            {/* Metal undercarriage & legs */}
            {[
              [-0.45, -0.95],
              [0.45, -0.95],
              [-0.45, 0.95],
              [0.45, 0.95],
            ].map(([lx, lz], i) => (
              <group key={i} position={[lx, 0, lz]}>
                <mesh position={[0, 0.42, 0]} castShadow>
                  <cylinderGeometry args={[0.035, 0.035, 0.84, 8]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.65} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.08, 0.08, 0.05, 10]} />
                  <meshStandardMaterial color="#1e293b" roughness={0.7} />
                </mesh>
              </group>
            ))}
            {/* Stretcher bed frame */}
            <mesh position={[0, 0.84, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.1, 0.1, 2.35]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.4} roughness={0.4} />
            </mesh>
            {/* Bright EMT orange-red mattress */}
            <mesh position={[0, 0.96, 0]} castShadow>
              <boxGeometry args={[1.02, 0.15, 2.25]} />
              <meshStandardMaterial color="#f97316" roughness={0.65} />
            </mesh>
            {/* White headrest pillow */}
            <mesh position={[0, 1.08, -0.82]}>
              <boxGeometry args={[0.68, 0.12, 0.4]} />
              <meshStandardMaterial color="#ffffff" roughness={0.85} />
            </mesh>
            {/* Side safety rails */}
            {[-0.55, 0.55].map((rx) => (
              <mesh key={rx} position={[rx, 1.12, 0]}>
                <boxGeometry args={[0.04, 0.05, 1.6]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.6} roughness={0.3} />
              </mesh>
            ))}
          </group>

          {/* Bright Red Medical Supply Cabinet with White Cross Emblem */}
          <group position={[6.0, 0, -4.9]}>
            <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.55, 2.3, 0.85]} />
              <meshStandardMaterial color="#dc2626" roughness={0.45} />
            </mesh>
            {/* White cross emblem */}
            <mesh position={[0, 1.48, 0.44]}>
              <boxGeometry args={[0.62, 0.18, 0.02]} />
              <meshStandardMaterial color="#ffffff" roughness={0.35} />
            </mesh>
            <mesh position={[0, 1.48, 0.44]}>
              <boxGeometry args={[0.18, 0.62, 0.02]} />
              <meshStandardMaterial color="#ffffff" roughness={0.35} />
            </mesh>
            {/* Silver door handles */}
            {[-0.12, 0.12].map((hx) => (
              <mesh key={hx} position={[hx, 0.92, 0.45]}>
                <boxGeometry args={[0.04, 0.28, 0.05]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.7} roughness={0.25} />
              </mesh>
            ))}
          </group>

          {/* Anatomy / Vitals Wall Display Board on East Wall */}
          <group position={[ROOM_W / 2 - 0.14, 2.45, 1.2]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh>
              <boxGeometry args={[3.2, 1.65, 0.08]} />
              <meshStandardMaterial color="#1e293b" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0, 0.045]}>
              <boxGeometry args={[2.96, 1.42, 0.02]} />
              <meshStandardMaterial color="#0f172a" roughness={0.35} />
            </mesh>
            {/* Glowing green ECG vitals bars */}
            {[-0.95, -0.55, -0.15, 0.25, 0.65, 1.0].map((bx, i) => (
              <mesh
                key={i}
                position={[bx, i % 2 === 0 ? 0.22 : -0.05, 0.065]}
                rotation={[0, 0, i % 2 === 0 ? 0.5 : -0.5]}
              >
                <boxGeometry args={[0.38, 0.05, 0.015]} />
                <meshStandardMaterial
                  color="#34d399"
                  emissive="#10b981"
                  emissiveIntensity={0.85}
                />
              </mesh>
            ))}
            {/* Heart rate accent bar */}
            <mesh position={[0, -0.42, 0.065]}>
              <boxGeometry args={[2.2, 0.12, 0.015]} />
              <meshStandardMaterial
                color="#fb7185"
                emissive="#e11d48"
                emissiveIntensity={0.75}
              />
            </mesh>
          </group>

          <GlbProp model="bookshelf" position={[-5.8, 0, -5.5]} />
        </>
      )}

      {sceneId === 'cc-medlab' && (
        <>
          {/* Clinical Microscope & Centrifuge Lab Bench */}
          <group position={[4.2, 0, -1.4]}>
            <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.7, 0.88, 1.1]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.91, 0]} castShadow>
              <boxGeometry args={[2.82, 0.08, 1.18]} />
              <meshStandardMaterial color="#0f766e" roughness={0.38} />
            </mesh>
            <GlbProp model="microscope" position={[-0.7, 0.95, 0]} rotation={[0, -0.35, 0]} scale={1.15} />
            {/* Benchtop Centrifuge */}
            <group position={[0.62, 0.95, 0]}>
              <mesh position={[0, 0.16, 0]} castShadow>
                <cylinderGeometry args={[0.28, 0.32, 0.32, 18]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
              </mesh>
              <mesh position={[0, 0.34, 0]}>
                <cylinderGeometry args={[0.26, 0.28, 0.06, 18]} />
                <meshStandardMaterial color="#0284c7" roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.16, 0.3]}>
                <boxGeometry args={[0.18, 0.1, 0.04]} />
                <meshStandardMaterial color="#0f172a" emissive="#34d399" emissiveIntensity={0.55} />
              </mesh>
            </group>
          </group>

          {/* Pharmacy Shelf with Colored Medicine Bottles */}
          <group position={[6.0, 0, -5.0]}>
            <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.0, 2.3, 0.72]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.45} />
            </mesh>
            {[0.58, 1.1, 1.62].map((sy, rowIdx) => (
              <group key={rowIdx} position={[0, sy, 0.22]}>
                <mesh>
                  <boxGeometry args={[1.82, 0.05, 0.34]} />
                  <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
                </mesh>
                {[-0.68, -0.34, 0, 0.34, 0.68].map((bx, bIdx) => {
                  const palette = ['#0ea5e9', '#10b981', '#f59e0b', '#e11d48', '#6366f1'];
                  const col = palette[(rowIdx + bIdx) % palette.length];
                  return (
                    <group key={bIdx} position={[bx, 0.14, 0.04]}>
                      <mesh castShadow>
                        <cylinderGeometry args={[0.075, 0.075, 0.22, 12]} />
                        <meshStandardMaterial color={col} roughness={0.3} />
                      </mesh>
                      <mesh position={[0, 0.13, 0]}>
                        <cylinderGeometry args={[0.055, 0.055, 0.05, 12]} />
                        <meshStandardMaterial color="#ffffff" roughness={0.4} />
                      </mesh>
                    </group>
                  );
                })}
              </group>
            ))}
          </group>

          <GlbProp model="bookshelf" position={[-5.8, 0, -5.5]} />
          <GlbProp model="lab-table" position={[4.2, 0, 2.3]} />
        </>
      )}

      {sceneId === 'cc-trades' && (
        <>
          {/* Warm Modern-Industrial Hanging Pendant Lights */}
          {[
            [-3.4, 0.8],
            [0.0, 1.2],
            [3.4, -0.6],
          ].map(([px, pz], idx) => (
            <IndustrialPendant
              key={`trades-pendant-${idx}`}
              position={[px, ROOM_H, pz]}
              drop={0.88}
              shadeColor="#1e293b"
              collarColor="#f97316"
            />
          ))}

          {/* Pegboard Tool Wall on East Wall */}
          <group position={[ROOM_W / 2 - 0.14, 2.25, 1.3]} rotation={[0, -Math.PI / 2, 0]}>
            {/* Dark-steel outer frame */}
            <mesh castShadow>
              <boxGeometry args={[3.4, 1.65, 0.08]} />
              <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.4} />
            </mesh>
            {/* Warm-tan industrial pegboard backing */}
            <mesh position={[0, 0, 0.045]}>
              <boxGeometry args={[3.18, 1.44, 0.02]} />
              <meshStandardMaterial color="#a89074" roughness={0.82} />
            </mesh>
            {/* Safety-orange top header bar */}
            <mesh position={[0, 0.78, 0.05]}>
              <boxGeometry args={[3.24, 0.08, 0.03]} />
              <meshStandardMaterial color="#f97316" roughness={0.45} />
            </mesh>
            {/* Hanging Silver Wrenches (left section) */}
            {[-1.25, -0.98, -0.72, -0.48].map((wx, idx) => (
              <group key={idx} position={[wx, 0.18 - idx * 0.04, 0.08]}>
                <mesh>
                  <boxGeometry args={[0.055, 0.56 - idx * 0.06, 0.025]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
                </mesh>
                <mesh position={[0, 0.28 - idx * 0.03, 0]}>
                  <torusGeometry args={[0.055, 0.018, 8, 12]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.22} />
                </mesh>
              </group>
            ))}
            {/* Hanging Red-Handled Pliers (center) */}
            {[-0.08, 0.22].map((px, idx) => (
              <group key={idx} position={[px, 0.12, 0.08]}>
                <mesh position={[0, 0.16, 0]}>
                  <boxGeometry args={[0.09, 0.16, 0.025]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.25} />
                </mesh>
                <mesh position={[-0.04, -0.08, 0]} rotation={[0, 0, 0.15]}>
                  <boxGeometry args={[0.04, 0.3, 0.025]} />
                  <meshStandardMaterial color="#dc2626" roughness={0.5} />
                </mesh>
                <mesh position={[0.04, -0.08, 0]} rotation={[0, 0, -0.15]}>
                  <boxGeometry args={[0.04, 0.3, 0.025]} />
                  <meshStandardMaterial color="#dc2626" roughness={0.5} />
                </mesh>
              </group>
            ))}
            {/* Cordless Drill Silhouette (right-upper) */}
            <group position={[0.78, 0.22, 0.09]}>
              <mesh position={[0, 0.08, 0]}>
                <boxGeometry args={[0.38, 0.13, 0.08]} />
                <meshStandardMaterial color="#facc15" roughness={0.42} />
              </mesh>
              <mesh position={[-0.24, 0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.035, 0.045, 0.12, 10]} />
                <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
              </mesh>
              <mesh position={[0.04, -0.09, 0]} rotation={[0, 0, 0.18]}>
                <boxGeometry args={[0.09, 0.24, 0.06]} />
                <meshStandardMaterial color="#1e293b" roughness={0.65} />
              </mesh>
              <mesh position={[0.08, -0.22, 0]}>
                <boxGeometry args={[0.18, 0.09, 0.08]} />
                <meshStandardMaterial color="#facc15" roughness={0.45} />
              </mesh>
            </group>
            {/* Safety Goggles & Level Bar (lower row) */}
            <group position={[1.25, -0.26, 0.09]}>
              <mesh position={[-0.08, 0, 0]}>
                <boxGeometry args={[0.14, 0.1, 0.05]} />
                <meshStandardMaterial color="#bae6fd" transparent opacity={0.78} roughness={0.15} />
              </mesh>
              <mesh position={[0.08, 0, 0]}>
                <boxGeometry args={[0.14, 0.1, 0.05]} />
                <meshStandardMaterial color="#bae6fd" transparent opacity={0.78} roughness={0.15} />
              </mesh>
              <mesh position={[0, 0.045, 0]}>
                <boxGeometry args={[0.32, 0.025, 0.055]} />
                <meshStandardMaterial color="#f97316" roughness={0.45} />
              </mesh>
            </group>
            {/* Yellow carpenter's level bar */}
            <mesh position={[-0.25, -0.44, 0.08]}>
              <boxGeometry args={[1.35, 0.1, 0.04]} />
              <meshStandardMaterial color="#eab308" roughness={0.45} />
            </mesh>
          </group>

          {/* EMT Conduit & 3-Phase Breaker Training Wall on West Wall */}
          <group position={[-ROOM_W / 2 + 0.14, 2.15, 1.3]} rotation={[0, Math.PI / 2, 0]}>
            {/* Industrial plywood/slate training backboard */}
            <mesh castShadow>
              <boxGeometry args={[3.5, 2.05, 0.07]} />
              <meshStandardMaterial color="#334155" roughness={0.65} />
            </mesh>
            {/* Main 3-Phase Breaker Panel Enclosure */}
            <group position={[-0.95, 0.05, 0.1]}>
              <mesh castShadow>
                <boxGeometry args={[0.92, 1.32, 0.18]} />
                <meshStandardMaterial color="#64748b" metalness={0.55} roughness={0.38} />
              </mesh>
              {/* Yellow high-voltage diamond warning decal */}
              <mesh position={[0, 0.42, 0.095]} rotation={[0, 0, Math.PI / 4]}>
                <boxGeometry args={[0.18, 0.18, 0.01]} />
                <meshStandardMaterial color="#facc15" roughness={0.4} />
              </mesh>
              {/* 3-phase glowing status LEDs */}
              <BlinkingLed position={[-0.2, -0.42, 0.095]} color="#34d399" speed={2.2} phase={0.2} />
              <BlinkingLed position={[0, -0.42, 0.095]} color="#facc15" speed={2.8} phase={1.1} />
              <BlinkingLed position={[0.2, -0.42, 0.095]} color="#ef4444" speed={3.4} phase={2.0} />
            </group>
            {/* Gleaming Silver Metallic EMT Conduit Runs */}
            {[0.46, 0.08, -0.3].map((cy, idx) => (
              <mesh key={idx} position={[0.45, cy, 0.08]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.028, 0.028, 2.05, 10]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
              </mesh>
            ))}
            {[0.05, 0.72, 1.38].map((cx, idx) => (
              <mesh key={idx} position={[cx, 0.08, 0.08]}>
                <cylinderGeometry args={[0.026, 0.026, 1.48, 10]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.2} />
              </mesh>
            ))}
            {/* Gray Steel Junction Boxes & Color-Coded Industrial Disconnects */}
            {[
              { x: 0.05, y: 0.46, handleCol: '#ef4444' },
              { x: 0.72, y: 0.08, handleCol: '#facc15' },
              { x: 1.38, y: -0.3, handleCol: '#2563eb' },
            ].map((jb, idx) => (
              <group key={idx} position={[jb.x, jb.y, 0.12]}>
                <mesh castShadow>
                  <boxGeometry args={[0.32, 0.36, 0.14]} />
                  <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.35} />
                </mesh>
                {/* Color-coded disconnect lever */}
                <mesh position={[0.18, 0.04, 0.02]}>
                  <boxGeometry args={[0.07, 0.18, 0.05]} />
                  <meshStandardMaterial color={jb.handleCol} roughness={0.4} />
                </mesh>
              </group>
            ))}
          </group>

          {/* Rolling Red Mechanic's Tool Chest near Northwest Corner */}
          <group position={[-5.6, 0, -5.35]}>
            {/* 4 swivel casters */}
            {[
              [-0.58, -0.26],
              [0.58, -0.26],
              [-0.58, 0.26],
              [0.58, 0.26],
            ].map(([cx, cz], i) => (
              <mesh key={i} position={[cx, 0.06, cz]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.06, 0.06, 0.05, 10]} />
                <meshStandardMaterial color="#1e293b" roughness={0.7} />
              </mesh>
            ))}
            {/* Glossy red steel cabinet body */}
            <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.45, 1.0, 0.68]} />
              <meshStandardMaterial color="#dc2626" metalness={0.35} roughness={0.32} />
            </mesh>
            {/* Black rubberized top mat */}
            <mesh position={[0, 1.13, 0]}>
              <boxGeometry args={[1.42, 0.03, 0.65]} />
              <meshStandardMaterial color="#1e293b" roughness={0.85} />
            </mesh>
            {/* 5 stacked drawers with gleaming silver pulls */}
            {[0.25, 0.43, 0.61, 0.79, 0.97].map((dy, idx) => (
              <group key={idx} position={[0, dy, 0.35]}>
                <mesh>
                  <boxGeometry args={[1.32, 0.14, 0.02]} />
                  <meshStandardMaterial color="#b91c1c" metalness={0.35} roughness={0.35} />
                </mesh>
                <mesh position={[0, 0.04, 0.022]}>
                  <boxGeometry args={[1.18, 0.026, 0.025]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
                </mesh>
              </group>
            ))}
            {/* Chrome side push handle */}
            <mesh position={[0.78, 0.98, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.022, 0.022, 0.52, 8]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
            </mesh>
          </group>

          {/* Sawhorses with Bundled Silver EMT Conduit */}
          <group position={[4.7, 0, 2.5]} rotation={[0, -0.18, 0]}>
            {[-0.85, 0.85].map((sx, idx) => (
              <group key={idx} position={[sx, 0, 0]}>
                <mesh position={[0, 0.78, 0]} castShadow>
                  <boxGeometry args={[0.12, 0.1, 0.92]} />
                  <meshStandardMaterial color="#f97316" roughness={0.48} />
                </mesh>
                <mesh position={[0, 0.39, -0.32]} rotation={[0.18, 0, 0]} castShadow>
                  <boxGeometry args={[0.07, 0.82, 0.07]} />
                  <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.4} />
                </mesh>
                <mesh position={[0, 0.39, 0.32]} rotation={[-0.18, 0, 0]} castShadow>
                  <boxGeometry args={[0.07, 0.82, 0.07]} />
                  <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.4} />
                </mesh>
              </group>
            ))}
            {/* Bundled metallic conduit pipes resting across sawhorses */}
            {[-0.22, -0.07, 0.08, 0.23].map((pz, idx) => (
              <mesh key={idx} position={[0, 0.87, pz]} rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.032, 0.032, 2.55, 10]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
              </mesh>
            ))}
          </group>

          {/* Industrial Steel Wire & Cable Spool Rack (Red, Blue, Yellow Spools) */}
          <group position={[5.8, 0, 4.3]} rotation={[0, -0.35, 0]}>
            {/* Upright steel A-frame sides */}
            {[-0.46, 0.46].map((fx) => (
              <mesh key={fx} position={[fx, 0.72, 0]} castShadow>
                <boxGeometry args={[0.07, 1.44, 0.56]} />
                <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.38} />
              </mesh>
            ))}
            {/* Three stacked colorful cable spools */}
            {[
              { y: 0.36, col: '#ef4444' },
              { y: 0.76, col: '#2563eb' },
              { y: 1.16, col: '#facc15' },
            ].map((spool, idx) => (
              <group key={idx} position={[0, spool.y, 0]}>
                {/* Steel axle */}
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.022, 0.022, 0.96, 8]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
                </mesh>
                {/* Wound colored cable drum */}
                <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                  <cylinderGeometry args={[0.16, 0.16, 0.68, 16]} />
                  <meshStandardMaterial color={spool.col} roughness={0.5} />
                </mesh>
                {/* Spool end flanges */}
                {[-0.36, 0.36].map((flx) => (
                  <mesh key={flx} position={[flx, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.19, 0.19, 0.03, 16]} />
                    <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
                  </mesh>
                ))}
              </group>
            ))}
          </group>

          {/* Tool & equipment shelf + work table */}
          <GlbProp model="bookshelf" position={[5.8, 0, -5.5]} />
          <GlbProp model="lab-table" position={[-5.6, 0, 2.2]} rotation={[0, Math.PI / 2, 0]} />
          {/* Safety yellow floor hazard border around workshop zone */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.2, 0.015, -1.0]}>
            <ringGeometry args={[1.65, 1.82, 4]} />
            <meshStandardMaterial color="#facc15" roughness={0.6} />
          </mesh>
        </>
      )}

      {sceneId === 'cc-cyber' && (
        <>
          {/* Warm Modern-Industrial Hanging Pendant Lights */}
          {[
            [-4.6, 2.2],
            [3.2, -1.0],
            [4.4, 2.4],
          ].map(([px, pz], idx) => (
            <IndustrialPendant
              key={`cyber-pendant-${idx}`}
              position={[px, ROOM_H, pz]}
              drop={0.86}
              shadeColor="#1e293b"
              collarColor="#06b6d4"
            />
          ))}

          {/* Secondary Cybersecurity Monitoring Desk on West Wall (clear of activity console) */}
          <group position={[-5.5, 0, 2.2]} rotation={[0, Math.PI / 2, 0]}>
            {/* Sleek dark command desk */}
            <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.9, 0.08, 1.2]} />
              <meshStandardMaterial color="#1e293b" roughness={0.45} />
            </mesh>
            {[-1.3, 1.3].map((lx) => (
              <mesh key={lx} position={[lx, 0.37, 0]} castShadow>
                <boxGeometry args={[0.1, 0.74, 1.05]} />
                <meshStandardMaterial color="#0f172a" roughness={0.5} />
              </mesh>
            ))}
            {/* Triple glowing monitors (left, center, right) */}
            {[
              { x: -0.92, z: -0.14, rotY: 0.3, col: '#0284c7' },
              { x: 0, z: -0.28, rotY: 0, col: '#0ea5e9' },
              { x: 0.92, z: -0.14, rotY: -0.3, col: '#06b6d4' },
            ].map((mon, idx) => (
              <group key={idx} position={[mon.x, 1.18, mon.z]} rotation={[0, mon.rotY, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[0.88, 0.56, 0.05]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.35} />
                </mesh>
                <mesh position={[0, 0, 0.03]}>
                  <boxGeometry args={[0.8, 0.48, 0.015]} />
                  <meshStandardMaterial
                    color="#0c4a6e"
                    emissive={mon.col}
                    emissiveIntensity={0.65}
                    roughness={0.2}
                  />
                </mesh>
                <mesh position={[0, -0.34, -0.02]}>
                  <boxGeometry args={[0.09, 0.18, 0.07]} />
                  <meshStandardMaterial color="#475569" />
                </mesh>
              </group>
            ))}
          </group>

          {/* Network Rack with Cyan/Green Status Lights */}
          <group position={[6.1, 0, -5.0]}>
            <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.15, 2.5, 1.0]} />
              <meshStandardMaterial color="#0f172a" roughness={0.42} metalness={0.45} />
            </mesh>
            {[0.45, 0.85, 1.25, 1.65, 2.05].map((sy, idx) => (
              <group key={idx} position={[0, sy, 0.51]}>
                <mesh>
                  <boxGeometry args={[0.98, 0.24, 0.02]} />
                  <meshStandardMaterial color="#1e293b" roughness={0.45} />
                </mesh>
                <BlinkingLed
                  position={[-0.36, 0, 0.02]}
                  color="#22d3ee"
                  speed={2.8 + idx * 0.4}
                  phase={idx * 0.9}
                />
                <BlinkingLed
                  position={[-0.22, 0, 0.02]}
                  color="#34d399"
                  speed={3.4 + idx * 0.3}
                  phase={idx * 1.4}
                />
                <BlinkingLed
                  position={[-0.08, 0, 0.02]}
                  color="#38bdf8"
                  speed={2.1 + idx * 0.5}
                  phase={idx * 0.5}
                />
                <BlinkingLed
                  position={[0.06, 0, 0.02]}
                  color="#10b981"
                  speed={3.9 + idx * 0.2}
                  phase={idx * 1.8}
                />
              </group>
            ))}
          </group>

          {/* Cable-Tray Lab Table with Patch Switch & Ethernet Bundles */}
          <group position={[4.4, 0, 2.4]}>
            <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.5, 0.88, 1.05]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.91, 0]} castShadow>
              <boxGeometry args={[2.6, 0.07, 1.12]} />
              <meshStandardMaterial color="#334155" roughness={0.45} />
            </mesh>
            {/* Network switch box */}
            <mesh position={[-0.55, 1.02, -0.15]} castShadow>
              <boxGeometry args={[0.95, 0.16, 0.48]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} />
            </mesh>
            {/* Colorful ethernet cable bundles along cable tray */}
            {[
              { z: 0.22, color: '#0284c7' },
              { z: 0.3, color: '#facc15' },
              { z: 0.38, color: '#10b981' },
            ].map((cable, cIdx) => (
              <mesh key={cIdx} position={[0.25, 0.97, cable.z]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.025, 0.025, 1.9, 8]} />
                <meshStandardMaterial color={cable.color} roughness={0.5} />
              </mesh>
            ))}
            {/* Overhead metallic cable tray rail */}
            <mesh position={[0, 1.75, -0.45]}>
              <boxGeometry args={[2.55, 0.06, 0.22]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.35} />
            </mesh>
            {[-1.2, 1.2].map((px) => (
              <mesh key={px} position={[px, 1.32, -0.45]}>
                <boxGeometry args={[0.06, 0.86, 0.06]} />
                <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.35} />
              </mesh>
            ))}
          </group>

          <GlbProp model="bookshelf" position={[-5.8, 0, -5.5]} />
        </>
      )}

      {sceneId === 'cc-fab' && (
        <>
          {/* Warm Modern-Industrial Hanging Pendant Lights */}
          {[
            [-4.6, 2.2],
            [4.5, -1.2],
            [4.5, 2.0],
          ].map(([px, pz], idx) => (
            <IndustrialPendant
              key={`fab-pendant-${idx}`}
              position={[px, ROOM_H, pz]}
              drop={0.88}
              shadeColor="#1e293b"
              collarColor="#f97316"
            />
          ))}

          {/* Industrial Yellow Safety Floor Markings */}
          <group position={[4.2, 0.015, 0.4]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2.5]}>
              <planeGeometry args={[4.4, 0.12]} />
              <meshStandardMaterial color="#facc15" roughness={0.6} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2.5]}>
              <planeGeometry args={[4.4, 0.12]} />
              <meshStandardMaterial color="#facc15" roughness={0.6} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.2, 0, 0]}>
              <planeGeometry args={[0.12, 5.12]} />
              <meshStandardMaterial color="#facc15" roughness={0.6} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.2, 0, 0]}>
              <planeGeometry args={[0.12, 5.12]} />
              <meshStandardMaterial color="#facc15" roughness={0.6} />
            </mesh>
          </group>

          {/* CNC Machine Enclosure */}
          <group position={[4.8, 0, -1.3]}>
            <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.1, 2.1, 1.55]} />
              <meshStandardMaterial color="#334155" metalness={0.45} roughness={0.45} />
            </mesh>
            <mesh position={[0, 1.98, 0.79]}>
              <boxGeometry args={[2.05, 0.14, 0.03]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.45} />
            </mesh>
            <mesh position={[-0.25, 1.25, 0.79]}>
              <boxGeometry args={[1.18, 0.88, 0.04]} />
              <meshStandardMaterial
                color="#bae6fd"
                emissive="#38bdf8"
                emissiveIntensity={0.3}
                transparent
                opacity={0.6}
                roughness={0.15}
              />
            </mesh>
            <mesh position={[0.68, 1.25, 0.79]}>
              <boxGeometry args={[0.42, 0.56, 0.05]} />
              <meshStandardMaterial color="#0f172a" emissive="#22c55e" emissiveIntensity={0.35} />
            </mesh>
          </group>

          {/* Articulated Industrial Robotic Arm on Pedestal */}
          <group position={[4.5, 0, 1.9]}>
            <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.48, 0.56, 0.84, 16]} />
              <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.96, 0]} castShadow>
              <cylinderGeometry args={[0.26, 0.3, 0.24, 14]} />
              <meshStandardMaterial color="#ea580c" metalness={0.35} roughness={0.35} />
            </mesh>
            <mesh position={[-0.12, 1.42, 0]} rotation={[0, 0, 0.32]} castShadow>
              <boxGeometry args={[0.16, 0.88, 0.16]} />
              <meshStandardMaterial color="#f97316" metalness={0.35} roughness={0.35} />
            </mesh>
            <mesh position={[-0.26, 1.82, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.11, 0.11, 0.22, 12]} />
              <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.3} />
            </mesh>
            <mesh position={[0.14, 1.95, 0]} rotation={[0, 0, -1.25]} castShadow>
              <boxGeometry args={[0.12, 0.82, 0.12]} />
              <meshStandardMaterial color="#f97316" metalness={0.35} roughness={0.35} />
            </mesh>
            <mesh position={[0.56, 2.06, 0]}>
              <boxGeometry args={[0.18, 0.14, 0.18]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.25} />
            </mesh>
          </group>

          {/* Heavy Metal Fabrication Workbench */}
          <GlbProp model="workbench" position={[-5.4, 0, 2.2]} rotation={[0, Math.PI / 2, 0]} scale={1.08} />
          <GlbProp model="bookshelf" position={[-5.8, 0, -5.5]} />
          <GlbProp model="bookshelf" position={[5.8, 0, -5.5]} />
        </>
      )}

      {/* ============ EXIT DOOR (SOUTH WALL BEHIND SPAWN) ============ */}
      <group
        position={exitPos}
        onClick={(e) => {
          e.stopPropagation();
          travelTo(exitDestination);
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
        {/* Door frame */}
        <mesh position={[0, 1.35, 0]}>
          <boxGeometry args={[2.2, 2.7, 0.14]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>
        {/* Door leaf */}
        <mesh position={[0, 1.32, -0.06]}>
          <boxGeometry args={[1.9, 2.52, 0.08]} />
          <meshStandardMaterial
            color={exitHovered ? '#fde68a' : '#e2e8f0'}
            emissive={exitHovered ? '#f59e0b' : '#38bdf8'}
            emissiveIntensity={exitHovered ? 0.55 : 0.18}
            roughness={0.45}
          />
        </mesh>
        {/* Illuminated EXIT sign above door */}
        <mesh position={[0, 2.95, -0.08]}>
          <boxGeometry args={[0.9, 0.3, 0.08]} />
          <meshStandardMaterial
            color="#10b981"
            emissive="#10b981"
            emissiveIntensity={0.8}
          />
        </mesh>

        <Html position={[0, 3.0, -0.25]} center distanceFactor={9} zIndexRange={[10, 0]}>
          <WorldSign
            size="sm"
            tone="exit"
            icon="🚪"
            title={exitLabel}
            subtitle={parentLoc ? 'Middle hallway · Click or press E' : 'Click or press E'}
            hovered={exitHovered}
          />
        </Html>
      </group>
    </>
  );
}
