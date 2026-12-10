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

  const wallTex = useRepeatingTexture('./textures/cc-wall.jpg', [3, 2]);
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
      {/* Main modern stucco/concrete massing */}
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial map={wallTex} roughness={0.78} />
      </mesh>

      {/* Flat architectural cantilevered roof overhang */}
      <mesh position={[0, height + 0.22, 0.45]} castShadow receiveShadow>
        <boxGeometry args={[width + 1.2, 0.44, depth + 1.5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.55} />
      </mesh>

      {/* Teal / accent architectural fascia stripe */}
      <mesh position={[0, height - 0.15, frontZ + 0.12]} castShadow>
        <boxGeometry args={[width + 0.4, 0.42, 0.2]} />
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

      {/* Big inviting modern side windows */}
      {[-3.7, 3.7].map((wx) => (
        <group key={wx} position={[wx, 2.55, frontZ + 0.06]}>
          {/* Dark aluminum frame */}
          <mesh>
            <boxGeometry args={[2.5, 2.8, 0.14]} />
            <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.4} />
          </mesh>
          {/* Coastal reflective daylight glass */}
          <mesh position={[0, 0, 0.05]}>
            <boxGeometry args={[2.25, 2.55, 0.08]} />
            <meshStandardMaterial
              color="#bae6fd"
              emissive="#38bdf8"
              emissiveIntensity={0.25}
              roughness={0.15}
              metalness={0.25}
            />
          </mesh>
        </group>
      ))}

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
      <Html
        position={[0, 4.7, frontZ + 0.9]}
        center
        distanceFactor={15}
        zIndexRange={[10, 0]}
      >
        <div
          className={`pointer-events-none select-none flex flex-col items-center gap-1 whitespace-nowrap transition-transform duration-150 ${
            hovered ? 'scale-105' : 'scale-100'
          }`}
        >
          <div className="flex items-center gap-2 rounded-xl bg-slate-900/90 px-3.5 py-1.5 text-white shadow-xl ring-1 ring-cyan-300/35 backdrop-blur-sm">
            <span className="text-base">{loc.icon}</span>
            <div className="flex flex-col leading-tight">
              <span className="text-xs font-bold tracking-tight">
                {loc.buildingName}
              </span>
              <span className="text-[10px] text-cyan-200">{subtitle}</span>
            </div>
            {totalCount > 0 && (
              <span
                className={`ml-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  allDone
                    ? 'bg-emerald-500 text-white'
                    : 'bg-white/15 text-cyan-200'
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

export function CommunityCollegeCourtyard() {
  const travelTo = useGameStore((s) => s.travelTo);
  const [shuttleHovered, setShuttleHovered] = useState(false);

  const grassTex = useRepeatingTexture('./textures/grass.jpg', [20, 20]);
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
        id: 'door-cc-nursing',
        position: [-14, 0, 0],
        radius: 3.2,
        label: 'Enter Health Sciences (Nursing Lab)',
        sublabel: 'Meet Prof. Devon Brooks & Vitals Checkup',
        action: () => travelTo('cc-nursing'),
      },
      {
        id: 'door-cc-trades',
        position: [14, 0, 0],
        radius: 3.2,
        label: 'Enter Applied Technology Center',
        sublabel: 'Meet Instructor Carlos Reyes & Circuit Panel',
        action: () => travelTo('cc-trades'),
      },
      {
        id: 'shuttle-to-uni',
        position: [9.8, 0, 10.5],
        radius: 4.0,
        label: 'Board Campus Shuttle',
        sublabel: 'Travel to Maplewood University',
        action: () => travelTo('uni-quad'),
      },
    ],
    [travelTo]
  );

  const obstacles = useMemo<ObstacleBox[]>(
    () => [
      // Student & Transfer Center (north)
      { minX: -6.2, maxX: 6.2, minZ: -22, maxZ: -13.6 },
      // Health Sciences (west)
      { minX: -23, maxX: -14.6, minZ: -6, maxZ: 6 },
      // Applied Tech (east)
      { minX: 14.6, maxX: 23, minZ: -6, maxZ: 6 },
      // Raised planter beds
      { minX: -6.3, maxX: -2.7, minZ: -5.3, maxZ: -1.7 },
      { minX: 2.7, maxX: 6.3, minZ: -5.3, maxZ: -1.7 },
      // Shuttle bus
      { minX: 9.5, maxX: 14.8, minZ: 8.5, maxZ: 14.2 },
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
      <fog attach="fog" args={['#dceefb', 40, 105]} />

      {/* Bright coastal-morning lighting */}
      <hemisphereLight args={['#e0f2fe', '#60876b', 0.95]} />
      <directionalLight
        position={[-22, 34, 20]}
        intensity={1.85}
        color="#ffffff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-near={5}
        shadow-camera-far={90}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[18, 12, -18]} intensity={0.4} color="#bae6fd" />

      {/* Player controller */}
      <PlayerController
        bounds={{ minX: -20, maxX: 20, minZ: -16, maxZ: 20 }}
        obstacles={obstacles}
        targets={targets}
      />

      {/* Surrounding green lawn */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[110, 110]} />
        <meshStandardMaterial map={grassTex} roughness={0.92} />
      </mesh>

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
        <Html position={[0, 3.85, 0.35]} center distanceFactor={14} zIndexRange={[10, 0]}>
          <div className="pointer-events-none select-none whitespace-nowrap rounded-lg bg-cyan-900/92 px-3 py-1 text-center text-white shadow-lg ring-1 ring-cyan-300/40">
            <div className="text-xs font-extrabold tracking-wide">
              HARBORVIEW COMMUNITY COLLEGE
            </div>
            <div className="text-[9px] text-cyan-200">
              Hands-On Careers • 2+2 University Transfer
            </div>
          </div>
        </Html>
      </group>

      {/* 3 Modern Community College Buildings */}
      <CommunityCollegeBuilding
        sceneId="cc-student-center"
        position={[0, 0, -17.5]}
        rotationY={0}
        width={12}
        depth={7.5}
        height={5.6}
        accentColor="#0891b2"
        subtitle="Advising & 2+2 Transfer Center"
      />
      <CommunityCollegeBuilding
        sceneId="cc-nursing"
        position={[-18.5, 0, 0]}
        rotationY={Math.PI / 2}
        width={11.5}
        depth={7.5}
        height={5.2}
        accentColor="#e11d48"
        subtitle="Clinical Nursing Simulation Lab"
      />
      <CommunityCollegeBuilding
        sceneId="cc-trades"
        position={[18.5, 0, 0]}
        rotationY={-Math.PI / 2}
        width={11.5}
        depth={7.5}
        height={5.2}
        accentColor="#ea580c"
        subtitle="Trades & Applied Tech Workshop"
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

        <Html
          position={[-0.3, 3.6, 0]}
          center
          distanceFactor={15}
          zIndexRange={[10, 0]}
        >
          <div
            className={`pointer-events-none select-none whitespace-nowrap rounded-xl bg-amber-900/92 px-3.5 py-1.5 text-white shadow-xl ring-1 ring-amber-300/50 backdrop-blur-sm transition-transform ${
              shuttleHovered ? 'scale-105' : 'scale-100'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-base">🚌</span>
              <div className="flex flex-col leading-tight">
                <span className="text-xs font-bold">Campus Shuttle</span>
                <span className="text-[10px] text-amber-200">
                  Shuttle to Maplewood University
                </span>
              </div>
            </div>
          </div>
        </Html>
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
      <GlbProp model="tree-oak" position={[-13, 0, -13]} scale={1.1} />
      <GlbProp model="tree-oak" position={[13, 0, -13]} scale={1.05} />
      <GlbProp model="tree-oak" position={[-17, 0, 12]} scale={1.15} />
      <GlbProp model="tree-oak" position={[17, 0, 14]} scale={1.1} />
      <GlbProp model="tree-oak" position={[-2, 0, 19]} scale={1.05} />
    </>
  );
}
