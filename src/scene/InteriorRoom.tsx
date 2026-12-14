import { useEffect, useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WorldSign } from '../ui/WorldSign';
import { LOCATIONS } from '../data/campuses';
import { NPCS } from '../data/npcs';
import { POSTERS } from '../data/posters';
import { useGameStore } from '../store/gameStore';
import type { LocationInfo, MinigameId, SceneId } from '../types/game';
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
};

const RUG_ROOMS = new Set<SceneId>([
  'uni-student-center',
  'uni-clubs',
  'uni-library',
  'uni-philosophy',
  'uni-history',
  'cc-student-center',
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

interface InteriorDoorSpec {
  targetLoc: LocationInfo;
  position: [number, number, number];
  rotationY: number;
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
  const [hoveredDoorId, setHoveredDoorId] = useState<SceneId | null>(null);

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

  useEffect(() => {
    if (posterHovered || activityHovered || exitHovered || hoveredDoorId) {
      document.body.style.cursor = 'pointer';
    } else {
      document.body.style.cursor = 'auto';
    }
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [posterHovered, activityHovered, exitHovered, hoveredDoorId]);

  const npcPos: [number, number, number] = [-3.0, 0, -1.6];
  const secondaryNpcPos: [number, number, number] = [3.0, 0, -1.6];
  const posterPos: [number, number, number] = [0, 2.25, Z_NORTH + 0.1];
  const activityPos: [number, number, number] = [3.2, 0, -1.0];
  const exitPos: [number, number, number] = [0, 0, Z_SOUTH - 0.1];

  const interiorDoors = useMemo<InteriorDoorSpec[]>(() => {
    const doors: InteriorDoorSpec[] = [];

    if (loc.connectedRooms?.length) {
      loc.connectedRooms.forEach((targetId, idx) => {
        const targetLoc = LOCATIONS[targetId];
        if (!targetLoc) return;
        const onEast = idx % 2 === 0;
        doors.push({
          targetLoc,
          position: [onEast ? ROOM_W / 2 - 0.12 : -ROOM_W / 2 + 0.12, 0, 2.2],
          rotationY: onEast ? -Math.PI / 2 : Math.PI / 2,
        });
      });
    }

    if (loc.parentBuildingId) {
      const parentLoc = LOCATIONS[loc.parentBuildingId];
      if (parentLoc) {
        doors.push({
          targetLoc: parentLoc,
          position: [-ROOM_W / 2 + 0.12, 0, 2.2],
          rotationY: Math.PI / 2,
        });
      }
    }

    return doors;
  }, [loc.connectedRooms, loc.parentBuildingId]);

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

    for (const door of interiorDoors) {
      list.push({
        id: `interior-door-${door.targetLoc.id}`,
        position: door.position,
        radius: 2.6,
        label: `Enter ${door.targetLoc.name}`,
        sublabel: `Connected room in ${loc.buildingName}`,
        action: () => travelTo(door.targetLoc.id),
      });
    }

    list.push({
      id: `exit-${sceneId}`,
      position: exitPos,
      radius: 1.65,
      label: 'Exit to Campus',
      sublabel:
        loc.campus === 'university'
          ? 'Return to Maplewood University Quad'
          : 'Return to Harborview CC Courtyard',
      action: () => travelTo(outdoorScene),
    });

    return list;
  }, [
    npc,
    secondaryNpc,
    poster,
    minigameId,
    interiorDoors,
    sceneId,
    loc.campus,
    loc.buildingName,
    outdoorScene,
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

      {/* ============ INTERIOR WING DOORS (MULTI-ROOM BUILDINGS) ============ */}
      {interiorDoors.map(({ targetLoc, position, rotationY }) => {
        const isHovered = hoveredDoorId === targetLoc.id;
        return (
          <group
            key={`wing-door-${targetLoc.id}`}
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
            {/* Handsome wood outer frame */}
            <mesh position={[0, 1.4, 0]} castShadow>
              <boxGeometry args={[2.15, 2.8, 0.16]} />
              <meshStandardMaterial color="#5c3a21" roughness={0.62} />
            </mesh>
            {/* Room-colored accent transom header */}
            <mesh position={[0, 2.9, 0.02]}>
              <boxGeometry args={[2.25, 0.24, 0.18]} />
              <meshStandardMaterial
                color={isHovered ? '#f59e0b' : targetLoc.color}
                emissive={isHovered ? '#f59e0b' : targetLoc.color}
                emissiveIntensity={isHovered ? 0.5 : 0.2}
                roughness={0.45}
              />
            </mesh>
            {/* Wood door leaf */}
            <mesh position={[0, 1.35, 0.06]}>
              <boxGeometry args={[1.82, 2.58, 0.08]} />
              <meshStandardMaterial
                color={isHovered ? '#9a6539' : '#7c4d2b'}
                roughness={0.58}
              />
            </mesh>
            {/* Upper frosted glass window panes */}
            {[-0.42, 0.42].map((px) => (
              <mesh key={px} position={[px, 1.92, 0.1]}>
                <boxGeometry args={[0.66, 0.96, 0.03]} />
                <meshStandardMaterial
                  color={isHovered ? '#fef08a' : '#bae6fd'}
                  emissive={isHovered ? '#f59e0b' : targetLoc.color}
                  emissiveIntensity={isHovered ? 0.65 : 0.3}
                  roughness={0.2}
                />
              </mesh>
            ))}
            {/* Brass door handle */}
            <mesh position={[0.68, 1.15, 0.13]}>
              <boxGeometry args={[0.07, 0.24, 0.08]} />
              <meshStandardMaterial color="#facc15" metalness={0.75} roughness={0.28} />
            </mesh>
            {/* Glowing floor ring in front of the hallway door */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 1.05]}>
              <ringGeometry args={[0.62, 0.88, 28]} />
              <meshBasicMaterial
                color={isHovered ? '#fde047' : targetLoc.color}
                transparent
                opacity={isHovered ? 0.9 : 0.6}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Floating WorldSign */}
            <Html position={[0, 3.32, 0.25]} center distanceFactor={9} zIndexRange={[10, 0]}>
              <WorldSign
                size="sm"
                tone={targetLoc.campus === 'university' ? 'uni' : 'cc'}
                icon={targetLoc.icon}
                title={targetLoc.shortName}
                subtitle="Interior Hallway · Click or press E"
                hovered={isHovered}
              />
            </Html>
          </group>
        );
      })}

      {/* ============ ROOM-SPECIFIC DECOR & FURNITURE ============ */}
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
          {/* Clinical Exam Bed / Simulation Table */}
          <group position={[-5.6, 0, 2.0]}>
            <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.3, 0.84, 2.4]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.9, 0]} castShadow>
              <boxGeometry args={[1.25, 0.18, 2.35]} />
              <meshStandardMaterial color="#38bdf8" roughness={0.7} />
            </mesh>
            {/* Pillow */}
            <mesh position={[0, 1.04, -0.85]} castShadow>
              <boxGeometry args={[0.8, 0.16, 0.45]} />
              <meshStandardMaterial color="#ffffff" roughness={0.85} />
            </mesh>
          </group>
          <GlbProp model="bookshelf" position={[5.8, 0, -5.5]} />
          <GlbProp model="bookshelf" position={[-5.8, 0, -5.5]} />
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

      {sceneId === 'cc-trades' && (
        <>
          {/* Tool & equipment shelves */}
          <GlbProp model="bookshelf" position={[5.8, 0, -5.5]} />
          <GlbProp model="bookshelf" position={[-5.8, 0, -5.5]} />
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
          {/* Cybersecurity Command Desk with Triple Glowing Monitors */}
          <group position={[4.2, 0, -1.5]}>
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

      {/* ============ EXIT DOOR (SOUTH WALL BEHIND SPAWN) ============ */}
      <group
        position={exitPos}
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
          <WorldSign size="sm" tone="exit" icon="🚪" title="Exit to campus" subtitle="Click or press E" hovered={exitHovered} />
        </Html>
      </group>
    </>
  );
}
