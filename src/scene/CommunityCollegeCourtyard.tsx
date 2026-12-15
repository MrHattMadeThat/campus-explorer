import { useEffect, useMemo, useRef, useState } from 'react';
import { Sky } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LOCATIONS } from '../data/campuses';
import { CASUAL_STUDENTS } from '../data/casualStudents';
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

/** Oaks around the courtyard: [x, z, scale]. */
const PERIMETER_OAKS: [number, number, number][] = [
  [-13, -13, 1.1],
  [13, -13, 1.05],
  [-17, 12, 1.15],
  [17, 14, 1.1],
  [-14, 17.5, 1.05],
];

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
        position: [0, 0, -13],
        radius: 3.2,
        label: 'Enter Student & Transfer Center',
        sublabel: 'Meet Samira Morales & 2+2 Transfer Guide',
        action: () => travelTo('cc-student-center'),
      },
      {
        id: 'door-cc-health-hall',
        position: [-14, 0, 0],
        radius: 3.2,
        label: 'Enter Health Sciences Building',
        sublabel: 'Nursing, EMT & Medical Lab',
        action: () => travelTo('cc-health-hall'),
      },
      {
        id: 'door-cc-tech-hall',
        position: [14, 0, 0],
        radius: 3.2,
        label: 'Enter Applied Technology Center',
        sublabel: 'Electrical, Cyber & CNC Fab',
        action: () => travelTo('cc-tech-hall'),
      },
      {
        id: 'shuttle-to-uni',
        position: [9.8, 0, 10.5],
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
      // Student & Transfer Center (north: 15 x 9.5 centered at [0, -18.5])
      { minX: -7.8, maxX: 7.8, minZ: -23.6, maxZ: -13.5 },
      // Health Sciences (west: 14.5 x 9.5 rotated 90°, centered at [-19.5, 0])
      { minX: -24.6, maxX: -14.5, minZ: -7.6, maxZ: 7.6 },
      // Applied Tech (east: 14.5 x 9.5 rotated -90°, centered at [19.5, 0])
      { minX: 14.5, maxX: 24.6, minZ: -7.6, maxZ: 7.6 },
      // Raised planter beds
      { minX: -6.3, maxX: -2.7, minZ: -5.3, maxZ: -1.7 },
      { minX: 2.7, maxX: 6.3, minZ: -5.3, maxZ: -1.7 },
      // Shuttle bus
      { minX: 9.5, maxX: 14.8, minZ: 8.5, maxZ: 14.2 },
      // Perimeter oak trunks
      ...PERIMETER_OAKS.map(([x, z]) => ({ minX: x - 0.45, maxX: x + 0.45, minZ: z - 0.45, maxZ: z + 0.45 })),
      // Archway pillars
      { minX: -11.7, maxX: -10.85, minZ: 11.2, maxZ: 12.05 },
      { minX: -8.15, maxX: -7.3, minZ: 8.95, maxZ: 9.8 },
      // The harbour (sea, seawall, dunes) and the new scenery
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

      {/* Modern accessible paved central courtyard plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.5]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial map={plazaTex} roughness={0.85} />
      </mesh>

      {/* Decorative teal accent strip running through plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.026, -1]} receiveShadow>
        <planeGeometry args={[2.2, 24]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.8} />
      </mesh>

      {/* Two manicured raised grass planter beds with modern concrete curbs */}
      {[-4.5, 4.5].map((px) => (
        <group key={px} position={[px, 0, -3.5]}>
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.4, 0.44, 3.4]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.45, 0]} receiveShadow>
            <boxGeometry args={[2.9, 0.06, 2.9]} />
            <meshStandardMaterial map={planterGrassTex} roughness={0.9} />
          </mesh>
          <GlbProp model="tree-oak" position={[0, 0.46, 0]} scale={0.78} />
        </group>
      ))}

      {/* Welcoming Modern Campus Archway behind/near entrance */}
      <group position={[-9.5, 0, 10.5]} rotation={[0, Math.PI * 0.18, 0]}>
        <mesh position={[-2.1, 1.9, 0]} castShadow>
          <boxGeometry args={[0.45, 3.8, 0.45]} />
          <meshStandardMaterial color="#0891b2" roughness={0.45} />
        </mesh>
        <mesh position={[2.1, 1.9, 0]} castShadow>
          <boxGeometry args={[0.45, 3.8, 0.45]} />
          <meshStandardMaterial color="#0891b2" roughness={0.45} />
        </mesh>
        <mesh position={[0, 3.8, 0]} castShadow>
          <boxGeometry args={[5.2, 0.65, 0.55]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
        <NearHtml position={[0, 3.85, 0.35]} distanceFactor={14} maxDistance={40}>
          <WorldSign
            icon="🌊"
            title="Harborview Community College"
            subtitle="Hands-On Careers • 2+2 University Transfer"
            tone="cc"
          />
        </NearHtml>
      </group>

      {/* 3 Modern Community College Buildings */}
      <CommunityCollegeBuilding
        sceneId="cc-student-center"
        position={[0, 0, -18.5]}
        rotationY={0}
        width={15}
        depth={9.5}
        height={6.6}
        accentColor="#0891b2"
        subtitle="Advising & 2+2 Transfer Center"
      />
      <CommunityCollegeBuilding
        sceneId="cc-health-hall"
        position={[-19.5, 0, 0]}
        rotationY={Math.PI / 2}
        width={14.5}
        depth={9.5}
        height={6.4}
        accentColor="#e11d48"
        subtitle="Nursing, EMT & Medical Lab"
      />
      <CommunityCollegeBuilding
        sceneId="cc-tech-hall"
        position={[19.5, 0, 0]}
        rotationY={-Math.PI / 2}
        width={14.5}
        depth={9.5}
        height={6.4}
        accentColor="#ea580c"
        subtitle="Electrical, Cyber & CNC Fab"
      />

      {/* Campus Shuttle Bus (Southeast) */}
      <group
        position={[11.8, 0, 11.2]}
        rotation={[0, -Math.PI * 0.28, 0]}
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
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.2, 0.03, 0]}>
          <ringGeometry args={[0.9, 1.25, 32]} />
          <meshBasicMaterial
            color={shuttleHovered ? '#fde047' : '#f59e0b'}
            transparent
            opacity={shuttleHovered ? 0.9 : 0.6}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Shuttle signpost */}
        <mesh position={[-2.4, 1.4, -1.6]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 2.8, 8]} />
          <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[-2.4, 2.6, -1.6]} castShadow>
          <boxGeometry args={[0.12, 0.8, 1.1]} />
          <meshStandardMaterial color="#d97706" roughness={0.4} />
        </mesh>

        <NearHtml position={[-0.3, 3.6, 0]} maxDistance={50}>
          <WorldSign
            icon="🚌"
            title="Campus Shuttle"
            subtitle="Shuttle to Maplewood University"
            tone="shuttle"
            hovered={shuttleHovered}
          />
        </NearHtml>
      </group>

      {/* Modern courtyard benches & lamp posts */}
      <GlbProp model="bench" position={[-4.5, 0, 2.2]} rotation={[0, 0, 0]} />
      <GlbProp model="bench" position={[4.5, 0, 2.2]} rotation={[0, 0, 0]} />
      <GlbProp model="bench" position={[-8.8, 0, -7.8]} rotation={[0, Math.PI * 0.25, 0]} />
      <GlbProp model="bench" position={[8.8, 0, -7.8]} rotation={[0, -Math.PI * 0.25, 0]} />

      <GlbProp model="lamp-post" position={[-7.5, 0, 7.5]} />
      <GlbProp model="lamp-post" position={[7.5, 0, 7.5]} />
      <GlbProp model="lamp-post" position={[-7.5, 0, -9.5]} />
      <GlbProp model="lamp-post" position={[7.5, 0, -9.5]} />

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
