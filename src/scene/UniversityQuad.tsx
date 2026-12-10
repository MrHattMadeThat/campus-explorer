import { useEffect, useMemo, useState } from 'react';
import { Html, Sky } from '@react-three/drei';
import * as THREE from 'three';
import { LOCATIONS } from '../data/campuses';
import { useGameStore } from '../store/gameStore';
import type { SceneId } from '../types/game';
import { GlbProp } from './GlbProp';
import {
  PlayerController,
  type InteractableTarget,
  type ObstacleBox,
} from './PlayerController';
import { useRepeatingTexture } from './useTextures';

interface BrickBuildingProps {
  sceneId: SceneId;
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  depth?: number;
  height?: number;
  accentColor: string;
  subtitle: string;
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
}: BrickBuildingProps) {
  const travelTo = useGameStore((s) => s.travelTo);
  const completedTaskIds = useGameStore((s) => s.completedTaskIds);
  const [hovered, setHovered] = useState(false);

  const brickTex = useRepeatingTexture('./textures/brick.jpg', [3.5, 2]);
  const loc = LOCATIONS[sceneId];

  const doneCount = loc.tasks.filter((t) => completedTaskIds.includes(t.id)).length;
  const totalCount = loc.tasks.length;
  const allDone = totalCount > 0 && doneCount === totalCount;

  useEffect(() => {
    if (hovered) document.body.style.cursor = 'pointer';
    return () => {
      if (hovered) document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  const frontZ = depth / 2;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Stone foundation plinth */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.5, 0.5, depth + 0.5]} />
        <meshStandardMaterial color="#dfd8c8" roughness={0.85} />
      </mesh>

      {/* Main brick body */}
      <mesh position={[0, 0.5 + height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial map={brickTex} roughness={0.82} />
      </mesh>

      {/* Cream stone cornice band */}
      <mesh position={[0, 0.5 + height + 0.18, 0]} castShadow>
        <boxGeometry args={[width + 0.6, 0.36, depth + 0.6]} />
        <meshStandardMaterial color="#ece5d5" roughness={0.75} />
      </mesh>

      {/* Pitched slate hip/gable roof */}
      <mesh
        position={[0, 0.5 + height + 1.45, 0]}
        rotation={[0, Math.PI / 4, 0]}
        castShadow
      >
        <coneGeometry args={[Math.max(width, depth) * 0.72, 2.3, 4]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>

      {/* Classical entrance portico & columns */}
      <mesh position={[0, 3.6, frontZ + 0.75]} castShadow>
        <boxGeometry args={[4.4, 0.35, 1.7]} />
        <meshStandardMaterial color="#ece5d5" roughness={0.7} />
      </mesh>
      <mesh position={[-1.85, 1.9, frontZ + 1.2]} castShadow>
        <cylinderGeometry args={[0.18, 0.21, 3.2, 12]} />
        <meshStandardMaterial color="#f5f0e6" roughness={0.6} />
      </mesh>
      <mesh position={[1.85, 1.9, frontZ + 1.2]} castShadow>
        <cylinderGeometry args={[0.18, 0.21, 3.2, 12]} />
        <meshStandardMaterial color="#f5f0e6" roughness={0.6} />
      </mesh>

      {/* Entrance stone steps */}
      <mesh position={[0, 0.14, frontZ + 0.9]} receiveShadow>
        <boxGeometry args={[3.8, 0.28, 1.6]} />
        <meshStandardMaterial color="#d6cfc0" roughness={0.85} />
      </mesh>

      {/* Glowing arched entrance door (clickable!) */}
      <group
        position={[0, 0.28, frontZ + 0.06]}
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
        {/* Outer stone arch frame */}
        <mesh position={[0, 1.45, 0]}>
          <boxGeometry args={[2.35, 2.9, 0.2]} />
          <meshStandardMaterial color="#e7dfd0" roughness={0.75} />
        </mesh>
        {/* Inner glowing wood/glass doorway */}
        <mesh position={[0, 1.38, 0.08]}>
          <boxGeometry args={[1.95, 2.68, 0.12]} />
          <meshStandardMaterial
            color={hovered ? '#fde68a' : '#fef3c7'}
            emissive={hovered ? '#f59e0b' : accentColor}
            emissiveIntensity={hovered ? 0.85 : 0.4}
            roughness={0.35}
          />
        </mesh>
        {/* Door center mullion */}
        <mesh position={[0, 1.38, 0.16]}>
          <boxGeometry args={[0.1, 2.68, 0.08]} />
          <meshStandardMaterial color="#451a03" roughness={0.6} />
        </mesh>
        {/* Door welcome glow mat */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 1.55]}>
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
      <mesh position={[0, 4.18, frontZ + 0.14]} castShadow>
        <boxGeometry args={[5.2, 0.72, 0.18]} />
        <meshStandardMaterial color={accentColor} roughness={0.5} />
      </mesh>

      {/* Warm lit front windows (2 rows on left & right of entrance) */}
      {[-3.6, 3.6].map((wx) =>
        [2.2, 4.6].map((wy) => (
          <group key={`${wx}-${wy}`} position={[wx, wy, frontZ + 0.05]}>
            {/* Stone sill & frame */}
            <mesh>
              <boxGeometry args={[1.6, 1.75, 0.16]} />
              <meshStandardMaterial color="#ece5d5" roughness={0.75} />
            </mesh>
            {/* Warm interior glass */}
            <mesh position={[0, 0, 0.06]}>
              <boxGeometry args={[1.32, 1.48, 0.08]} />
              <meshStandardMaterial
                color="#fef9c3"
                emissive="#fbbf24"
                emissiveIntensity={0.35}
                roughness={0.2}
                metalness={0.15}
              />
            </mesh>
          </group>
        ))
      )}

      {/* Floating crisp building sign */}
      <Html
        position={[0, 5.2, frontZ + 1.0]}
        center
        distanceFactor={16}
        zIndexRange={[10, 0]}
      >
        <div
          className={`pointer-events-none select-none flex flex-col items-center gap-1 whitespace-nowrap transition-transform duration-150 ${
            hovered ? 'scale-105' : 'scale-100'
          }`}
        >
          <div className="flex items-center gap-2 rounded-xl bg-slate-900/90 px-3.5 py-1.5 text-white shadow-xl ring-1 ring-white/25 backdrop-blur-sm">
            <span className="text-base">{loc.icon}</span>
            <div className="flex flex-col leading-tight">
              <span className="text-xs font-bold tracking-tight">
                {loc.buildingName}
              </span>
              <span className="text-[10px] text-amber-200/90">{subtitle}</span>
            </div>
            {totalCount > 0 && (
              <span
                className={`ml-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  allDone
                    ? 'bg-emerald-500 text-white'
                    : 'bg-white/15 text-amber-200'
                }`}
              >
                {doneCount}/{totalCount} {allDone ? '✓' : ''}
              </span>
            )}
          </div>
        </div>
      </Html>
    </group>
  );
}

export function UniversityQuad() {
  const travelTo = useGameStore((s) => s.travelTo);
  const [shuttleHovered, setShuttleHovered] = useState(false);

  const grassTex = useRepeatingTexture('./textures/grass.jpg', [22, 22]);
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
        position: [0, 0, -14],
        radius: 3.2,
        label: 'Enter Maplewood Student Center',
        sublabel: 'Meet Maya Chen & Campus Overview',
        action: () => travelTo('uni-student-center'),
      },
      {
        id: 'door-uni-philosophy',
        position: [-16, 0, -2],
        radius: 3.2,
        label: 'Enter Humanities Hall (Philosophy)',
        sublabel: 'Meet Dr. Elena Vance & Logic Challenge',
        action: () => travelTo('uni-philosophy'),
      },
      {
        id: 'door-uni-biology',
        position: [16, 0, -2],
        radius: 3.2,
        label: 'Enter Science Hall (Biology Lab)',
        sublabel: 'Meet Dr. Marcus Okafor & Microscope Lab',
        action: () => travelTo('uni-biology'),
      },
      {
        id: 'door-uni-engineering',
        position: [14, 0, 12],
        radius: 3.2,
        label: 'Enter Engineering Hall',
        sublabel: 'Meet Dr. Priya Nair & Bridge Simulator',
        action: () => travelTo('uni-engineering'),
      },
      {
        id: 'shuttle-to-cc',
        position: [-12.5, 0, 12.5],
        radius: 4.0,
        label: 'Board Campus Shuttle',
        sublabel: 'Travel to Harborview Community College',
        action: () => travelTo('cc-courtyard'),
      },
    ],
    [travelTo]
  );

  const obstacles = useMemo<ObstacleBox[]>(
    () => [
      // Central clock tower base
      { minX: -2.2, maxX: 2.2, minZ: -2.2, maxZ: 2.2 },
      // Student Center building
      { minX: -6.2, maxX: 6.2, minZ: -24, maxZ: -15.2 },
      // Humanities Hall (west)
      { minX: -26, maxX: -17.2, minZ: -8, maxZ: 4 },
      // Science Hall (east)
      { minX: 17.2, maxX: 26, minZ: -8, maxZ: 4 },
      // Engineering Hall (southeast)
      { minX: 15.2, maxX: 24, minZ: 6.2, maxZ: 17.8 },
      // Shuttle bus
      { minX: -16.8, maxX: -11.5, minZ: 10.5, maxZ: 15.8 },
    ],
    []
  );

  return (
    <>
      {/* Golden-afternoon sky & warm atmospheric fog */}
      <Sky
        sunPosition={[60, 26, -40]}
        turbidity={5.5}
        rayleigh={1.15}
        mieCoefficient={0.004}
        mieDirectionalG={0.82}
      />
      <fog attach="fog" args={['#f5ead6', 40, 105]} />

      {/* Warm golden-afternoon lighting */}
      <hemisphereLight args={['#fff5e0', '#486b42', 0.85]} />
      <directionalLight
        position={[26, 32, 18]}
        intensity={1.95}
        color="#fff1d0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={34}
        shadow-camera-bottom={-34}
        shadow-camera-near={5}
        shadow-camera-far={95}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-20, 14, -22]} intensity={0.35} color="#dbeafe" />

      {/* Player first-person controller */}
      <PlayerController
        bounds={{ minX: -24, maxX: 24, minZ: -18, maxZ: 22 }}
        obstacles={obstacles}
        targets={targets}
      />

      {/* Expansive lush grass ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial map={grassTex} roughness={0.95} />
      </mesh>

      {/* Central sandstone plaza around clock tower */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <circleGeometry args={[6.6, 32]} />
        <meshStandardMaterial map={pathTexPlaza} roughness={0.88} />
      </mesh>
      {/* Decorative stone curb ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[6.4, 6.75, 32]} />
        <meshStandardMaterial color="#d6cfc0" roughness={0.8} />
      </mesh>

      {/* North-South sandstone walkway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 1.5]} receiveShadow>
        <planeGeometry args={[4.2, 34]} />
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

      {/* Walkway spur to Campus Shuttle Stop (SW) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-6.8, 0.015, 12.5]} receiveShadow>
        <planeGeometry args={[13.5, 3.4]} />
        <meshStandardMaterial map={pathTexCross} roughness={0.88} />
      </mesh>

      {/* Iconic Central Clock Tower */}
      <GlbProp model="clock-tower" position={[0, 0, 0]} scale={1.15} />

      {/* 4 Brick University Buildings */}
      <UniversityBuilding
        sceneId="uni-student-center"
        position={[0, 0, -19.5]}
        rotationY={0}
        width={12}
        depth={8}
        height={6.4}
        accentColor="#d97706"
        subtitle="Orientation & Student Life"
      />
      <UniversityBuilding
        sceneId="uni-philosophy"
        position={[-21.5, 0, -2]}
        rotationY={Math.PI / 2}
        width={11}
        depth={8}
        height={6.0}
        accentColor="#7c3aed"
        subtitle="Philosophy Seminar Room"
      />
      <UniversityBuilding
        sceneId="uni-biology"
        position={[21.5, 0, -2]}
        rotationY={-Math.PI / 2}
        width={11}
        depth={8}
        height={6.0}
        accentColor="#059669"
        subtitle="Cellular Biology Research Lab"
      />
      <UniversityBuilding
        sceneId="uni-engineering"
        position={[19.5, 0, 12]}
        rotationY={-Math.PI / 2}
        width={10.5}
        depth={7.5}
        height={5.8}
        accentColor="#2563eb"
        subtitle="Structural Engineering Lab"
      />

      {/* Campus Shuttle Stop (Southwest) */}
      <group
        position={[-14.2, 0, 13.2]}
        rotation={[0, Math.PI * 0.25, 0]}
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

        {/* Glowing boarding pad */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.2, 0.03, 0]}>
          <ringGeometry args={[0.9, 1.25, 32]} />
          <meshBasicMaterial
            color={shuttleHovered ? '#fde047' : '#38bdf8'}
            transparent
            opacity={shuttleHovered ? 0.9 : 0.6}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Shuttle stop pole & sign */}
        <mesh position={[2.4, 1.4, -1.6]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 2.8, 8]} />
          <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[2.4, 2.6, -1.6]} castShadow>
          <boxGeometry args={[0.12, 0.8, 1.1]} />
          <meshStandardMaterial color="#0284c7" roughness={0.4} />
        </mesh>

        <Html
          position={[0.4, 3.6, 0]}
          center
          distanceFactor={15}
          zIndexRange={[10, 0]}
        >
          <div
            className={`pointer-events-none select-none whitespace-nowrap rounded-xl bg-sky-900/92 px-3.5 py-1.5 text-white shadow-xl ring-1 ring-sky-300/50 backdrop-blur-sm transition-transform ${
              shuttleHovered ? 'scale-105' : 'scale-100'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-base">🚌</span>
              <div className="flex flex-col leading-tight">
                <span className="text-xs font-bold">Campus Shuttle</span>
                <span className="text-[10px] text-sky-200">
                  Shuttle to Harborview Community College
                </span>
              </div>
            </div>
          </div>
        </Html>
      </group>

      {/* Benches around central plaza and walkways */}
      <GlbProp model="bench" position={[-4.5, 0, 4.5]} rotation={[0, Math.PI * 0.75, 0]} />
      <GlbProp model="bench" position={[4.5, 0, 4.5]} rotation={[0, -Math.PI * 0.75, 0]} />
      <GlbProp model="bench" position={[-4.5, 0, -5.8]} rotation={[0, Math.PI * 0.25, 0]} />
      <GlbProp model="bench" position={[4.5, 0, -5.8]} rotation={[0, -Math.PI * 0.25, 0]} />

      {/* Lamp posts lining the quad walkways */}
      <GlbProp model="lamp-post" position={[-2.8, 0, 9.5]} />
      <GlbProp model="lamp-post" position={[2.8, 0, 9.5]} />
      <GlbProp model="lamp-post" position={[-2.8, 0, -9.5]} />
      <GlbProp model="lamp-post" position={[2.8, 0, -9.5]} />
      <GlbProp model="lamp-post" position={[-10.5, 0, -4.5]} />
      <GlbProp model="lamp-post" position={[10.5, 0, -4.5]} />

      {/* Oak & Pine trees framing the quad */}
      <GlbProp model="tree-oak" position={[-10, 0, -12]} scale={1.15} />
      <GlbProp model="tree-oak" position={[10, 0, -12]} scale={1.1} />
      <GlbProp model="tree-oak" position={[-10.5, 0, 5.5]} scale={1.05} />
      <GlbProp model="tree-oak" position={[10.5, 0, 5.5]} scale={1.0} />
      <GlbProp model="tree-pine" position={[-16, 0, -14]} scale={1.2} />
      <GlbProp model="tree-pine" position={[16, 0, -14]} scale={1.15} />
      <GlbProp model="tree-pine" position={[-22, 0, 10]} scale={1.2} />
      <GlbProp model="tree-pine" position={[-8, 0, 20]} scale={1.15} />
      <GlbProp model="tree-oak" position={[9, 0, 20]} scale={1.15} />
      <GlbProp model="tree-pine" position={[22, 0, -12]} scale={1.25} />
      <GlbProp model="tree-pine" position={[-22, 0, -12]} scale={1.2} />
    </>
  );
}
