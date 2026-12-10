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
  'uni-biology': {
    floorTex: './textures/lab-tile.jpg',
    wallColor: '#eff8f4',
    wainscotColor: '#cbd5e1',
    ceilingColor: '#f8fafc',
    lightTint: '#f0fdf4',
  },
  'uni-engineering': {
    floorTex: './textures/lab-tile.jpg',
    wallColor: '#eef2f9',
    wainscotColor: '#94a3b8',
    ceilingColor: '#f8fafc',
    lightTint: '#eff6ff',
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
  'cc-trades': {
    floorTex: './textures/lab-tile.jpg',
    wallColor: '#e7e5e4',
    wainscotColor: '#57534e',
    ceilingColor: '#f5f5f4',
    lightTint: '#fffbeb',
  },
};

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

const ROOM_W = 12;
const ROOM_H = 4.2;
const Z_NORTH = -5.0;
const Z_SOUTH = 7.4;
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
  const poster = loc.posterId ? POSTERS[loc.posterId] : undefined;
  const minigameId = loc.minigameId;

  const floorTexture = useRepeatingTexture(theme.floorTex, [5, 5]);

  const posterTask = loc.tasks.find((t) => t.type === 'poster');
  const posterDone = posterTask ? completedTaskIds.includes(posterTask.id) : false;

  const activityTask = loc.tasks.find((t) => t.type === 'activity');
  const activityDone = activityTask ? completedTaskIds.includes(activityTask.id) : false;

  const outdoorScene: SceneId =
    loc.campus === 'university' ? 'uni-quad' : 'cc-courtyard';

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

  const npcPos: [number, number, number] = [-2.2, 0, -1.2];
  const posterPos: [number, number, number] = [0, 2.05, Z_NORTH + 0.1];
  const activityPos: [number, number, number] = [2.4, 0, -0.6];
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
    poster,
    minigameId,
    sceneId,
    loc.campus,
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
        ? [{ minX: 1.5, maxX: 3.3, minZ: -1.4, maxZ: 0.2 }]
        : []),
    ];
    return list;
  }, [minigameId]);

  return (
    <>
      {/* Warm indoor lighting */}
      <color attach="background" args={['#dbeafe']} />
      <hemisphereLight args={[theme.lightTint, '#94a3b8', 0.95]} />
      <directionalLight
        position={[4, 6, 4]}
        intensity={0.95}
        color={theme.lightTint}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0005}
      />
      <pointLight position={[0, 3.6, -1.5]} intensity={1.1} distance={14} color="#fff7ed" />
      <pointLight position={[0, 3.6, 3.8]} intensity={0.8} distance={12} color="#fff7ed" />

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

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM_H, Z_CENTER]}>
        <planeGeometry args={[ROOM_W, ROOM_D]} />
        <meshStandardMaterial color={theme.ceilingColor} roughness={0.9} />
      </mesh>

      {/* Recessed ceiling light panels */}
      {[-2.8, 2.8].map((lx) =>
        [-1.8, 3.2].map((lz) => (
          <mesh key={`light-${lx}-${lz}`} position={[lx, ROOM_H - 0.04, lz]}>
            <boxGeometry args={[1.6, 0.08, 0.9]} />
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

      {/* Bright daylight windows on West & East walls */}
      {[-1, 1].map((side) =>
        [-1.6, 2.8].map((wz) => (
          <group
            key={`win-${side}-${wz}`}
            position={[side * (ROOM_W / 2 - 0.11), 2.35, wz]}
            rotation={[0, side === -1 ? Math.PI / 2 : -Math.PI / 2, 0]}
          >
            {/* Window trim */}
            <mesh>
              <boxGeometry args={[2.3, 1.75, 0.08]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.6} />
            </mesh>
            {/* Sunlit sky glass */}
            <mesh position={[0, 0, 0.03]}>
              <boxGeometry args={[2.05, 1.5, 0.05]} />
              <meshStandardMaterial
                color="#bae6fd"
                emissive="#e0f2fe"
                emissiveIntensity={0.65}
                roughness={0.2}
              />
            </mesh>
            {/* Mullion */}
            <mesh position={[0, 0, 0.06]}>
              <boxGeometry args={[0.07, 1.5, 0.04]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
          </group>
        ))
      )}

      {/* Room Accent Header Strip on North Wall */}
      <mesh position={[0, ROOM_H - 0.25, Z_NORTH + 0.1]}>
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
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.02, 0.85]}>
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

      {/* ============ ROOM-SPECIFIC DECOR & FURNITURE ============ */}
      {sceneId === 'uni-student-center' && (
        <>
          {/* Welcome Desk */}
          <mesh position={[-2.2, 0.5, -2.8]} castShadow receiveShadow>
            <boxGeometry args={[2.6, 1.0, 0.9]} />
            <meshStandardMaterial color="#b45309" roughness={0.65} />
          </mesh>
          <mesh position={[-2.2, 1.02, -2.8]} castShadow>
            <boxGeometry args={[2.75, 0.08, 1.02]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.45} />
          </mesh>
          <GlbProp model="bookshelf" position={[-4.8, 0, -4.2]} rotation={[0, 0, 0]} />
          <GlbProp model="bookshelf" position={[4.5, 0, -4.2]} rotation={[0, 0, 0]} />
          <GlbProp model="bench" position={[3.6, 0, 2.2]} rotation={[0, -Math.PI / 2, 0]} />
          <GlbProp model="bench" position={[-3.6, 0, 2.2]} rotation={[0, Math.PI / 2, 0]} />
          {/* Campus Banner */}
          <mesh position={[ROOM_W / 2 - 0.14, 2.4, 0.6]} rotation={[0, -Math.PI / 2, 0]}>
            <boxGeometry args={[2.8, 1.2, 0.06]} />
            <meshStandardMaterial color="#d97706" roughness={0.6} />
          </mesh>
        </>
      )}

      {sceneId === 'uni-library' && (
        <>
          {/* Grand rows of bookshelves lining the reading hall */}
          <GlbProp model="bookshelf" position={[-4.8, 0, -4.4]} />
          <GlbProp model="bookshelf" position={[-2.2, 0, -4.4]} />
          <GlbProp model="bookshelf" position={[2.2, 0, -4.4]} />
          <GlbProp model="bookshelf" position={[4.8, 0, -4.4]} />
          <GlbProp model="bookshelf" position={[-5.1, 0, 0.2]} rotation={[0, Math.PI / 2, 0]} />
          <GlbProp model="bookshelf" position={[5.1, 0, 0.2]} rotation={[0, -Math.PI / 2, 0]} />

          {/* Two classic wooden reading tables with emerald banker lamps */}
          {[-2.4, 2.4].map((tx) => (
            <group key={tx} position={[tx, 0, 0.4]}>
              <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
                <boxGeometry args={[2.3, 0.09, 1.25]} />
                <meshStandardMaterial color="#6b3f22" roughness={0.62} />
              </mesh>
              {[
                [-0.98, -0.48],
                [0.98, -0.48],
                [-0.98, 0.48],
                [0.98, 0.48],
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
          <mesh position={[0, 4.42, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.1, 2.45, 32]} />
            <meshStandardMaterial color="#d9cdb4" roughness={0.7} />
          </mesh>
          <mesh position={[0, 4.44, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[2.1, 32]} />
            <meshStandardMaterial
              color="#fff9db"
              emissive="#fde68a"
              emissiveIntensity={0.65}
            />
          </mesh>

          {/* Center Archive & Glossary Podium (clickable) */}
          <group
            position={[0, 0, -2.5]}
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
          <GlbProp model="bookshelf" position={[-4.5, 0, -4.3]} />
          <GlbProp model="bookshelf" position={[4.5, 0, -4.3]} />
          <GlbProp model="bench" position={[-4.2, 0, 3.0]} rotation={[0, Math.PI / 2, 0]} />
          {/* Classic green seminar chalkboard on East wall */}
          <group position={[ROOM_W / 2 - 0.14, 2.1, 0.6]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh>
              <boxGeometry args={[3.2, 1.5, 0.08]} />
              <meshStandardMaterial color="#78350f" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0, 0.04]}>
              <boxGeometry args={[2.95, 1.28, 0.03]} />
              <meshStandardMaterial color="#14532d" roughness={0.9} />
            </mesh>
          </group>
        </>
      )}

      {sceneId === 'uni-biology' && (
        <>
          <GlbProp model="lab-table" position={[-4.2, 0, 2.2]} rotation={[0, Math.PI / 2, 0]} />
          <GlbProp model="bookshelf" position={[4.6, 0, -4.2]} />
          <GlbProp model="bookshelf" position={[-4.6, 0, -4.2]} />
        </>
      )}

      {sceneId === 'uni-engineering' && (
        <>
          <GlbProp model="lab-table" position={[-4.2, 0, 2.2]} rotation={[0, Math.PI / 2, 0]} />
          <GlbProp model="bookshelf" position={[4.6, 0, -4.2]} />
          <GlbProp model="bookshelf" position={[-4.6, 0, -4.2]} />
        </>
      )}

      {sceneId === 'cc-student-center' && (
        <>
          {/* Modern Advising Desk */}
          <mesh position={[-2.2, 0.48, -2.8]} castShadow receiveShadow>
            <boxGeometry args={[2.6, 0.96, 0.9]} />
            <meshStandardMaterial color="#0891b2" roughness={0.5} />
          </mesh>
          <mesh position={[-2.2, 0.99, -2.8]} castShadow>
            <boxGeometry args={[2.75, 0.08, 1.02]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.35} />
          </mesh>
          <GlbProp model="bookshelf" position={[-4.6, 0, -4.2]} />
          <GlbProp model="bookshelf" position={[4.6, 0, -4.2]} />
          <GlbProp model="bench" position={[3.6, 0, 2.2]} rotation={[0, -Math.PI / 2, 0]} />
          {/* 2+2 Transfer Path Banner */}
          <group position={[ROOM_W / 2 - 0.14, 2.35, 0.6]} rotation={[0, -Math.PI / 2, 0]}>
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
          <group position={[-4.2, 0, 2.0]}>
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
          <GlbProp model="bookshelf" position={[4.6, 0, -4.2]} />
          <GlbProp model="bookshelf" position={[-4.6, 0, -4.2]} />
        </>
      )}

      {sceneId === 'cc-trades' && (
        <>
          {/* Tool & equipment shelves */}
          <GlbProp model="bookshelf" position={[4.6, 0, -4.2]} />
          <GlbProp model="bookshelf" position={[-4.6, 0, -4.2]} />
          <GlbProp model="lab-table" position={[-4.2, 0, 2.2]} rotation={[0, Math.PI / 2, 0]} />
          {/* Safety yellow floor hazard border around workshop zone */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.4, 0.015, -0.6]}>
            <ringGeometry args={[1.65, 1.82, 4]} />
            <meshStandardMaterial color="#facc15" roughness={0.6} />
          </mesh>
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
