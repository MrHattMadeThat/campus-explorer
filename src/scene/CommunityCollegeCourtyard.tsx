import { useEffect, useMemo, useRef, useState } from 'react';
import { Sky } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LOCATIONS } from '../data/campuses';
import { CASUAL_STUDENTS, CC_BULLETIN_BOARD_ID } from '../data/casualStudents';
import { CC_TOUR_START_POS } from '../data/ccTour';
import { useGameStore } from '../store/gameStore';
import type { SceneId } from '../types/game';
import { WorldSign } from '../ui/WorldSign';
import { CampusLife } from './CampusLife';
import { CcGuidedTourGroup } from './CcGuidedTourGroup';
import { Harbour } from './cc/Harbour';
import { NearHtml } from './cc/NearHtml';
import { Scenery, SCENERY_OBSTACLES } from './cc/Scenery';
import { Terrain } from './cc/Terrain';
import { Sea, ShoreFoam } from './cc/Water';
import { SHORE_OBSTACLES, WALK_BOUNDS } from './cc/world';
import { GlbProp } from './GlbProp';
import {
  PlayerController,
  type InteractableTarget,
  type ObstacleBox,
} from './PlayerController';
import { useRepeatingTexture } from './useTextures';

const CC_WALL_NORMAL_SCALE = new THREE.Vector2(0.55, 0.55);

interface ModernBuildingProps {
  sceneId: SceneId;
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  depth?: number;
  height?: number;
  accentColor: string;
  subtitle: string;
}

function CommunityCollegeBuilding({
  sceneId,
  position,
  rotationY = 0,
  width = 11.5,
  depth = 7.5,
  height = 5.4,
  accentColor,
  subtitle,
}: ModernBuildingProps) {
  const travelTo = useGameStore((s) => s.travelTo);
  const completedTaskIds = useGameStore((s) => s.completedTaskIds);
  const [hovered, setHovered] = useState(false);

  const wallTex = useRepeatingTexture('./textures/cc-wall.jpg', [3.8, 2.4]);
  const wallNormal = useRepeatingTexture('./textures/cc-wall-normal.jpg', [3.8, 2.4], true);
  const loc = LOCATIONS[sceneId];
  const wingIds = loc.hallwayDoors
    ? [loc.hallwayDoors.left, loc.hallwayDoors.end, loc.hallwayDoors.right]
    : loc.connectedRooms ?? [];
  const allTasks = [
    loc,
    ...wingIds.map((id) => LOCATIONS[id]).filter(Boolean),
  ].flatMap((r) => r.tasks);

  const doneCount = allTasks.filter((t) => completedTaskIds.includes(t.id)).length;
  const totalCount = allTasks.length;

  useEffect(() => {
    if (hovered) document.body.style.cursor = 'pointer';
    return () => {
      if (hovered) document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  const frontZ = depth / 2;
  const sideX = width / 2;

  // Dynamic modern glazing dimensions scaled to width, depth & height
  const frontWinX = width * 0.32;
  const frontWinW = Math.min(3.8, Math.max(2.4, width * 0.24));
  const lowerWinH = Math.min(3.0, height * 0.45);
  const lowerWinY = 0.55 + lowerWinH / 2;
  const upperWinH = Math.min(1.55, height * 0.24);
  const upperWinY = height * 0.77;
  const sideWinZ = depth * 0.25;
  const sideWinW = Math.min(3.0, depth * 0.3);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Main modern stucco/concrete massing */}
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial
          map={wallTex}
          normalMap={wallNormal}
          normalScale={CC_WALL_NORMAL_SCALE}
          roughness={0.78}
        />
      </mesh>

      {/* Flat architectural cantilevered roof overhang */}
      <mesh position={[0, height + 0.24, 0.48]} castShadow receiveShadow>
        <boxGeometry args={[width + 1.3, 0.48, depth + 1.6]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.55} />
      </mesh>

      {/* Teal / accent architectural fascia stripe */}
      <mesh position={[0, height - 0.16, frontZ + 0.12]} castShadow>
        <boxGeometry args={[width + 0.45, 0.44, 0.2]} />
        <meshStandardMaterial color={accentColor} roughness={0.4} />
      </mesh>

      {/* Modern glass entrance canopy */}
      <mesh position={[0, 3.35, frontZ + 0.85]} castShadow>
        <boxGeometry args={[4.6, 0.18, 1.8]} />
        <meshStandardMaterial color="#0f172a" metalness={0.35} roughness={0.4} />
      </mesh>
      <mesh position={[-2.1, 1.68, frontZ + 1.5]} castShadow>
        <cylinderGeometry args={[0.09, 0.09, 3.36, 10]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[2.1, 1.68, frontZ + 1.5]} castShadow>
        <cylinderGeometry args={[0.09, 0.09, 3.36, 10]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.3} />
      </mesh>

      {/* Ground-floor flanking modern curtain-wall windows */}
      {[-frontWinX, frontWinX].map((wx) => (
        <group key={`fl-${wx}`} position={[wx, lowerWinY, frontZ + 0.06]}>
          {/* Dark aluminum frame */}
          <mesh>
            <boxGeometry args={[frontWinW, lowerWinH, 0.14]} />
            <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.4} />
          </mesh>
          {/* Coastal reflective daylight glass */}
          <mesh position={[0, 0, 0.05]}>
            <boxGeometry args={[frontWinW - 0.24, lowerWinH - 0.24, 0.08]} />
            <meshStandardMaterial
              color="#bae6fd"
              emissive="#38bdf8"
              emissiveIntensity={0.25}
              roughness={0.15}
              metalness={0.25}
            />
          </mesh>
          {/* Center vertical aluminum mullion */}
          <mesh position={[0, 0, 0.1]}>
            <boxGeometry args={[0.07, lowerWinH - 0.2, 0.04]} />
            <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Upper-story clerestory ribbon windows (3 bays across wider facade) */}
      {[-frontWinX, 0, frontWinX].map((wx) => {
        const bayW = wx === 0 ? Math.min(4.2, width * 0.28) : frontWinW;
        return (
          <group key={`fu-${wx}`} position={[wx, upperWinY, frontZ + 0.06]}>
            <mesh>
              <boxGeometry args={[bayW, upperWinH, 0.14]} />
              <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0.05]}>
              <boxGeometry args={[bayW - 0.22, upperWinH - 0.2, 0.08]} />
              <meshStandardMaterial
                color="#bae6fd"
                emissive="#38bdf8"
                emissiveIntensity={0.22}
                roughness={0.15}
                metalness={0.25}
              />
            </mesh>
          </group>
        );
      })}

      {/* Modern side-wall windows (left & right elevations) */}
      {[-1, 1].map((side) =>
        [-sideWinZ, sideWinZ].map((wz) => (
          <group
            key={`s-${side}-${wz}`}
            position={[side * (sideX + 0.06), lowerWinY, wz]}
            rotation={[0, side * (Math.PI / 2), 0]}
          >
            <mesh>
              <boxGeometry args={[sideWinW, lowerWinH, 0.14]} />
              <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0.05]}>
              <boxGeometry args={[sideWinW - 0.24, lowerWinH - 0.24, 0.08]} />
              <meshStandardMaterial
                color="#bae6fd"
                emissive="#38bdf8"
                emissiveIntensity={0.22}
                roughness={0.15}
                metalness={0.25}
              />
            </mesh>
          </group>
        ))
      )}

      {/* Accessible glowing glass double-door (clickable!) */}
      <group
        position={[0, 0, frontZ + 0.08]}
        onClick={(e) => {
          e.stopPropagation();
          travelTo(sceneId);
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
        {/* Aluminum doorframe */}
        <mesh position={[0, 1.45, 0]}>
          <boxGeometry args={[2.7, 2.9, 0.18]} />
          <meshStandardMaterial color="#0f172a" metalness={0.4} roughness={0.4} />
        </mesh>
        {/* Glowing glass double doors */}
        <mesh position={[0, 1.4, 0.07]}>
          <boxGeometry args={[2.38, 2.7, 0.1]} />
          <meshStandardMaterial
            color={hovered ? '#e0f2fe' : '#cffafe'}
            emissive={hovered ? '#38bdf8' : accentColor}
            emissiveIntensity={hovered ? 0.85 : 0.4}
            roughness={0.2}
          />
        </mesh>
        {/* Center seam & handles */}
        <mesh position={[0, 1.4, 0.14]}>
          <boxGeometry args={[0.08, 2.7, 0.08]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        {/* Welcome ground glow ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 1.35]}>
          <ringGeometry args={[0.78, 1.08, 28]} />
          <meshBasicMaterial
            color={hovered ? '#fde047' : accentColor}
            transparent
            opacity={hovered ? 0.9 : 0.55}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Floating crisp modern sign */}
      <NearHtml position={[0, height - 0.55, frontZ + 0.9]} maxDistance={55}>
        <WorldSign
          icon={loc.icon}
          title={loc.buildingName}
          subtitle={subtitle}
          tone="cc"
          progress={totalCount > 0 ? { done: doneCount, total: totalCount } : undefined}
          hovered={hovered}
        />
      </NearHtml>
    </group>
  );
}

/** Oaks framing the expanded coastal courtyard: [x, z, scale]. */
const PERIMETER_OAKS: [number, number, number][] = [
  [-17.5, -18.5, 1.15],
  [17.5, -18.5, 1.1],
  [-19, 13.5, 1.15],
  [19, 13.5, 1.1],
  [-6.2, 16.5, 0.95],
  [6.2, 16.5, 0.95],
];

/** Centerpiece Coastal Compass Fountain in the heart of Harborview Courtyard. */
function CoastalCompassFountain() {
  const sprayRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (sprayRef.current) {
      const t = state.clock.getElapsedTime();
      sprayRef.current.scale.y = 0.9 + Math.sin(t * 4.5) * 0.14;
      sprayRef.current.rotation.y = t * 0.6;
    }
  });

  return (
    <group position={[0, 0, -2.5]}>
      {/* Circular sandstone & brass compass apron */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
        <circleGeometry args={[5.4, 36]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.82} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.036, 0]}>
        <ringGeometry args={[4.95, 5.25, 36]} />
        <meshStandardMaterial color="#0891b2" roughness={0.5} />
      </mesh>
      {/* Stone fountain rim */}
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.15, 3.35, 0.72, 28]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.72} />
      </mesh>
      {/* Shimmering coastal turquoise basin water */}
      <mesh position={[0, 0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.8, 28]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#0284c7"
          emissiveIntensity={0.28}
          roughness={0.14}
          metalness={0.25}
        />
      </mesh>
      {/* Center pedestal & tiered bowl */}
      <mesh position={[0, 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.38, 0.55, 1.35, 16]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.65} />
      </mesh>
      <mesh position={[0, 1.65, 0]} castShadow>
        <cylinderGeometry args={[1.15, 0.45, 0.28, 20]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.6} />
      </mesh>
      {/* Brass compass finial & animated water spray */}
      <mesh position={[0, 2.05, 0]} castShadow>
        <octahedronGeometry args={[0.26, 0]} />
        <meshStandardMaterial color="#eab308" metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh ref={sprayRef} position={[0, 2.15, 0]}>
        <coneGeometry args={[0.75, 0.95, 12, 1, true]} />
        <meshStandardMaterial
          color="#e0f2fe"
          transparent
          opacity={0.48}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/** Shadow half-size around the player (m). */
const SHADOW_EXTENT = 38;
const SUN_OFFSET = new THREE.Vector3(-22, 34, 20);

/**
 * The key light. Its shadow camera follows the player (snapped to whole
 * shadow-map texels so shadows don't shimmer), so a modest 2048 map stays
 * crisp across the much larger world.
 */
function SunLight() {
  const lightRef = useRef<THREE.DirectionalLight>(null);
  useFrame(({ camera }) => {
    const light = lightRef.current;
    if (!light) return;
    const texel = (SHADOW_EXTENT * 2) / 2048;
    const cx = Math.round(camera.position.x / texel) * texel;
    const cz = Math.round(camera.position.z / texel) * texel;
    light.position.set(cx + SUN_OFFSET.x, SUN_OFFSET.y, cz + SUN_OFFSET.z);
    light.target.position.set(cx, 0, cz);
    light.target.updateMatrixWorld();
  });
  return (
    <directionalLight
      ref={lightRef}
      position={SUN_OFFSET.toArray()}
      intensity={1.85}
      color="#ffffff"
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-SHADOW_EXTENT}
      shadow-camera-right={SHADOW_EXTENT}
      shadow-camera-top={SHADOW_EXTENT}
      shadow-camera-bottom={-SHADOW_EXTENT}
      shadow-camera-near={1}
      shadow-camera-far={110}
      shadow-bias={-0.0004}
      shadow-normalBias={0.02}
    />
  );
}

export function CommunityCollegeCourtyard() {
  const travelTo = useGameStore((s) => s.travelTo);
  const openCasual = useGameStore((s) => s.openCasual);
  const tourActive = useGameStore((s) => s.tourActive);
  const tourCampus = useGameStore((s) => s.tourCampus);
  const startTour = useGameStore((s) => s.startTour);
  const [shuttleHovered, setShuttleHovered] = useState(false);

  const plazaTex = useRepeatingTexture('./textures/path.jpg', [10, 10]);
  const planterGrassTex = useRepeatingTexture('./textures/grass.jpg', [2, 2]);

  useEffect(() => {
    if (shuttleHovered) document.body.style.cursor = 'pointer';
    return () => {
      if (shuttleHovered) document.body.style.cursor = 'auto';
    };
  }, [shuttleHovered]);

  const targets = useMemo<InteractableTarget[]>(
    () => [
      {
        id: 'door-cc-student-center',
        position: [0, 0, -19.5],
        radius: 3.4,
        label: 'Enter Student Success Hall',
        sublabel: '2+2 Transfer, Financial Aid & Career Center',
        action: () => travelTo('cc-student-center'),
      },
      {
        id: 'door-cc-health-hall',
        position: [-19.5, 0, -3],
        radius: 3.4,
        label: 'Enter Health Sciences Building',
        sublabel: 'Nursing, EMT & Medical Lab',
        action: () => travelTo('cc-health-hall'),
      },
      {
        id: 'door-cc-tech-hall',
        position: [19.5, 0, -3],
        radius: 3.4,
        label: 'Enter Applied Technology Center',
        sublabel: 'Electrical, Cyber & CNC Fab',
        action: () => travelTo('cc-tech-hall'),
      },
      {
        id: 'door-cc-culinary',
        position: [-6.0, 0, 21.5],
        radius: 3.0,
        label: 'Enter Harbour Café & Culinary Arts',
        sublabel: 'Student-Run Kitchen & Hospitality',
        action: () => travelTo('cc-culinary'),
      },
      {
        id: 'door-cc-marine',
        position: [21.8, 0, 24.75],
        radius: 3.2,
        label: 'Enter Harborview Boathouse',
        sublabel: 'Marine Tech & Coastal Science',
        action: () => travelTo('cc-marine'),
      },
      {
        id: 'cc-noticeboard',
        position: [6.5, 0, 14.5],
        radius: 2.6,
        label: 'Read Harborview Noticeboard',
        sublabel: 'Job Fairs, Tutoring & Community Events',
        action: () => openCasual(CC_BULLETIN_BOARD_ID),
      },
      {
        id: 'shuttle-to-uni',
        position: [10.8, 0, 26.5],
        radius: 4.0,
        label: 'Board Campus Shuttle',
        sublabel: 'Travel to Maplewood University',
        action: () => travelTo('uni-quad'),
      },
      ...(!tourActive || tourCampus !== 'community-college'
        ? [
            {
              id: 'tour-guide-alex',
              position: CC_TOUR_START_POS,
              radius: 3.2,
              label: 'Join Harborview Guided Tour',
              sublabel: 'Walk with Alex & the tour group',
              action: () => startTour(false, 'community-college'),
            },
          ]
        : []),
      ...CASUAL_STUDENTS.filter((s) => s.campus === 'community-college' && !s.sceneId).map((s) => ({
        id: `casual-${s.id}`,
        position: s.position,
        radius: 2.6,
        label: `Chat with ${s.name}`,
        sublabel: s.majorOrYear,
        action: () => openCasual(s.id),
      })),
    ],
    [travelTo, openCasual, tourActive, tourCampus, startTour]
  );

  const obstacles = useMemo<ObstacleBox[]>(
    () => [
      // Student Success Hall (north: 16 x 10 centered at [0, -25.5])
      { minX: -8.3, maxX: 8.3, minZ: -30.8, maxZ: -20.2 },
      // Health Sciences (west: 15 x 10 rotated 90°, centered at [-25.5, -3])
      { minX: -30.8, maxX: -20.2, minZ: -10.8, maxZ: 4.8 },
      // Applied Tech (east: 15 x 10 rotated -90°, centered at [25.5, -3])
      { minX: 20.2, maxX: 30.8, minZ: -10.8, maxZ: 4.8 },
      // Centerpiece Coastal Compass Fountain at [0, -2.5]
      { minX: -3.4, maxX: 3.4, minZ: -5.9, maxZ: 0.9 },
      // Raised planter beds flanking the grand quad
      { minX: -12.2, maxX: -8.6, minZ: -13.2, maxZ: -9.6 },
      { minX: 8.6, maxX: 12.2, minZ: -13.2, maxZ: -9.6 },
      // Waterfront Shuttle Bus at [13.0, 26.5]
      { minX: 10.6, maxX: 16.4, minZ: 24.4, maxZ: 28.6 },
      // Waterfront Welcome Archway pillars at [±3.4, 23.0]
      { minX: -4.0, maxX: -2.8, minZ: 22.4, maxZ: 23.6 },
      { minX: 2.8, maxX: 4.0, minZ: 22.4, maxZ: 23.6 },
      // Perimeter oak trunks
      ...PERIMETER_OAKS.map(([x, z]) => ({ minX: x - 0.45, maxX: x + 0.45, minZ: z - 0.45, maxZ: z + 0.45 })),
      // The harbour (sea, seawall, dunes) and the scenery
      ...SHORE_OBSTACLES,
      ...SCENERY_OBSTACLES,
    ],
    []
  );

  return (
    <>
      {/* Crisp coastal-morning sky & light marine fog */}
      <Sky
        sunPosition={[-45, 42, 30]}
        turbidity={3.2}
        rayleigh={0.8}
        mieCoefficient={0.003}
        mieDirectionalG={0.78}
      />
      {/* Fog reaches full strength just inside the camera's far plane (200),
          so the edge of the sea is never visible. */}
      <fog attach="fog" args={['#d9ecf8', 70, 195]} />

      {/* Bright coastal-morning lighting */}
      <hemisphereLight args={['#e0f2fe', '#60876b', 0.95]} />
      <SunLight />
      <directionalLight position={[18, 12, -18]} intensity={0.4} color="#bae6fd" />

      {/* Player controller */}
      <PlayerController bounds={WALK_BOUNDS} obstacles={obstacles} targets={targets} />

      {/* The land, the sea and everything around the campus */}
      <Terrain />
      <Sea />
      <ShoreFoam />
      <Harbour />
      <Scenery />

      {/* Expanded grand paved coastal courtyard plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -2]} receiveShadow>
        <planeGeometry args={[42, 36]} />
        <meshStandardMaterial map={plazaTex} roughness={0.85} />
      </mesh>

      {/* Decorative coastal teal axis strips connecting the Waterfront Archway to all 3 halls */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.026, -2]} receiveShadow>
        <planeGeometry args={[2.8, 36]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.8} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, -3]} receiveShadow>
        <planeGeometry args={[38, 2.4]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.8} />
      </mesh>

      {/* Centerpiece Coastal Compass Fountain */}
      <CoastalCompassFountain />

      {/* Two manicured raised grass planter beds framing the north quad */}
      {[-10.4, 10.4].map((px) => (
        <group key={px} position={[px, 0, -11.4]}>
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.4, 0.44, 3.4]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.45, 0]} receiveShadow>
            <boxGeometry args={[2.9, 0.06, 2.9]} />
            <meshStandardMaterial map={planterGrassTex} roughness={0.9} />
          </mesh>
          <GlbProp model="tree-oak" position={[0, 0.46, 0]} scale={0.82} />
        </group>
      ))}

      {/* Grand Waterfront Welcome Archway framing the breathtaking arrival vista */}
      <group position={[0, 0, 23.0]}>
        {[-3.4, 3.4].map((px) => (
          <group key={px} position={[px, 0, 0]}>
            {/* Stone base plinth */}
            <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.05, 0.9, 1.05]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.78} />
            </mesh>
            {/* Coastal teal architectural pier */}
            <mesh position={[0, 2.65, 0]} castShadow>
              <boxGeometry args={[0.62, 3.8, 0.62]} />
              <meshStandardMaterial color="#0891b2" roughness={0.45} />
            </mesh>
            {/* Warm brass coastal lantern */}
            <mesh position={[0, 4.75, 0]}>
              <sphereGeometry args={[0.24, 12, 12]} />
              <meshStandardMaterial
                color="#fef9c3"
                emissive="#fbbf24"
                emissiveIntensity={0.8}
              />
            </mesh>
          </group>
        ))}
        {/* Spanning coastal white beam & timber pergola */}
        <mesh position={[0, 4.45, 0]} castShadow>
          <boxGeometry args={[8.4, 0.72, 0.82]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
        <mesh position={[0, 4.9, 0]} castShadow>
          <boxGeometry args={[8.8, 0.16, 1.05]} />
          <meshStandardMaterial color="#0e7490" roughness={0.45} />
        </mesh>
        <NearHtml position={[0, 4.55, 0.5]} distanceFactor={16} maxDistance={55}>
          <WorldSign
            icon="🌊"
            title="Harborview Community College"
            subtitle="Coastal Campus • Hands-On Careers • 2+2 Transfer"
            tone="cc"
          />
        </NearHtml>
      </group>

      {/* 3 Grand Multi-Room Community College Halls */}
      <CommunityCollegeBuilding
        sceneId="cc-student-center"
        position={[0, 0, -25.5]}
        rotationY={0}
        width={16}
        depth={10}
        height={7.2}
        accentColor="#0891b2"
        subtitle="2+2 Transfer, Aid & Career Center"
      />
      <CommunityCollegeBuilding
        sceneId="cc-health-hall"
        position={[-25.5, 0, -3]}
        rotationY={Math.PI / 2}
        width={15}
        depth={10}
        height={6.8}
        accentColor="#e11d48"
        subtitle="Nursing, EMT & Medical Lab"
      />
      <CommunityCollegeBuilding
        sceneId="cc-tech-hall"
        position={[25.5, 0, -3]}
        rotationY={-Math.PI / 2}
        width={15}
        depth={10}
        height={6.8}
        accentColor="#ea580c"
        subtitle="Electrical, Cyber & CNC Fab"
      />

      {/* Waterfront Campus Shuttle Bus (parked by the promenade east of the archway) */}
      <group
        position={[13.2, 0, 26.5]}
        rotation={[0, -Math.PI / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          travelTo('uni-quad');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setShuttleHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setShuttleHovered(false);
        }}
      >
        <GlbProp model="shuttle-bus" position={[0, 0, 0]} scale={1.1} />

        {/* Glowing boarding pad */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 2.3]}>
          <ringGeometry args={[0.9, 1.25, 32]} />
          <meshBasicMaterial
            color={shuttleHovered ? '#fde047' : '#f59e0b'}
            transparent
            opacity={shuttleHovered ? 0.9 : 0.6}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Shuttle signpost */}
        <mesh position={[2.6, 1.4, 2.0]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 2.8, 8]} />
          <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[2.6, 2.6, 2.0]} castShadow>
          <boxGeometry args={[0.12, 0.8, 1.1]} />
          <meshStandardMaterial color="#d97706" roughness={0.4} />
        </mesh>

        <NearHtml position={[0, 3.8, 0]} maxDistance={55}>
          <WorldSign
            icon="🚌"
            title="Campus Shuttle"
            subtitle="Shuttle to Maplewood University"
            tone="shuttle"
            hovered={shuttleHovered}
          />
        </NearHtml>
      </group>

      {/* Modern courtyard benches & lamp posts along the expanded quad */}
      <GlbProp model="bench" position={[-6.8, 0, 5.5]} rotation={[0, 0, 0]} />
      <GlbProp model="bench" position={[6.8, 0, 5.5]} rotation={[0, 0, 0]} />
      <GlbProp model="bench" position={[-11.5, 0, -14.5]} rotation={[0, Math.PI * 0.25, 0]} />
      <GlbProp model="bench" position={[11.5, 0, -14.5]} rotation={[0, -Math.PI * 0.25, 0]} />

      <GlbProp model="lamp-post" position={[-4.8, 0, 17.5]} />
      <GlbProp model="lamp-post" position={[4.8, 0, 17.5]} />
      <GlbProp model="lamp-post" position={[-11.5, 0, 8.5]} />
      <GlbProp model="lamp-post" position={[11.5, 0, 8.5]} />
      <GlbProp model="lamp-post" position={[-11.5, 0, -14.5]} />
      <GlbProp model="lamp-post" position={[11.5, 0, -14.5]} />

      {/* Perimeter coastal oak trees */}
      {PERIMETER_OAKS.map(([x, z, s]) => (
        <GlbProp key={`${x},${z}`} model="tree-oak" position={[x, 0, z]} scale={s} />
      ))}

      {/* Guided tour group led by Alex Rivera */}
      <CcGuidedTourGroup />

      {/* Casual students & campus life */}
      <CampusLife campus="community-college" />
    </>
  );
}
