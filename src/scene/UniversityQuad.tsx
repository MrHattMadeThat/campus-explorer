import { useEffect, useMemo, useState } from 'react';
import { Sky } from '@react-three/drei';
import * as THREE from 'three';

const BRICK_NORMAL_SCALE = new THREE.Vector2(0.85, 0.85);
import { LOCATIONS } from '../data/campuses';
import { BULLETIN_BOARD_ID, CASUAL_STUDENTS } from '../data/casualStudents';
import { TOUR_START_POS } from '../data/tour';
import { useGameStore } from '../store/gameStore';
import type { SceneId } from '../types/game';
import { WorldSign } from '../ui/WorldSign';
import { CampusLife } from './CampusLife';
import { NearHtml } from './cc/NearHtml';
import { GlbProp } from './GlbProp';
import { GuidedTourGroup } from './GuidedTourGroup';
import {
  PlayerController,
  type InteractableTarget,
  type ObstacleBox,
} from './PlayerController';
import { useRepeatingTexture } from './useTextures';
import {
  FollowSun,
  TRUNK_OBSTACLES,
  UNI_BOUNDS,
  UNI_EXTRA_OBSTACLES,
  UniGrounds,
} from './uni/UniGrounds';
import { LIBRARY, STUDENT_CENTER, WALL } from './uni/layout';

interface BrickBuildingProps {
  sceneId: SceneId;
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  depth?: number;
  height?: number;
  accentColor: string;
  subtitle: string;
  hasPatio?: boolean;
}

/** Framed multi-pane window with stone sill, lintel, and dark mullions. */
function DetailedWindow({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Outer limestone surround */}
      <mesh>
        <boxGeometry args={[1.56, 1.76, 0.16]} />
        <meshStandardMaterial color="#ece5d5" roughness={0.78} />
      </mesh>
      {/* Projecting stone sill & lintel */}
      <mesh position={[0, -0.92, 0.06]} castShadow>
        <boxGeometry args={[1.76, 0.12, 0.24]} />
        <meshStandardMaterial color="#dfd6c3" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.92, 0.05]} castShadow>
        <boxGeometry args={[1.72, 0.16, 0.2]} />
        <meshStandardMaterial color="#e5dcc8" roughness={0.8} />
      </mesh>
      {/* Warm reflective interior glass */}
      <mesh position={[0, 0, 0.06]}>
        <boxGeometry args={[1.28, 1.48, 0.08]} />
        <meshStandardMaterial
          color="#fef9c3"
          emissive="#fbbf24"
          emissiveIntensity={0.32}
          roughness={0.14}
          metalness={0.22}
        />
      </mesh>
      {/* Dark window mullions (cross-bars) */}
      <mesh position={[0, 0, 0.11]}>
        <boxGeometry args={[0.06, 1.48, 0.04]} />
        <meshStandardMaterial color="#334155" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.18, 0.11]}>
        <boxGeometry args={[1.28, 0.06, 0.04]} />
        <meshStandardMaterial color="#334155" roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.35, 0.11]}>
        <boxGeometry args={[1.28, 0.05, 0.04]} />
        <meshStandardMaterial color="#334155" roughness={0.6} />
      </mesh>
    </group>
  );
}

function UniversityBuilding({
  sceneId,
  position,
  rotationY = 0,
  width = 11,
  depth = 8,
  height = 6.2,
  accentColor,
  subtitle,
  hasPatio = false,
}: BrickBuildingProps) {
  const travelTo = useGameStore((s) => s.travelTo);
  const completedTaskIds = useGameStore((s) => s.completedTaskIds);
  const [hovered, setHovered] = useState(false);

  const brickTex = useRepeatingTexture('./textures/brick.jpg', [4.2, 2.4]);
  const brickNormal = useRepeatingTexture('./textures/brick-normal.jpg', [4.2, 2.4], true);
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

  // Dynamic architectural proportions scaled to width, depth & height
  const corniceH = Math.max(0.38, height * 0.058);
  const corniceOverhang = Math.max(0.76, width * 0.06);
  const roofH = Math.max(2.6, height * 0.42);
  const roofBaseY = 0.5 + height + corniceH;

  // Corner quoin heights from plinth to cornice
  const quoinYs = useMemo(() => {
    const ys: number[] = [];
    for (let y = 1.2; y <= height + 0.1; y += 1.2) {
      ys.push(y);
    }
    return ys;
  }, [height]);

  // 3-column window spacing computed from width, depth & height
  const winY1 = 0.5 + height * 0.28;
  const winY2 = 0.5 + height * 0.74;
  const winRows = [winY1, winY2];
  const frontOuterX = Math.max(3.6, width * 0.34);
  const frontColsUpper = [-frontOuterX, 0, frontOuterX];
  const frontColsLower = [-frontOuterX, frontOuterX];
  const sideColZ = Math.max(2.0, depth * 0.31);
  const sideCols = [-sideColZ, 0, sideColZ];
  const dormerXs = width >= 13 ? [-width * 0.28, 0, width * 0.28] : [-width * 0.24, width * 0.24];
  const chimneyH = Math.max(1.8, roofH * 0.65);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Stone foundation plinth */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.55, 0.5, depth + 0.55]} />
        <meshStandardMaterial color="#d8d0be" roughness={0.86} />
      </mesh>

      {/* Main brick body */}
      <mesh position={[0, 0.5 + height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial
          map={brickTex}
          normalMap={brickNormal}
          normalScale={BRICK_NORMAL_SCALE}
          roughness={0.84}
        />
      </mesh>

      {/* Limestone corner quoins (breaks up flat brick corners) */}
      {[-sideX, sideX].map((qx) =>
        [-frontZ, frontZ].map((qz) =>
          quoinYs.map((qy) => (
            <mesh key={`${qx}-${qz}-${qy}`} position={[qx, qy, qz]} castShadow>
              <boxGeometry args={[0.38, 0.46, 0.38]} />
              <meshStandardMaterial color="#e5dcc8" roughness={0.8} />
            </mesh>
          ))
        )
      )}

      {/* Mid-wall stone belt course */}
      <mesh position={[0, 0.5 + height * 0.52, 0]}>
        <boxGeometry args={[width + 0.24, 0.18, depth + 0.24]} />
        <meshStandardMaterial color="#e6decb" roughness={0.78} />
      </mesh>

      {/* Cream stone cornice band + overhanging eaves */}
      <mesh position={[0, 0.5 + height + corniceH / 2, 0]} castShadow>
        <boxGeometry args={[width + corniceOverhang, corniceH, depth + corniceOverhang]} />
        <meshStandardMaterial color="#ece5d5" roughness={0.74} />
      </mesh>

      {/* Pitched slate hip roof proportionally fitted to building footprint */}
      <group position={[0, roofBaseY + roofH / 2 - 0.08, 0]} scale={[1, 1, depth / width]}>
        <mesh rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[width * 0.74, roofH, 4]} />
          <meshStandardMaterial color="#334155" roughness={0.68} />
        </mesh>
      </group>

      {/* Roof dormers (front) & brick chimneys */}
      {dormerXs.map((dx) => (
        <group key={dx} position={[dx, roofBaseY + roofH * 0.36, frontZ * 0.52]}>
          <mesh castShadow>
            <boxGeometry args={[1.25, 1.05, 1.2]} />
            <meshStandardMaterial color="#ece5d5" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.05, 0.61]}>
            <boxGeometry args={[0.78, 0.72, 0.06]} />
            <meshStandardMaterial color="#fef9c3" emissive="#fbbf24" emissiveIntensity={0.28} />
          </mesh>
          <mesh position={[0, 0.74, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.0, 0.62, 4]} />
            <meshStandardMaterial color="#334155" roughness={0.7} />
          </mesh>
        </group>
      ))}
      <mesh position={[width * 0.28, roofBaseY + roofH * 0.68, -depth * 0.18]} castShadow>
        <boxGeometry args={[0.9, chimneyH, 0.9]} />
        <meshStandardMaterial color="#8f4534" roughness={0.88} />
      </mesh>
      <mesh
        position={[width * 0.28, roofBaseY + roofH * 0.68 + chimneyH / 2 + 0.07, -depth * 0.18]}
        castShadow
      >
        <boxGeometry args={[1.08, 0.16, 1.08]} />
        <meshStandardMaterial color="#dfd6c3" roughness={0.8} />
      </mesh>

      {/* Wide stone portico landing + 2 tiered steps (ZERO column overhang!) */}
      <mesh position={[0, 0.24, frontZ + 0.95]} castShadow receiveShadow>
        <boxGeometry args={[4.9, 0.48, 1.9]} />
        <meshStandardMaterial color="#d6cfc0" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.12, frontZ + 2.1]} receiveShadow>
        <boxGeometry args={[4.9, 0.24, 0.48]} />
        <meshStandardMaterial color="#ccc4b4" roughness={0.86} />
      </mesh>

      {/* Classical entrance portico entablature & properly seated columns */}
      <mesh position={[0, 3.75, frontZ + 0.9]} castShadow>
        <boxGeometry args={[4.9, 0.36, 1.95]} />
        <meshStandardMaterial color="#ece5d5" roughness={0.72} />
      </mesh>
      {[-1.95, 1.95].map((cx) => (
        <group key={cx} position={[cx, 0.48, frontZ + 1.4]}>
          {/* Square stone plinth */}
          <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.56, 0.24, 0.56]} />
            <meshStandardMaterial color="#e5dcc8" roughness={0.78} />
          </mesh>
          {/* Tapered shaft */}
          <mesh position={[0, 1.62, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.22, 2.8, 14]} />
            <meshStandardMaterial color="#f5f0e6" roughness={0.62} />
          </mesh>
          {/* Molded capital */}
          <mesh position={[0, 3.05, 0]} castShadow>
            <boxGeometry args={[0.54, 0.16, 0.54]} />
            <meshStandardMaterial color="#ece5d5" roughness={0.74} />
          </mesh>
        </group>
      ))}

      {/* Glowing arched entrance door (clickable!) */}
      <group
        position={[0, 0.48, frontZ + 0.06]}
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
        <mesh position={[0, 1.45, 0]}>
          <boxGeometry args={[2.4, 2.9, 0.22]} />
          <meshStandardMaterial color="#e7dfd0" roughness={0.75} />
        </mesh>
        <mesh position={[0, 1.38, 0.08]}>
          <boxGeometry args={[1.98, 2.68, 0.12]} />
          <meshStandardMaterial
            color={hovered ? '#fde68a' : '#fef3c7'}
            emissive={hovered ? '#f59e0b' : accentColor}
            emissiveIntensity={hovered ? 0.85 : 0.4}
            roughness={0.32}
          />
        </mesh>
        <mesh position={[0, 1.38, 0.16]}>
          <boxGeometry args={[0.1, 2.68, 0.08]} />
          <meshStandardMaterial color="#451a03" roughness={0.6} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 1.35]}>
          <ringGeometry args={[0.75, 1.05, 28]} />
          <meshBasicMaterial
            color={hovered ? '#fde047' : accentColor}
            transparent
            opacity={hovered ? 0.9 : 0.55}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Colored fascia sign board above portico */}
      <mesh position={[0, 4.32, frontZ + 0.14]} castShadow>
        <boxGeometry args={[5.4, 0.72, 0.18]} />
        <meshStandardMaterial color={accentColor} roughness={0.48} />
      </mesh>

      {/* Windows on ALL FOUR SIDES (3-column front/back/side layout scaled to facade) */}
      {frontColsLower.map((wx) => (
        <DetailedWindow key={`fl-${wx}`} position={[wx, winY1, frontZ + 0.05]} />
      ))}
      {frontColsUpper.map((wx) => (
        <DetailedWindow key={`fu-${wx}`} position={[wx, winY2, frontZ + 0.05]} />
      ))}
      {frontColsUpper.map((wx) =>
        winRows.map((wy) => (
          <DetailedWindow
            key={`b-${wx}-${wy}`}
            position={[wx, wy, -frontZ - 0.05]}
            rotationY={Math.PI}
          />
        ))
      )}
      {[-1, 1].map((side) =>
        sideCols.map((wz) =>
          winRows.map((wy) => (
            <DetailedWindow
              key={`s-${side}-${wz}-${wy}`}
              position={[side * (sideX + 0.05), wy, wz]}
              rotationY={side * (Math.PI / 2)}
            />
          ))
        )
      )}

      {/* Optional welcoming outdoor café umbrellas (Student Center patio) */}
      {hasPatio && (
        <group position={[0, 0, frontZ + 4.4]}>
          {[-4.2, 4.2].map((tx) => (
            <group key={tx} position={[tx, 0, 0]}>
              <mesh position={[0, 0.42, 0]} castShadow>
                <cylinderGeometry args={[0.06, 0.08, 0.84, 8]} />
                <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.84, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.72, 0.72, 0.07, 16]} />
                <meshStandardMaterial color="#f5efe3" roughness={0.55} />
              </mesh>
              <mesh position={[0, 1.55, 0]} castShadow>
                <cylinderGeometry args={[0.035, 0.035, 1.6, 8]} />
                <meshStandardMaterial color="#78350f" roughness={0.7} />
              </mesh>
              <mesh position={[0, 2.38, 0]} castShadow>
                <coneGeometry args={[1.38, 0.55, 8]} />
                <meshStandardMaterial color={accentColor} roughness={0.72} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Distance-culled crisp building sign */}
      <NearHtml position={[0, height + 0.1, frontZ + 1.0]} maxDistance={46} distanceFactor={16}>
        <WorldSign
          icon={loc.icon}
          title={loc.buildingName}
          subtitle={subtitle}
          tone="uni"
          progress={totalCount > 0 ? { done: doneCount, total: totalCount } : undefined}
          hovered={hovered}
        />
      </NearHtml>
    </group>
  );
}

export function UniversityQuad() {
  const travelTo = useGameStore((s) => s.travelTo);
  const openCasual = useGameStore((s) => s.openCasual);
  const tourActive = useGameStore((s) => s.tourActive);
  const startTour = useGameStore((s) => s.startTour);
  const [shuttleHovered, setShuttleHovered] = useState(false);

  const pathTexMain = useRepeatingTexture('./textures/path.jpg', [2, 14]);
  const pathTexCross = useRepeatingTexture('./textures/path.jpg', [14, 2]);
  const pathTexPlaza = useRepeatingTexture('./textures/path.jpg', [4, 4]);

  useEffect(() => {
    if (shuttleHovered) document.body.style.cursor = 'pointer';
    return () => {
      if (shuttleHovered) document.body.style.cursor = 'auto';
    };
  }, [shuttleHovered]);

  const targets = useMemo<InteractableTarget[]>(
    () => [
      {
        id: 'door-uni-student-center',
        position: [STUDENT_CENTER.x, 0, STUDENT_CENTER.z + STUDENT_CENTER.d / 2 + 1.8],
        radius: 3.4,
        label: 'Enter Maplewood Student Center',
        sublabel: 'Orientation, Scholarships & Clubs',
        action: () => travelTo('uni-student-center'),
      },
      {
        id: 'door-uni-library',
        position: [LIBRARY.x, 0, LIBRARY.z + LIBRARY.d / 2 + 1.4],
        radius: 3.4,
        label: 'Enter Maplewood Rotunda Library',
        sublabel: 'Reading Hall & Campus Glossary Archive',
        action: () => travelTo('uni-library'),
      },
      {
        id: 'door-uni-humanities-hall',
        position: [-16, 0, -2],
        radius: 3.2,
        label: 'Enter Humanities Hall',
        sublabel: 'Philosophy, History & Literature',
        action: () => travelTo('uni-humanities-hall'),
      },
      {
        id: 'door-uni-science-hall',
        position: [16, 0, -2],
        radius: 3.2,
        label: 'Enter Science Hall',
        sublabel: 'Biology, Chemistry & Physics',
        action: () => travelTo('uni-science-hall'),
      },
      {
        id: 'door-uni-engineering-hall',
        position: [14, 0, 12],
        radius: 3.2,
        label: 'Enter Engineering Hall',
        sublabel: 'Structural, CS & Aerospace',
        action: () => travelTo('uni-engineering-hall'),
      },
      {
        id: 'door-uni-rec-center',
        position: [35.5, 0, 30.5],
        radius: 3.4,
        label: 'Enter Recreation & Athletics Center',
        sublabel: 'Sports, Fitness & Intramurals',
        action: () => travelTo('uni-rec-center'),
      },
      {
        id: 'shuttle-to-cc',
        position: [-9.5, 0, WALL.maxZ + 3.6],
        radius: 4.6,
        label: 'Board Campus Shuttle',
        sublabel: 'Travel to Harborview Community College',
        action: () => travelTo('cc-courtyard'),
      },
      {
        id: 'uni-noticeboard',
        position: [-4.8, 0, 44.5],
        radius: 2.6,
        label: 'Read Campus Noticeboard',
        sublabel: 'Clubs, Events & Student Flyers',
        action: () => openCasual(BULLETIN_BOARD_ID),
      },
      ...(!tourActive
        ? [
            {
              id: 'tour-guide-sam',
              position: TOUR_START_POS,
              radius: 3.2,
              label: 'Join Guided Campus Tour',
              sublabel: 'Walk with Sam & the tour group',
              action: () => startTour(false),
            },
          ]
        : []),
      ...CASUAL_STUDENTS.filter((s) => s.campus === 'university' && !s.sceneId).map((s) => ({
        id: `casual-${s.id}`,
        position: s.position,
        radius: 2.6,
        label: `Chat with ${s.name}`,
        sublabel: s.majorOrYear,
        action: () => openCasual(s.id),
      })),
    ],
    [travelTo, openCasual, tourActive, startTour]
  );

  const obstacles = useMemo<ObstacleBox[]>(
    () => [
      // Central clock tower base
      { minX: -2.2, maxX: 2.2, minZ: -2.2, maxZ: 2.2 },
      // Student Center building (14.5 x 9.5 centered at [STUDENT_CENTER.x, STUDENT_CENTER.z - 0.8])
      {
        minX: STUDENT_CENTER.x - 14.5 / 2 - 0.3,
        maxX: STUDENT_CENTER.x + 14.5 / 2 + 0.3,
        minZ: STUDENT_CENTER.z - 0.8 - 9.5 / 2 - 0.3,
        maxZ: STUDENT_CENTER.z - 0.8 + 9.5 / 2 + 0.4,
      },
      // Humanities Hall (west: 14 x 10 rotated 90°, centered at [-22.8, -2])
      { minX: -28.1, maxX: -17.4, minZ: -9.3, maxZ: 5.3 },
      // Science Hall (east: 14 x 10 rotated -90°, centered at [22.8, -2])
      { minX: 17.4, maxX: 28.1, minZ: -9.3, maxZ: 5.3 },
      // Engineering Hall (southeast: 13.2 x 9.5 rotated -90°, centered at [21.0, 12.2])
      { minX: 15.85, maxX: 26.05, minZ: 5.3, maxZ: 19.1 },
      // Recreation & Athletics Center (13.0 x 9.5 rotated -90°, centered at [42.0, 30.5])
      { minX: 36.85, maxX: 47.05, minZ: 23.7, maxZ: 37.3 },
      // Everything on the wider grounds (library, pond, stream, hedges, south wall...)
      ...UNI_EXTRA_OBSTACLES,
      ...TRUNK_OBSTACLES,
    ],
    []
  );

  return (
    <>
      {/* Golden-afternoon sky, subtle IBL reflections & warm atmospheric fog */}
      <Sky
        sunPosition={[60, 26, -40]}
        turbidity={5.5}
        rayleigh={1.15}
        mieCoefficient={0.004}
        mieDirectionalG={0.82}
      />
      <fog attach="fog" args={['#f3e3c6', 65, 225]} />

      {/* Warm golden-afternoon lighting */}
      <hemisphereLight args={['#fff5e0', '#486b42', 0.78]} />
      <FollowSun />
      <directionalLight position={[-20, 14, -22]} intensity={0.35} color="#dbeafe" />

      {/* Player first-person controller */}
      <PlayerController
        bounds={UNI_BOUNDS}
        obstacles={obstacles}
        targets={targets}
      />

      {/* Grounds: terrain, front road, walks, pond, track, library/greenhouse/dorm, gardens, trees, wall & open gate */}
      <UniGrounds />

      {/* Central sandstone plaza around clock tower */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <circleGeometry args={[6.6, 32]} />
        <meshStandardMaterial map={pathTexPlaza} roughness={0.88} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[6.4, 6.75, 32]} />
        <meshStandardMaterial color="#d6cfc0" roughness={0.8} />
      </mesh>

      {/* North-South sandstone walkway (Quad -> Grand Library steps) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0.5]} receiveShadow>
        <planeGeometry args={[4.4, 34]} />
        <meshStandardMaterial map={pathTexMain} roughness={0.88} />
      </mesh>

      {/* East-West sandstone walkway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, -2]} receiveShadow>
        <planeGeometry args={[34, 4.0]} />
        <meshStandardMaterial map={pathTexCross} roughness={0.88} />
      </mesh>

      {/* Walkway spur to Engineering Hall (SE) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[7.5, 0.015, 12]} receiveShadow>
        <planeGeometry args={[15, 3.4]} />
        <meshStandardMaterial map={pathTexCross} roughness={0.88} />
      </mesh>

      {/* Welcoming stone forecourt plaza in front of Student Center */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[STUDENT_CENTER.x, 0.022, STUDENT_CENTER.z + 6.5]} receiveShadow>
        <planeGeometry args={[12.5, 5.2]} />
        <meshStandardMaterial map={pathTexPlaza} roughness={0.88} />
      </mesh>

      {/* Iconic Central Clock Tower */}
      <GlbProp model="clock-tower" position={[0, 0, 0]} scale={1.15} />

      {/* 5 Enterable Brick University Buildings */}
      <UniversityBuilding
        sceneId="uni-student-center"
        position={[STUDENT_CENTER.x, 0, STUDENT_CENTER.z - 0.8]}
        rotationY={0}
        width={14.5}
        depth={9.5}
        height={7.4}
        accentColor="#d97706"
        subtitle="Orientation, Scholarships & Clubs"
        hasPatio
      />
      <UniversityBuilding
        sceneId="uni-humanities-hall"
        position={[-22.8, 0, -2]}
        rotationY={Math.PI / 2}
        width={14}
        depth={10}
        height={7.2}
        accentColor="#7c3aed"
        subtitle="Philosophy, History & Literature"
      />
      <UniversityBuilding
        sceneId="uni-science-hall"
        position={[22.8, 0, -2]}
        rotationY={-Math.PI / 2}
        width={14}
        depth={10}
        height={7.2}
        accentColor="#059669"
        subtitle="Biology, Chemistry & Physics"
      />
      <UniversityBuilding
        sceneId="uni-engineering-hall"
        position={[21.0, 0, 12.2]}
        rotationY={-Math.PI / 2}
        width={13.2}
        depth={9.5}
        height={7.0}
        accentColor="#2563eb"
        subtitle="Structural, CS & Aerospace"
      />
      <UniversityBuilding
        sceneId="uni-rec-center"
        position={[42.0, 0, 30.5]}
        rotationY={-Math.PI / 2}
        width={13.0}
        depth={9.5}
        height={7.2}
        accentColor="#dc2626"
        subtitle="Sports, Fitness & Intramurals"
      />

      {/* Guided Tour Group (Sam + 3 prospective students) & Ambient Campus Life */}
      <GuidedTourGroup />
      <CampusLife campus="university" />

      {/* Campus Shuttle Stop — parked in the Front Road pull-out bay outside the Main Gate */}
      <group
        position={[-9.5, 0.02, WALL.maxZ + 6.2]}
        rotation={[0, Math.PI / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          travelTo('cc-courtyard');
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

        {/* Glowing boarding pad on the sidewalk right beside the shuttle */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.14, -2.5]}>
          <ringGeometry args={[0.9, 1.25, 32]} />
          <meshBasicMaterial
            color={shuttleHovered ? '#fde047' : '#38bdf8'}
            transparent
            opacity={shuttleHovered ? 0.92 : 0.65}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Shuttle stop pole & blue transit sign */}
        <mesh position={[3.2, 1.45, -2.2]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 2.8, 8]} />
          <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[3.2, 2.65, -2.2]} castShadow>
          <boxGeometry args={[0.12, 0.8, 1.1]} />
          <meshStandardMaterial color="#0284c7" roughness={0.4} />
        </mesh>

        <NearHtml position={[0, 3.8, 0]} maxDistance={46} distanceFactor={15}>
          <WorldSign
            icon="🚌"
            title="Campus Shuttle"
            subtitle="Shuttle to Harborview Community College"
            tone="shuttle"
            hovered={shuttleHovered}
          />
        </NearHtml>
      </group>
    </>
  );
}
