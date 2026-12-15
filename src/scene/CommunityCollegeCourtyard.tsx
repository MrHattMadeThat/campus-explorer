import { useEffect, useMemo, useRef, useState } from 'react';
import { Sky } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CASUAL_STUDENTS, CC_BULLETIN_BOARD_ID } from '../data/casualStudents';
import { CC_TOUR_START_POS } from '../data/ccTour';
import { useGameStore } from '../store/gameStore';
import { WorldSign } from '../ui/WorldSign';
import { CampusLife } from './CampusLife';
import { CcGuidedTourGroup } from './CcGuidedTourGroup';
import {
  AppliedTechCenter,
  CC_HALL_OBSTACLES,
  CoastalCommons,
  HealthSciencesBuilding,
  StudentSuccessHall,
} from './cc/CcBuildings';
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

/** Coastal oaks framing the lawns and walkways between the spread-out halls: [x, z, scale]. */
const CAMPUS_OAKS: [number, number, number][] = [
  [-15.5, -18.5, 1.15],
  [15.5, -18.5, 1.1],
  [-16.5, 6.5, 1.15],
  [16.5, 6.5, 1.1],
  [-6.8, 15.5, 0.95],
  [6.8, 17.5, 0.95],
  [-17.0, -32.0, 1.2],
  [17.5, -32.0, 1.15],
];

/** Shadow half-size around the player (m). */
const SHADOW_EXTENT = 44;
const SUN_OFFSET = new THREE.Vector3(-24, 36, 22);

/**
 * The key light. Its shadow camera follows the player (snapped to whole
 * shadow-map texels so shadows don't shimmer), keeping crisp shadows across
 * the expanded coastal campus.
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
      shadow-camera-far={120}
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
        position: [0, 0, -25.2],
        radius: 3.6,
        label: 'Enter Student Success Hall',
        sublabel: '2+2 Transfer, Financial Aid & Career Center',
        action: () => travelTo('cc-student-center'),
      },
      {
        id: 'door-cc-health-hall',
        position: [-26.8, 0, -6.0],
        radius: 3.6,
        label: 'Enter Health Sciences Building',
        sublabel: 'Nursing, EMT & Medical Lab',
        action: () => travelTo('cc-health-hall'),
      },
      {
        id: 'door-cc-tech-hall',
        position: [26.5, 0, -6.0],
        radius: 3.6,
        label: 'Enter Applied Technology Center',
        sublabel: 'Electrical, Cyber & CNC Fab',
        action: () => travelTo('cc-tech-hall'),
      },
      {
        id: 'door-cc-culinary',
        position: [-7.8, 0, 21.5],
        radius: 3.2,
        label: 'Enter Harbour Café & Culinary Arts',
        sublabel: 'Student-Run Kitchen & Hospitality',
        action: () => travelTo('cc-culinary'),
      },
      {
        id: 'door-cc-marine',
        position: [22.2, 0, 24.75],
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
      ...CASUAL_STUDENTS.filter(
        (s) => s.campus === 'community-college' && !s.sceneId
      ).map((s) => ({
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
      // Bespoke buildings, ambulance bay, maker yard, study pergola & Coastal Commons island
      ...CC_HALL_OBSTACLES,
      // Waterfront Shuttle Bus at [13.2, 26.5]
      { minX: 10.6, maxX: 16.4, minZ: 24.4, maxZ: 28.6 },
      // Waterfront Welcome Archway pillars at [±3.4, 23.0]
      { minX: -4.0, maxX: -2.8, minZ: 22.4, maxZ: 23.6 },
      { minX: 2.8, maxX: 4.0, minZ: 22.4, maxZ: 23.6 },
      // Campus oak trunks
      ...CAMPUS_OAKS.map(([x, z]) => ({
        minX: x - 0.45,
        maxX: x + 0.45,
        minZ: z - 0.45,
        maxZ: z + 0.45,
      })),
      // Harbour shore, dunes, café, boathouse, parking lot & scenery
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
      <fog attach="fog" args={['#d9ecf8', 75, 205]} />

      {/* Bright coastal-morning lighting */}
      <hemisphereLight args={['#e0f2fe', '#60876b', 0.95]} />
      <SunLight />
      <directionalLight position={[18, 12, -18]} intensity={0.4} color="#bae6fd" />

      {/* Player controller */}
      <PlayerController
        bounds={WALK_BOUNDS}
        obstacles={obstacles}
        targets={targets}
      />

      {/* Land, sea, harbour promenade, pier, lighthouse, paths, café, boathouse & parking */}
      <Terrain />
      <Sea />
      <ShoreFoam />
      <Harbour />
      <Scenery />

      {/* Centerpiece Coastal Commons & Shade-Sail Pavilion (replaces old fountain) */}
      <CoastalCommons />

      {/* 3 Distinct Modern Coastal-Industrial Campus Halls + Working Surroundings */}
      <StudentSuccessHall />
      <HealthSciencesBuilding />
      <AppliedTechCenter />

      {/* Grand Waterfront Welcome Archway framing the arrival vista */}
      <group position={[0, 0, 23.0]}>
        {[-3.4, 3.4].map((px) => (
          <group key={px} position={[px, 0, 0]}>
            <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.05, 0.9, 1.05]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.78} />
            </mesh>
            <mesh position={[0, 2.65, 0]} castShadow>
              <boxGeometry args={[0.62, 3.8, 0.62]} />
              <meshStandardMaterial color="#0891b2" roughness={0.45} />
            </mesh>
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

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 2.3]}>
          <ringGeometry args={[0.9, 1.25, 32]} />
          <meshBasicMaterial
            color={shuttleHovered ? '#fde047' : '#f59e0b'}
            transparent
            opacity={shuttleHovered ? 0.9 : 0.6}
            side={THREE.DoubleSide}
          />
        </mesh>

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

      {/* Walkway lamps & campus benches */}
      <GlbProp model="lamp-post" position={[-4.5, 0, 14.5]} />
      <GlbProp model="lamp-post" position={[4.5, 0, 14.5]} />
      <GlbProp model="lamp-post" position={[-12.5, 0, -9.5]} />
      <GlbProp model="lamp-post" position={[12.5, 0, -9.5]} />
      <GlbProp model="lamp-post" position={[-4.5, 0, -18.5]} />
      <GlbProp model="lamp-post" position={[4.5, 0, -18.5]} />

      <GlbProp model="bench" position={[-5.2, 0, 9.5]} rotation={[0, Math.PI / 2, 0]} />
      <GlbProp model="bench" position={[5.2, 0, 9.5]} rotation={[0, -Math.PI / 2, 0]} />

      {/* Coastal oaks framing the open lawns */}
      {CAMPUS_OAKS.map(([x, z, s]) => (
        <GlbProp key={`${x},${z}`} model="tree-oak" position={[x, 0, z]} scale={s} />
      ))}

      {/* Guided tour group led by Alex Rivera */}
      <CcGuidedTourGroup />

      {/* Casual students & coastal ambient life */}
      <CampusLife campus="community-college" />
    </>
  );
}
