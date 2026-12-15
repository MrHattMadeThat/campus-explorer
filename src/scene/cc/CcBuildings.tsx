import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LOCATIONS } from '../../data/campuses';
import { useGameStore } from '../../store/gameStore';
import type { SceneId } from '../../types/game';
import { WorldSign } from '../../ui/WorldSign';
import { GlbProp } from '../GlbProp';
import type { ObstacleBox } from '../PlayerController';
import { useRepeatingTexture } from '../useTextures';
import { NearHtml } from './NearHtml';

const CC_WALL_NORMAL_SCALE = new THREE.Vector2(0.45, 0.45);
const WOOD_NORMAL_SCALE = new THREE.Vector2(0.4, 0.4);

// Shared architectural palette
const CONCRETE_LIGHT = '#f1f5f9';
const CONCRETE_WARM = '#e7e5e4';
const CONCRETE_BASE = '#cbd5e1';
const SLATE_DARK = '#1e293b';
const SLATE_STEEL = '#334155';
const STEEL_MID = '#475569';
const STEEL_SILVER = '#94a3b8';
const CEDAR_WARM = '#b45309';
const CEDAR_LIGHT = '#c97a3a';
const TEAL = '#0891b2';
const AMBER = '#f59e0b';
const CORAL = '#e11d48';
const TERRACOTTA = '#ea580c';
const GLASS_DAY = '#bae6fd';
const GLASS_EMISSIVE = '#38bdf8';

/**
 * Collision footprints for all 3 Harborview halls, their working outdoor
 * zones, and the central Coastal Commons island + shade-sail masts.
 */
export const CC_HALL_OBSTACLES: ObstacleBox[] = [
  // Student Success Hall ([0, -32.0], w=18, d=11, rotY=0)
  { minX: -9.25, maxX: 9.25, minZ: -37.75, maxZ: -26.25 },
  // Student Success Outdoor Timber Study Pergola (world [-11.5, -28.5])
  { minX: -14.2, maxX: -8.8, minZ: -30.9, maxZ: -26.1 },
  // Student Success Campus Bike Rack (world [11.0, -27.8])
  { minX: 9.2, maxX: 12.8, minZ: -29.0, maxZ: -26.6 },

  // Health Sciences Building ([-33.5, -6.0], w=16, d=10.5, rotY=+PI/2)
  { minX: -39.0, maxX: -28.0, minZ: -14.25, maxZ: 2.25 },
  // Health Sciences Clinical Drop-Off Canopy & Parked Training Ambulance (south side)
  { minX: -35.6, maxX: -29.4, minZ: 2.2, maxZ: 7.2 },

  // Applied Technology Center ([33.5, -6.0], w=17, d=11, rotY=-PI/2)
  { minX: 27.75, maxX: 39.25, minZ: -14.75, maxZ: 2.75 },
  // Applied Tech Outdoor Maker / Fabrication Yard (north side)
  { minX: 28.2, maxX: 38.8, minZ: -21.8, maxZ: -14.6 },

  // Coastal Commons center native grass & sculpture island (r=3.8m around [0, -5.0])
  { minX: -3.8, maxX: 3.8, minZ: -8.8, maxZ: -1.2 },
  // Coastal Commons 4 perimeter shade-sail masts (diagonal quadrants)
  { minX: -5.6, maxX: -4.9, minZ: -10.6, maxZ: -9.9 },
  { minX: 4.9, maxX: 5.6, minZ: -10.6, maxZ: -9.9 },
  { minX: -5.6, maxX: -4.9, minZ: -0.1, maxZ: 0.6 },
  { minX: 4.9, maxX: 5.6, minZ: -0.1, maxZ: 0.6 },
];

/** Computes combined task progress across a hallway building and its connected wings. */
function useHallProgress(sceneId: SceneId) {
  const completedTaskIds = useGameStore((s) => s.completedTaskIds);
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
  return { loc, doneCount, totalCount };
}

/** Shared clickable glowing glass double-door + pulsing floor ring + WorldSign. */
function HallEntrance({
  sceneId,
  frontZ,
  signY,
  accentColor,
  subtitle,
  doorWidth = 2.8,
  doorHeight = 2.95,
}: {
  sceneId: SceneId;
  frontZ: number;
  signY: number;
  accentColor: string;
  subtitle: string;
  doorWidth?: number;
  doorHeight?: number;
}) {
  const travelTo = useGameStore((s) => s.travelTo);
  const { loc, doneCount, totalCount } = useHallProgress(sceneId);
  const [hovered, setHovered] = useState(false);
  const ringRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    if (hovered) document.body.style.cursor = 'pointer';
    return () => {
      if (hovered) document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame(({ clock }) => {
    const ring = ringRef.current;
    if (!ring) return;
    const pulse = 1 + Math.sin(clock.getElapsedTime() * 3.2) * 0.07;
    ring.scale.set(pulse, pulse, 1);
  });

  return (
    <>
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
        {/* Dark anodized aluminum doorframe */}
        <mesh position={[0, doorHeight / 2, 0]} castShadow>
          <boxGeometry args={[doorWidth, doorHeight, 0.2]} />
          <meshStandardMaterial color="#0f172a" metalness={0.45} roughness={0.35} />
        </mesh>
        {/* Glowing glass double doors */}
        <mesh position={[0, doorHeight / 2 - 0.04, 0.07]}>
          <boxGeometry args={[doorWidth - 0.3, doorHeight - 0.22, 0.1]} />
          <meshStandardMaterial
            color={hovered ? '#e0f2fe' : '#cffafe'}
            emissive={hovered ? '#38bdf8' : accentColor}
            emissiveIntensity={hovered ? 0.9 : 0.42}
            roughness={0.18}
            metalness={0.2}
          />
        </mesh>
        {/* Center seam mullion */}
        <mesh position={[0, doorHeight / 2 - 0.04, 0.14]}>
          <boxGeometry args={[0.08, doorHeight - 0.2, 0.08]} />
          <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.35} />
        </mesh>
        {/* Brushed-steel pull handles */}
        {[-0.22, 0.22].map((hx) => (
          <mesh key={hx} position={[hx, 1.18, 0.18]}>
            <cylinderGeometry args={[0.022, 0.022, 0.62, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.8} roughness={0.2} />
          </mesh>
        ))}
        {/* Pulsing welcome floor ring */}
        <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 1.45]}>
          <ringGeometry args={[0.82, 1.15, 32]} />
          <meshBasicMaterial
            color={hovered ? '#fde047' : accentColor}
            transparent
            opacity={hovered ? 0.92 : 0.58}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      <NearHtml position={[0, signY, frontZ + 1.05]} maxDistance={58}>
        <WorldSign
          icon={loc.icon}
          title={loc.buildingName}
          subtitle={subtitle}
          tone="cc"
          progress={totalCount > 0 ? { done: doneCount, total: totalCount } : undefined}
          hovered={hovered}
        />
      </NearHtml>
    </>
  );
}

/** Framed reflective coastal window panel with optional mullions. */
function ModernWindow({
  position,
  rotationY = 0,
  width,
  height,
  mullions = 1,
  tint = GLASS_DAY,
}: {
  position: [number, number, number];
  rotationY?: number;
  width: number;
  height: number;
  mullions?: number;
  tint?: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh>
        <boxGeometry args={[width, height, 0.14]} />
        <meshStandardMaterial color={SLATE_DARK} metalness={0.45} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.05]}>
        <boxGeometry args={[width - 0.2, height - 0.2, 0.08]} />
        <meshStandardMaterial
          color={tint}
          emissive={GLASS_EMISSIVE}
          emissiveIntensity={0.22}
          roughness={0.14}
          metalness={0.28}
        />
      </mesh>
      {Array.from({ length: mullions }, (_, i) => {
        const frac = (i + 1) / (mullions + 1) - 0.5;
        return (
          <mesh key={i} position={[frac * (width - 0.22), 0, 0.1]}>
            <boxGeometry args={[0.06, height - 0.18, 0.05]} />
            <meshStandardMaterial color={SLATE_DARK} metalness={0.45} roughness={0.4} />
          </mesh>
        );
      })}
    </group>
  );
}

/** Yellow-and-black industrial safety bollard. */
function SafetyBollard({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.085, 0.095, 0.9, 10]} />
        <meshStandardMaterial color="#facc15" roughness={0.38} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry args={[0.089, 0.089, 0.14, 10]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.9, 0]}>
        <sphereGeometry args={[0.085, 10, 8]} />
        <meshStandardMaterial color="#facc15" roughness={0.35} />
      </mesh>
    </group>
  );
}

// ============================================================================
// 1. STUDENT SUCCESS HALL — Warm Coastal Timber + Curtain-Wall Glass Atrium
// ============================================================================

function StylizedBike({
  position,
  rotationY = 0,
  color,
}: {
  position: [number, number, number];
  rotationY?: number;
  color: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Front & rear tires */}
      {[-0.52, 0.52].map((wx) => (
        <group key={wx} position={[wx, 0.34, 0]}>
          <mesh castShadow>
            <torusGeometry args={[0.31, 0.04, 8, 18]} />
            <meshStandardMaterial color="#1e293b" roughness={0.85} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.25, 0.015, 6, 16]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      ))}
      {/* Main frame triangle */}
      <mesh position={[0, 0.58, 0]} rotation={[0, 0, -0.1]} castShadow>
        <boxGeometry args={[0.78, 0.055, 0.055]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.25} />
      </mesh>
      <mesh position={[-0.22, 0.45, 0]} rotation={[0, 0, 0.62]} castShadow>
        <boxGeometry args={[0.62, 0.05, 0.05]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.25} />
      </mesh>
      {/* Front fork & stem */}
      <mesh position={[0.42, 0.58, 0]} rotation={[0, 0, 0.28]} castShadow>
        <boxGeometry args={[0.05, 0.65, 0.05]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.25} />
      </mesh>
      {/* Handlebars */}
      <mesh position={[0.35, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.48, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* Saddle */}
      <mesh position={[-0.26, 0.78, 0]}>
        <boxGeometry args={[0.24, 0.07, 0.13]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>
    </group>
  );
}

function BannerFlagpole({
  position,
  bannerColor,
  stripeColor,
  phase = 0,
}: {
  position: [number, number, number];
  bannerColor: string;
  stripeColor: string;
  phase?: number;
}) {
  const bannerRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!bannerRef.current) return;
    bannerRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 1.6 + phase) * 0.12;
  });

  return (
    <group position={position}>
      {/* Concrete pedestal */}
      <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.3, 0.36, 12]} />
        <meshStandardMaterial color={CONCRETE_BASE} roughness={0.8} />
      </mesh>
      {/* Tapered aluminum pole */}
      <mesh position={[0, 3.2, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.075, 6.1, 10]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.75} roughness={0.25} />
      </mesh>
      {/* Gold finial orb */}
      <mesh position={[0, 6.3, 0]}>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshStandardMaterial color="#eab308" metalness={0.75} roughness={0.25} />
      </mesh>
      {/* Swaying vertical campus pennant banner */}
      <group ref={bannerRef} position={[0, 4.75, 0]}>
        {/* Top & bottom banner arms */}
        <mesh position={[0.42, 0.92, 0]}>
          <boxGeometry args={[0.84, 0.04, 0.04]} />
          <meshStandardMaterial color={SLATE_STEEL} metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0.42, -0.92, 0]}>
          <boxGeometry args={[0.84, 0.04, 0.04]} />
          <meshStandardMaterial color={SLATE_STEEL} metalness={0.6} roughness={0.3} />
        </mesh>
        {/* Main banner fabric */}
        <mesh position={[0.44, 0, 0]} castShadow>
          <boxGeometry args={[0.74, 1.8, 0.03]} />
          <meshStandardMaterial color={bannerColor} roughness={0.65} />
        </mesh>
        {/* Accent stripe */}
        <mesh position={[0.44, -0.35, 0]}>
          <boxGeometry args={[0.75, 0.28, 0.036]} />
          <meshStandardMaterial color={stripeColor} roughness={0.55} />
        </mesh>
      </group>
    </group>
  );
}

export function StudentSuccessHall() {
  const wallTex = useRepeatingTexture('./textures/cc-wall.jpg', [4.2, 2.4]);
  const wallNormal = useRepeatingTexture('./textures/cc-wall-normal.jpg', [4.2, 2.4], true);
  const woodTex = useRepeatingTexture('./textures/wood-floor.jpg', [2.5, 2.5]);
  const woodNormal = useRepeatingTexture('./textures/wood-floor-normal.jpg', [2.5, 2.5], true);

  const w = 18;
  const d = 11;
  const h = 7.8;
  const frontZ = d / 2; // 5.5
  const sideX = w / 2; // 9.0

  // Louver X positions on left & right upper facade wings
  const louverXs = useMemo(
    () => [-8.1, -7.25, -6.4, -5.55, -4.7, -3.85, 3.85, 4.7, 5.55, 6.4, 7.25, 8.1],
    []
  );

  return (
    <group position={[0, 0, -32.0]} rotation={[0, 0, 0]}>
      {/* Raised concrete plinth & broad front entrance steps */}
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.8, 0.32, d + 0.8]} />
        <meshStandardMaterial color={CONCRETE_BASE} roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.09, frontZ + 0.85]} receiveShadow>
        <boxGeometry args={[7.4, 0.18, 1.6]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
      </mesh>

      {/* Left & right bright off-white concrete wings */}
      {[-5.6, 5.6].map((wx) => (
        <mesh key={wx} position={[wx, h / 2 - 0.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.8, h - 0.3, d]} />
          <meshStandardMaterial
            map={wallTex}
            normalMap={wallNormal}
            normalScale={CC_WALL_NORMAL_SCALE}
            color="#fafaf9"
            roughness={0.76}
          />
        </mesh>
      ))}

      {/* Soaring central double-height reflective glass atrium */}
      <group position={[0, 0, 0.15]}>
        {/* Structural back/side core behind glass */}
        <mesh position={[0, h / 2 + 0.25, -0.45]} castShadow receiveShadow>
          <boxGeometry args={[4.8, h + 0.5, d - 1.1]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.72} />
        </mesh>
        {/* Front soaring curtain-wall glazing */}
        <mesh position={[0, h / 2 + 0.2, frontZ - 0.1]}>
          <boxGeometry args={[4.95, h + 0.35, 0.18]} />
          <meshStandardMaterial
            color="#bae6fd"
            emissive="#38bdf8"
            emissiveIntensity={0.28}
            roughness={0.12}
            metalness={0.32}
          />
        </mesh>
        {/* Vertical atrium curtain-wall mullions */}
        {[-2.42, -1.2, 0, 1.2, 2.42].map((mx) => (
          <mesh key={mx} position={[mx, h / 2 + 0.2, frontZ + 0.02]} castShadow>
            <boxGeometry args={[0.12, h + 0.4, 0.14]} />
            <meshStandardMaterial color={SLATE_DARK} metalness={0.5} roughness={0.35} />
          </mesh>
        ))}
        {/* Horizontal atrium transom bars */}
        {[3.25, 5.6, 7.65].map((my) => (
          <mesh key={my} position={[0, my, frontZ + 0.02]}>
            <boxGeometry args={[5.0, 0.12, 0.14]} />
            <meshStandardMaterial color={SLATE_DARK} metalness={0.5} roughness={0.35} />
          </mesh>
        ))}
        {/* Warm interior timber atrium ceiling accent visible behind upper glass */}
        <mesh position={[0, h + 0.05, 0.2]}>
          <boxGeometry args={[4.7, 0.18, d - 0.4]} />
          <meshStandardMaterial
            map={woodTex}
            normalMap={woodNormal}
            normalScale={WOOD_NORMAL_SCALE}
            color={CEDAR_LIGHT}
            roughness={0.65}
          />
        </mesh>
      </group>

      {/* Angled Butterfly / Sloped Overhang Roof with exposed warm glulam cedar beams */}
      <group position={[0, h + 0.55, 0.45]}>
        {/* Left upward-sloping butterfly wing */}
        <group position={[-5.1, 0.35, 0]} rotation={[0, 0, 0.11]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[10.8, 0.34, d + 2.8]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.52} />
          </mesh>
          {/* Warm cedar soffit underside */}
          <mesh position={[0, -0.2, 0]}>
            <boxGeometry args={[10.5, 0.08, d + 2.5]} />
            <meshStandardMaterial color={CEDAR_LIGHT} roughness={0.72} />
          </mesh>
          {/* Exposed glulam beams underneath */}
          {[-4.2, -2.1, 0, 2.1, 4.2].map((bx) => (
            <mesh key={bx} position={[bx, -0.34, 0]} castShadow>
              <boxGeometry args={[0.24, 0.28, d + 2.3]} />
              <meshStandardMaterial color={CEDAR_WARM} roughness={0.68} />
            </mesh>
          ))}
          {/* Teal fascia edge trim */}
          <mesh position={[0, 0.02, (d + 2.8) / 2 + 0.02]}>
            <boxGeometry args={[10.85, 0.24, 0.08]} />
            <meshStandardMaterial color={TEAL} roughness={0.42} />
          </mesh>
        </group>

        {/* Right upward-sloping butterfly wing */}
        <group position={[5.1, 0.35, 0]} rotation={[0, 0, -0.11]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[10.8, 0.34, d + 2.8]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.52} />
          </mesh>
          <mesh position={[0, -0.2, 0]}>
            <boxGeometry args={[10.5, 0.08, d + 2.5]} />
            <meshStandardMaterial color={CEDAR_LIGHT} roughness={0.72} />
          </mesh>
          {[-4.2, -2.1, 0, 2.1, 4.2].map((bx) => (
            <mesh key={bx} position={[bx, -0.34, 0]} castShadow>
              <boxGeometry args={[0.24, 0.28, d + 2.3]} />
              <meshStandardMaterial color={CEDAR_WARM} roughness={0.68} />
            </mesh>
          ))}
          <mesh position={[0, 0.02, (d + 2.8) / 2 + 0.02]}>
            <boxGeometry args={[10.85, 0.24, 0.08]} />
            <meshStandardMaterial color={TEAL} roughness={0.42} />
          </mesh>
        </group>

        {/* Central stainless rainwater spine beam */}
        <mesh position={[0, -0.16, 0]} castShadow>
          <boxGeometry args={[0.65, 0.36, d + 2.85]} />
          <meshStandardMaterial color={SLATE_STEEL} metalness={0.5} roughness={0.38} />
        </mesh>
      </group>

      {/* Ground-floor & upper-floor wing windows */}
      {[-5.8, 5.8].map((wx) => (
        <group key={`wings-${wx}`}>
          <ModernWindow position={[wx, 2.15, frontZ + 0.06]} width={4.8} height={2.7} mullions={2} />
          <ModernWindow position={[wx, 5.45, frontZ + 0.06]} width={4.8} height={1.85} mullions={2} />
        </group>
      ))}

      {/* Coastal Teal & Sunny Amber Vertical Sunshade Louvers along upper facade */}
      {louverXs.map((lx, idx) => (
        <mesh
          key={lx}
          position={[lx, 5.48, frontZ + 0.34]}
          rotation={[0, idx % 2 === 0 ? 0.22 : -0.22, 0]}
          castShadow
        >
          <boxGeometry args={[0.1, 2.25, 0.44]} />
          <meshStandardMaterial
            color={idx % 3 === 1 ? AMBER : TEAL}
            roughness={0.42}
            metalness={0.18}
          />
        </mesh>
      ))}

      {/* Side-wall & rear glazing for 360-degree polish */}
      {[-1, 1].map((side) => (
        <group key={`side-${side}`}>
          <ModernWindow
            position={[side * (sideX + 0.06), 2.15, -2.2]}
            rotationY={side * (Math.PI / 2)}
            width={3.6}
            height={2.6}
            mullions={1}
          />
          <ModernWindow
            position={[side * (sideX + 0.06), 2.15, 2.2]}
            rotationY={side * (Math.PI / 2)}
            width={3.6}
            height={2.6}
            mullions={1}
          />
          <ModernWindow
            position={[side * (sideX + 0.06), 5.45, 0]}
            rotationY={side * (Math.PI / 2)}
            width={7.8}
            height={1.65}
            mullions={3}
          />
        </group>
      ))}
      {[-5.6, 0, 5.6].map((rx) => (
        <ModernWindow
          key={`rear-${rx}`}
          position={[rx, 3.6, -frontZ - 0.06]}
          rotationY={Math.PI}
          width={3.8}
          height={2.6}
          mullions={1}
        />
      ))}

      {/* Warm timber entrance canopy & steel columns */}
      <mesh position={[0, 3.45, frontZ + 1.05]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 0.22, 2.1]} />
        <meshStandardMaterial color={CEDAR_WARM} roughness={0.65} />
      </mesh>
      {[-2.4, 2.4].map((cx) => (
        <mesh key={cx} position={[cx, 1.72, frontZ + 1.85]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, 3.44, 10]} />
          <meshStandardMaterial color={SLATE_DARK} metalness={0.55} roughness={0.35} />
        </mesh>
      ))}

      {/* Clickable Front Entrance & WorldSign */}
      <HallEntrance
        sceneId="cc-student-center"
        frontZ={frontZ}
        signY={h + 0.05}
        accentColor={TEAL}
        subtitle="2+2 Transfer, Aid & Career Center"
      />

      {/* ========== REALISTIC WORKING SURROUNDINGS ========== */}

      {/* 1. Outdoor Timber Study Pergola (front-left terrace: local [-11.5, 0, 3.5]) */}
      <group position={[-11.5, 0, 3.5]}>
        {/* Raised stone/timber patio slab */}
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <boxGeometry args={[5.2, 0.12, 4.6]} />
          <meshStandardMaterial color={CONCRETE_WARM} roughness={0.85} />
        </mesh>
        {/* 4 Cedar pergola posts */}
        {[
          [-2.25, -1.95],
          [2.25, -1.95],
          [-2.25, 1.95],
          [2.25, 1.95],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 1.68, pz]} castShadow>
            <boxGeometry args={[0.2, 3.24, 0.2]} />
            <meshStandardMaterial color={CEDAR_WARM} roughness={0.72} />
          </mesh>
        ))}
        {/* Perimeter overhead beams */}
        {[-1.95, 1.95].map((bz) => (
          <mesh key={`bx-${bz}`} position={[0, 3.28, bz]} castShadow>
            <boxGeometry args={[5.0, 0.22, 0.18]} />
            <meshStandardMaterial color={CEDAR_WARM} roughness={0.7} />
          </mesh>
        ))}
        {[-2.25, 2.25].map((bx) => (
          <mesh key={`bz-${bx}`} position={[bx, 3.36, 0]} castShadow>
            <boxGeometry args={[0.18, 0.18, 4.4]} />
            <meshStandardMaterial color={CEDAR_WARM} roughness={0.7} />
          </mesh>
        ))}
        {/* Overhead cedar shade slats */}
        {[-1.8, -1.2, -0.6, 0, 0.6, 1.2, 1.8].map((sx) => (
          <mesh key={sx} position={[sx, 3.46, 0]} castShadow>
            <boxGeometry args={[0.1, 0.12, 4.3]} />
            <meshStandardMaterial color={CEDAR_LIGHT} roughness={0.72} />
          </mesh>
        ))}
        {/* Warm glowing string-light bulbs draped across underside */}
        {[-1.1, 0, 1.1].map((sz) =>
          [-1.6, -0.8, 0, 0.8, 1.6].map((sx) => (
            <mesh key={`bulb-${sx}-${sz}`} position={[sx, 3.08 - Math.abs(sx) * 0.03, sz]}>
              <sphereGeometry args={[0.065, 8, 8]} />
              <meshStandardMaterial
                color="#fef9c3"
                emissive="#fbbf24"
                emissiveIntensity={1.25}
              />
            </mesh>
          ))
        )}
        {/* Two study tables with benches */}
        {[-1.15, 1.15].map((tx) => (
          <group key={`table-${tx}`} position={[tx, 0.12, 0]}>
            {/* Table top */}
            <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.25, 0.08, 2.15]} />
              <meshStandardMaterial color={CEDAR_LIGHT} roughness={0.68} />
            </mesh>
            {/* Steel table legs */}
            {[-0.78, 0.78].map((lz) => (
              <mesh key={lz} position={[0, 0.37, lz]} castShadow>
                <boxGeometry args={[0.95, 0.74, 0.08]} />
                <meshStandardMaterial color={SLATE_DARK} metalness={0.45} roughness={0.4} />
              </mesh>
            ))}
            {/* Flanking benches */}
            {[-0.86, 0.86].map((bx) => (
              <group key={bx} position={[bx, 0, 0]}>
                <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.34, 0.06, 2.0]} />
                  <meshStandardMaterial color={CEDAR_WARM} roughness={0.7} />
                </mesh>
                {[-0.75, 0.75].map((lz) => (
                  <mesh key={lz} position={[0, 0.22, lz]}>
                    <boxGeometry args={[0.26, 0.44, 0.06]} />
                    <meshStandardMaterial color={SLATE_DARK} metalness={0.45} roughness={0.4} />
                  </mesh>
                ))}
              </group>
            ))}
          </group>
        ))}
      </group>

      {/* 2. Campus Bike Rack with 3 Colorful Stylized Bicycles (front-right: local [11.0, 0, 4.2]) */}
      <group position={[11.0, 0, 4.2]}>
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <boxGeometry args={[3.5, 0.06, 2.1]} />
          <meshStandardMaterial color={CONCRETE_BASE} roughness={0.85} />
        </mesh>
        {/* 4 Brushed-steel U-rack hoops */}
        {[-1.25, -0.42, 0.42, 1.25].map((rx) => (
          <group key={rx} position={[rx, 0.06, 0]}>
            <mesh position={[0, 0.38, -0.32]} castShadow>
              <cylinderGeometry args={[0.025, 0.025, 0.76, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0.38, 0.32]} castShadow>
              <cylinderGeometry args={[0.025, 0.025, 0.76, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0.76, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.025, 0.025, 0.66, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.28} />
            </mesh>
          </group>
        ))}
        {/* 3 Parked colorful bicycles */}
        <StylizedBike position={[-0.95, 0.06, 0.08]} rotationY={Math.PI / 2 + 0.08} color={CORAL} />
        <StylizedBike position={[0.02, 0.06, -0.05]} rotationY={Math.PI / 2 - 0.06} color={TEAL} />
        <StylizedBike position={[0.92, 0.06, 0.06]} rotationY={Math.PI / 2 + 0.05} color={AMBER} />
      </group>

      {/* 3. 3-Bin Recycling / Compost / Trash Station near plaza steps */}
      <group position={[5.6, 0, frontZ + 1.35]}>
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <boxGeometry args={[2.15, 0.08, 0.85]} />
          <meshStandardMaterial color={CONCRETE_BASE} roughness={0.85} />
        </mesh>
        {[
          { x: -0.68, color: '#0284c7' }, // Recycling
          { x: 0, color: '#16a34a' }, // Compost
          { x: 0.68, color: '#475569' }, // Trash
        ].map((bin) => (
          <group key={bin.x} position={[bin.x, 0.08, 0]}>
            <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.56, 0.88, 0.56]} />
              <meshStandardMaterial color={bin.color} roughness={0.5} />
            </mesh>
            {/* Dark hooded lid */}
            <mesh position={[0, 0.94, 0]} castShadow>
              <boxGeometry args={[0.6, 0.14, 0.6]} />
              <meshStandardMaterial color={SLATE_DARK} roughness={0.45} />
            </mesh>
            {/* Slot opening */}
            <mesh position={[0, 0.92, 0.31]}>
              <boxGeometry args={[0.32, 0.08, 0.02]} />
              <meshStandardMaterial color="#020617" />
            </mesh>
          </group>
        ))}
      </group>

      {/* 4. Two Campus Banner Flagpoles flanking the entrance */}
      <BannerFlagpole position={[-4.5, 0, frontZ + 2.2]} bannerColor={TEAL} stripeColor={AMBER} phase={0} />
      <BannerFlagpole position={[4.5, 0, frontZ + 2.2]} bannerColor={AMBER} stripeColor={TEAL} phase={1.7} />
    </group>
  );
}

// ============================================================================
// 2. HEALTH SCIENCES BUILDING — Crisp Clinical Modernism + Cedar Fins & Ambulance Bay
// ============================================================================

function TrainingAmbulance({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Rear patient box module */}
      <mesh position={[0, 1.52, -0.78]} castShadow receiveShadow>
        <boxGeometry args={[2.22, 2.08, 3.35]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} metalness={0.12} />
      </mesh>
      {/* Red emergency stripe wrapping rear box */}
      <mesh position={[0, 1.38, -0.78]}>
        <boxGeometry args={[2.26, 0.34, 3.38]} />
        <meshStandardMaterial color="#dc2626" roughness={0.4} />
      </mesh>
      {/* Red cross emblems on both sides of the box */}
      {[-1.14, 1.14].map((sx) => (
        <group key={sx} position={[sx, 1.98, -0.82]}>
          <mesh>
            <boxGeometry args={[0.04, 0.56, 0.18]} />
            <meshStandardMaterial color="#dc2626" roughness={0.4} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.04, 0.18, 0.56]} />
            <meshStandardMaterial color="#dc2626" roughness={0.4} />
          </mesh>
        </group>
      ))}
      {/* Rear tinted doors window */}
      <mesh position={[0, 1.95, -2.47]}>
        <boxGeometry args={[1.45, 0.62, 0.04]} />
        <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.3} />
      </mesh>

      {/* Front cab */}
      <mesh position={[0, 1.18, 1.55]} castShadow receiveShadow>
        <boxGeometry args={[2.08, 1.46, 1.45]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} metalness={0.12} />
      </mesh>
      {/* Hood */}
      <mesh position={[0, 0.9, 2.55]} castShadow receiveShadow>
        <boxGeometry args={[2.02, 0.88, 0.72]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} metalness={0.12} />
      </mesh>
      {/* Windshield */}
      <mesh position={[0, 1.46, 2.29]} rotation={[-0.22, 0, 0]}>
        <boxGeometry args={[1.88, 0.66, 0.08]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.15} metalness={0.4} />
      </mesh>
      {/* Side cab windows */}
      {[-1.05, 1.05].map((sx) => (
        <mesh key={sx} position={[sx, 1.45, 1.55]}>
          <boxGeometry args={[0.04, 0.54, 0.92]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.15} metalness={0.35} />
        </mesh>
      ))}
      {/* Front grille & bumper */}
      <mesh position={[0, 0.82, 2.93]}>
        <boxGeometry args={[1.45, 0.34, 0.05]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.44, 2.95]}>
        <boxGeometry args={[2.14, 0.24, 0.16]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.45} />
      </mesh>
      {/* Headlights */}
      {[-0.76, 0.76].map((hx) => (
        <mesh key={hx} position={[hx, 0.84, 2.93]}>
          <boxGeometry args={[0.28, 0.18, 0.06]} />
          <meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={0.6} />
        </mesh>
      ))}

      {/* Roof emergency lightbar (red + white + blue) */}
      <group position={[0, 2.66, 0.68]}>
        <mesh position={[-0.52, 0, 0]}>
          <boxGeometry args={[0.52, 0.16, 0.28]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.95} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.48, 0.16, 0.28]} />
          <meshStandardMaterial color="#f8fafc" emissive="#e2e8f0" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0.52, 0, 0]}>
          <boxGeometry args={[0.52, 0.16, 0.28]} />
          <meshStandardMaterial color="#3b82f6" emissive="#2563eb" emissiveIntensity={0.95} />
        </mesh>
      </group>

      {/* 4 Wheels with silver hubcaps */}
      {[
        [-1.08, 1.98],
        [1.08, 1.98],
        [-1.08, -1.25],
        [1.08, -1.25],
      ].map(([wx, wz], i) => (
        <group key={i} position={[wx, 0.42, wz]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.42, 0.42, 0.26, 16]} />
            <meshStandardMaterial color="#0f172a" roughness={0.85} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.24, 0.24, 0.28, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.25} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function HealthSciencesBuilding() {
  const wallTex = useRepeatingTexture('./textures/cc-wall.jpg', [3.8, 2.2]);
  const wallNormal = useRepeatingTexture('./textures/cc-wall-normal.jpg', [3.8, 2.2], true);

  const w = 16;
  const d = 10.5;
  const h = 7.2;
  const frontZ = d / 2; // 5.25
  const sideX = w / 2; // 8.0

  // Vertical cedar brise-soleil fin positions across cantilevered upper wing
  const cedarFinXs = useMemo(
    () => [-6.6, -6.0, -5.4, -4.8, -4.2, -3.6, -3.0, -2.4, -1.8, -1.2, -0.6, 0.0, 0.6, 1.2, 1.8],
    []
  );

  return (
    <group position={[-33.5, 0, -6.0]} rotation={[0, Math.PI / 2, 0]}>
      {/* Base concrete plinth */}
      <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.7, 0.36, d + 0.7]} />
        <meshStandardMaterial color={CONCRETE_BASE} roughness={0.82} />
      </mesh>

      {/* Main crisp clinical light-composite body */}
      <mesh position={[-1.0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w - 2.0, h, d]} />
        <meshStandardMaterial
          map={wallTex}
          normalMap={wallNormal}
          normalScale={CC_WALL_NORMAL_SCALE}
          color="#f8fafc"
          roughness={0.7}
        />
      </mesh>

      {/* Horizontal slate architectural reveal band */}
      <mesh position={[-1.0, 3.65, frontZ + 0.05]}>
        <boxGeometry args={[w - 1.9, 0.22, 0.14]} />
        <meshStandardMaterial color={SLATE_STEEL} metalness={0.35} roughness={0.45} />
      </mesh>

      {/* Bold Coral-Rose Architectural Stairwell Tower on north end (local +X) */}
      <group position={[6.55, 0, 0.25]}>
        <mesh position={[0, 4.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.2, 8.7, d + 0.45]} />
          <meshStandardMaterial color={CORAL} roughness={0.48} />
        </mesh>
        {/* Crisp white parapet cap */}
        <mesh position={[0, 8.78, 0]} castShadow>
          <boxGeometry args={[3.45, 0.2, d + 0.7]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
        {/* Tall vertical frosted-glass stairwell ribbon */}
        <ModernWindow
          position={[0, 4.5, (d + 0.45) / 2 + 0.05]}
          width={1.35}
          height={6.6}
          mullions={1}
          tint="#ffe4e6"
        />
        {/* Clean white clinical cross architectural relief near tower top */}
        <group position={[0, 7.65, (d + 0.45) / 2 + 0.08]}>
          <mesh>
            <boxGeometry args={[0.85, 0.26, 0.08]} />
            <meshStandardMaterial color="#ffffff" roughness={0.4} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.26, 0.85, 0.08]} />
            <meshStandardMaterial color="#ffffff" roughness={0.4} />
          </mesh>
        </group>
      </group>

      {/* Cantilevered Upper Glass Wing projecting forward + Warm Cedar Brise-Soleil Fins */}
      <group position={[-2.35, 5.45, 0.65]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[10.4, 2.95, d + 0.35]} />
          <meshStandardMaterial color={CONCRETE_LIGHT} roughness={0.65} />
        </mesh>
        {/* Continuous upper clinical lab glazing */}
        <ModernWindow
          position={[0, 0.05, (d + 0.35) / 2 + 0.04]}
          width={9.4}
          height={2.15}
          mullions={4}
        />
        {/* Warm vertical cedar brise-soleil slats shading the upper lab windows */}
        {cedarFinXs.map((fx) => (
          <mesh key={fx} position={[fx + 2.35, 0.05, (d + 0.35) / 2 + 0.3]} castShadow>
            <boxGeometry args={[0.09, 2.35, 0.38]} />
            <meshStandardMaterial color={CEDAR_LIGHT} roughness={0.68} />
          </mesh>
        ))}
        {/* Sleek roof cornice overhang */}
        <mesh position={[0, 1.56, 0.28]} castShadow>
          <boxGeometry args={[11.0, 0.24, d + 1.1]} />
          <meshStandardMaterial color={SLATE_DARK} metalness={0.4} roughness={0.42} />
        </mesh>
      </group>

      {/* Ground-floor clinical windows */}
      <ModernWindow position={[-4.9, 1.95, frontZ + 0.06]} width={4.2} height={2.35} mullions={2} />
      <ModernWindow position={[3.35, 1.95, frontZ + 0.06]} width={2.3} height={2.35} mullions={1} />

      {/* Side-wall & rear glazing */}
      <ModernWindow
        position={[-sideX - 0.06, 5.45, 0.3]}
        rotationY={-Math.PI / 2}
        width={6.8}
        height={2.1}
        mullions={2}
      />
      <ModernWindow
        position={[-sideX - 0.06, 1.95, -1.6]}
        rotationY={-Math.PI / 2}
        width={3.6}
        height={2.2}
        mullions={1}
      />
      {[-4.5, 0.5].map((rx) => (
        <ModernWindow
          key={`rear-${rx}`}
          position={[rx, 3.6, -frontZ - 0.06]}
          rotationY={Math.PI}
          width={3.8}
          height={2.4}
          mullions={1}
        />
      ))}

      {/* Cantilevered Dark-Steel & Glass Entrance Canopy with Warm Recessed Lights */}
      <group position={[0, 3.38, frontZ + 1.35]}>
        <mesh castShadow>
          <boxGeometry args={[4.8, 0.18, 2.55]} />
          <meshStandardMaterial color={SLATE_DARK} metalness={0.5} roughness={0.35} />
        </mesh>
        {/* Translucent canopy skylight strip */}
        <mesh position={[0, 0.06, 0]}>
          <boxGeometry args={[3.9, 0.08, 1.75]} />
          <meshStandardMaterial
            color="#e0f2fe"
            transparent
            opacity={0.72}
            roughness={0.15}
            metalness={0.2}
          />
        </mesh>
        {/* Diagonal steel tension rods back to facade */}
        {[-2.1, 2.1].map((rx) => (
          <mesh key={rx} position={[rx, 0.78, -0.45]} rotation={[-0.68, 0, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 2.25, 8]} />
            <meshStandardMaterial color={STEEL_SILVER} metalness={0.75} roughness={0.25} />
          </mesh>
        ))}
        {/* Warm recessed under-canopy LED downlights */}
        {[-1.35, 0, 1.35].map((lx) => (
          <mesh key={lx} position={[lx, -0.1, 0.25]}>
            <cylinderGeometry args={[0.12, 0.12, 0.04, 10]} />
            <meshStandardMaterial
              color="#fef9c3"
              emissive="#fde047"
              emissiveIntensity={1.2}
            />
          </mesh>
        ))}
      </group>

      {/* Rooftop Angled Solar Panel Array + Brushed-Metal HVAC Mechanical Penthouse */}
      <group position={[0, h + 0.05, 0]}>
        {/* 2 Rows of angled solar panels */}
        {[-2.2, 1.4].map((rz) =>
          [-5.2, -3.1, -1.0, 1.1].map((rx) => (
            <group key={`sp-${rx}-${rz}`} position={[rx, 0.55, rz]}>
              <mesh rotation={[0.38, 0, 0]} castShadow>
                <boxGeometry args={[1.85, 0.07, 1.35]} />
                <meshStandardMaterial
                  color="#1e3a8a"
                  metalness={0.55}
                  roughness={0.22}
                />
              </mesh>
              <mesh position={[0, -0.25, -0.25]}>
                <boxGeometry args={[0.1, 0.55, 0.1]} />
                <meshStandardMaterial color={STEEL_SILVER} metalness={0.6} roughness={0.35} />
              </mesh>
            </group>
          ))
        )}
        {/* Brushed-metal HVAC mechanical penthouse */}
        <group position={[3.2, 0.85, -1.8]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[3.4, 1.7, 3.2]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.55} roughness={0.38} />
          </mesh>
          {/* Louvered vent panel */}
          <mesh position={[0, 0.05, 1.62]}>
            <boxGeometry args={[2.3, 1.0, 0.06]} />
            <meshStandardMaterial color={STEEL_MID} roughness={0.6} />
          </mesh>
          {/* Dual rooftop exhaust cowls */}
          {[-0.85, 0.85].map((cx) => (
            <mesh key={cx} position={[cx, 1.02, 0]} castShadow>
              <cylinderGeometry args={[0.42, 0.46, 0.4, 12]} />
              <meshStandardMaterial color={STEEL_SILVER} metalness={0.6} roughness={0.35} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Clickable Front Entrance & WorldSign */}
      <HallEntrance
        sceneId="cc-health-hall"
        frontZ={frontZ}
        signY={h + 0.45}
        accentColor={CORAL}
        subtitle="Nursing, EMT & Medical Lab"
      />

      {/* ========== REALISTIC WORKING SURROUNDINGS ========== */}

      {/* 1. Side Clinical Drop-Off Canopy & Parked Training Ambulance (south side: local [-10.5, 0, 1.0]) */}
      <group position={[-10.5, 0, 1.0]}>
        {/* Concrete clinical ambulance drive apron */}
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <boxGeometry args={[4.8, 0.06, 7.6]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.86} />
        </mesh>
        {/* Red painted curb / bay stripe */}
        <mesh position={[-2.25, 0.065, 0]}>
          <boxGeometry args={[0.18, 0.02, 7.2]} />
          <meshStandardMaterial color="#dc2626" roughness={0.6} />
        </mesh>
        {/* Steel drop-off canopy overhang attached to south wall */}
        <mesh position={[0.25, 3.65, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.1, 0.22, 6.2]} />
          <meshStandardMaterial color={SLATE_DARK} metalness={0.45} roughness={0.38} />
        </mesh>
        <mesh position={[0.25, 3.65, 3.12]}>
          <boxGeometry args={[5.12, 0.24, 0.08]} />
          <meshStandardMaterial color={CORAL} roughness={0.42} />
        </mesh>
        {/* Two outer steel support columns */}
        {[-2.4, 2.4].map((cz) => (
          <mesh key={cz} position={[-2.05, 1.82, cz]} castShadow>
            <cylinderGeometry args={[0.12, 0.12, 3.64, 10]} />
            <meshStandardMaterial color={SLATE_STEEL} metalness={0.55} roughness={0.35} />
          </mesh>
        ))}
        {/* Parked Training Ambulance facing east (+Z local) */}
        <TrainingAmbulance position={[0.05, 0.06, 0.15]} rotationY={0} />
      </group>

      {/* 2. Accessible Concrete Ramp with Stainless Steel Handrails (front-left portico) */}
      <group position={[-4.9, 0, frontZ + 1.15]}>
        {/* Inclined ramp deck */}
        <mesh position={[0, 0.1, 0]} rotation={[0, 0, 0.065]} receiveShadow castShadow>
          <boxGeometry args={[4.6, 0.16, 1.45]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.84} />
        </mesh>
        {/* Stainless steel handrails along front edge */}
        <mesh position={[0, 0.98, 0.68]} rotation={[0, 0, Math.PI / 2 + 0.065]}>
          <cylinderGeometry args={[0.028, 0.028, 4.65, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.82} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.62, 0.68]} rotation={[0, 0, Math.PI / 2 + 0.065]}>
          <cylinderGeometry args={[0.022, 0.022, 4.65, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.82} roughness={0.22} />
        </mesh>
        {[-2.15, -0.72, 0.72, 2.15].map((px) => (
          <mesh key={px} position={[px, 0.52, 0.68]}>
            <cylinderGeometry args={[0.026, 0.026, 0.95, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
          </mesh>
        ))}
      </group>

      {/* 3. Healing Herb & Medicinal Planter Beds flanking entrance */}
      {[-3.4, 3.4].map((px) => (
        <group key={`herb-${px}`} position={[px, 0, frontZ + 2.15]}>
          <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.1, 0.56, 1.05]} />
            <meshStandardMaterial color={CONCRETE_WARM} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.57, 0]}>
            <boxGeometry args={[1.9, 0.05, 0.85]} />
            <meshStandardMaterial color="#451a03" roughness={0.95} />
          </mesh>
          {/* Lush medicinal greenery & lavender/calendula blooms */}
          <GlbProp model="shrub-bush" position={[-0.48, 0.58, 0]} scale={0.55} />
          <GlbProp model="shrub-bush" position={[0.45, 0.58, 0]} scale={0.5} />
          {[-0.65, -0.2, 0.25, 0.65].map((bx, i) => (
            <mesh key={i} position={[bx, 0.88, (i % 2 === 0 ? 1 : -1) * 0.16]}>
              <sphereGeometry args={[0.11, 8, 8]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? '#a855f7' : '#f59e0b'}
                roughness={0.7}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

// ============================================================================
// 3. APPLIED TECHNOLOGY CENTER — Fun Modern Industrial Maker-Hall + Outdoor Yard
// ============================================================================

function ElectricUtilityCart({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Chassis */}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.45, 0.28, 2.85]} />
        <meshStandardMaterial color={SLATE_STEEL} roughness={0.5} metalness={0.35} />
      </mesh>
      {/* Front cowling & hood */}
      <mesh position={[0, 0.78, 0.98]} castShadow>
        <boxGeometry args={[1.38, 0.52, 0.82]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>
      {/* Windshield & cab roof posts */}
      <mesh position={[0, 1.38, 0.75]}>
        <boxGeometry args={[1.26, 0.66, 0.05]} />
        <meshStandardMaterial color="#bae6fd" transparent opacity={0.75} roughness={0.15} />
      </mesh>
      {[
        [-0.62, 0.72],
        [0.62, 0.72],
        [-0.62, -0.15],
        [0.62, -0.15],
      ].map(([px, pz], i) => (
        <mesh key={i} position={[px, 1.34, pz]}>
          <cylinderGeometry args={[0.03, 0.03, 1.15, 8]} />
          <meshStandardMaterial color={SLATE_DARK} metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
      {/* Cab canopy roof */}
      <mesh position={[0, 1.92, 0.28]} castShadow>
        <boxGeometry args={[1.38, 0.08, 1.2]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
      </mesh>
      {/* Orange safety beacon */}
      <mesh position={[0, 2.06, 0.28]}>
        <cylinderGeometry args={[0.09, 0.11, 0.2, 10]} />
        <meshStandardMaterial color="#f97316" emissive="#ea580c" emissiveIntensity={1.1} />
      </mesh>
      {/* Bench seat */}
      <mesh position={[0, 0.84, 0.16]}>
        <boxGeometry args={[1.22, 0.16, 0.48]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      {/* Flatbed wood cargo deck & red toolbox */}
      <mesh position={[0, 0.62, -0.82]} castShadow receiveShadow>
        <boxGeometry args={[1.42, 0.14, 1.25]} />
        <meshStandardMaterial color={CEDAR_LIGHT} roughness={0.75} />
      </mesh>
      <mesh position={[0.22, 0.86, -0.88]} castShadow>
        <boxGeometry args={[0.62, 0.34, 0.38]} />
        <meshStandardMaterial color="#dc2626" roughness={0.4} metalness={0.35} />
      </mesh>
      {/* 4 Wheels */}
      {[
        [-0.72, 0.92],
        [0.72, 0.92],
        [-0.72, -0.92],
        [0.72, -0.92],
      ].map(([wx, wz], i) => (
        <mesh key={i} position={[wx, 0.28, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.28, 0.28, 0.18, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

export function AppliedTechCenter() {
  const w = 17;
  const d = 11;
  const h = 7.4;
  const frontZ = d / 2; // 5.5
  const sideX = w / 2; // 8.5

  // 4 Sawtooth roof bay centers across width
  const sawtoothXs = useMemo(() => [-6.375, -2.125, 2.125, 6.375], []);
  // Exposed dark-steel I-beam column positions along front facade
  const iBeamXs = useMemo(() => [-8.3, -4.25, -2.0, 2.0, 4.25, 8.3], []);
  // Corrugated vertical steel ribs along front & sides
  const ribXs = useMemo(() => [-7.5, -6.5, -5.5, -4.9, 4.9, 5.5, 6.5, 7.5], []);

  // Sawtooth gable triangle geometry (flush with sloped roof & vertical skylight)
  const sawtoothGableGeom = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-2.0, 0);
    shape.lineTo(-2.0, 1.76);
    shape.lineTo(2.18, 0);
    shape.closePath();
    return new THREE.ShapeGeometry(shape);
  }, []);

  useEffect(() => () => sawtoothGableGeom.dispose(), [sawtoothGableGeom]);

  return (
    <group position={[33.5, 0, -6.0]} rotation={[0, -Math.PI / 2, 0]}>
      {/* Industrial concrete slab plinth */}
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.7, 0.32, d + 0.7]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.86} />
      </mesh>

      {/* Main corrugated charcoal-slate steel hall body */}
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={SLATE_STEEL} roughness={0.58} metalness={0.35} />
      </mesh>

      {/* Subtle vertical corrugated cladding ribs */}
      {ribXs.map((rx) => (
        <mesh key={rx} position={[rx, h / 2, frontZ + 0.04]}>
          <boxGeometry args={[0.1, h - 0.3, 0.08]} />
          <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.4} />
        </mesh>
      ))}

      {/* Warm Industrial Terracotta-Orange Accent Bays */}
      {[-6.25, 6.25].map((ax) => (
        <mesh key={ax} position={[ax, h - 1.35, frontZ + 0.08]} castShadow>
          <boxGeometry args={[3.9, 2.3, 0.18]} />
          <meshStandardMaterial color={TERRACOTTA} roughness={0.48} metalness={0.18} />
        </mesh>
      ))}
      {/* Center orange industrial header fascia */}
      <mesh position={[0, h - 0.35, frontZ + 0.14]} castShadow>
        <boxGeometry args={[w + 0.3, 0.65, 0.26]} />
        <meshStandardMaterial color={TERRACOTTA} roughness={0.45} />
      </mesh>

      {/* Exposed Dark Steel I-Beam Columns */}
      {iBeamXs.map((bx) => (
        <group key={bx} position={[bx, h / 2, frontZ + 0.14]}>
          <mesh castShadow>
            <boxGeometry args={[0.26, h + 0.1, 0.28]} />
            <meshStandardMaterial color="#0f172a" metalness={0.65} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, 0.15]}>
            <boxGeometry args={[0.32, h + 0.1, 0.05]} />
            <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
          </mesh>
        </group>
      ))}

      {/* Authentic 4-Bay Sawtooth Skylight Roof with glowing north-facing clerestory glass */}
      <group position={[0, h, 0]}>
        {sawtoothXs.map((sx, idx) => (
          <group key={idx} position={[sx, 0, 0]}>
            {/* Sloped corrugated roof plane */}
            <mesh position={[0.15, 0.82, 0]} rotation={[0, 0, -0.42]} castShadow receiveShadow>
              <boxGeometry args={[4.55, 0.18, d + 0.5]} />
              <meshStandardMaterial color="#475569" metalness={0.45} roughness={0.48} />
            </mesh>
            {/* Vertical glowing clerestory skylight glass strip (facing -X local = North!) */}
            <mesh position={[-1.95, 0.92, 0]}>
              <boxGeometry args={[0.12, 1.72, d + 0.1]} />
              <meshStandardMaterial
                color={GLASS_DAY}
                emissive={GLASS_EMISSIVE}
                emissiveIntensity={0.42}
                roughness={0.14}
                metalness={0.28}
              />
            </mesh>
            {/* Skylight steel mullions */}
            {[-3.6, 0, 3.6].map((mz) => (
              <mesh key={mz} position={[-2.02, 0.92, mz]}>
                <boxGeometry args={[0.1, 1.76, 0.1]} />
                <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.35} />
              </mesh>
            ))}
            {/* Front & rear triangular gable end-caps */}
            <mesh geometry={sawtoothGableGeom} position={[0, 0, d / 2 + 0.02]}>
              <meshStandardMaterial color={SLATE_STEEL} roughness={0.55} side={THREE.DoubleSide} />
            </mesh>
            <mesh geometry={sawtoothGableGeom} position={[0, 0, -d / 2 - 0.02]}>
              <meshStandardMaterial color={SLATE_STEEL} roughness={0.55} side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}

        {/* Rooftop Cylindrical Dust-Collector / Exhaust Duct */}
        <group position={[4.8, 1.15, -2.8]}>
          <mesh position={[0, 0.95, 0]} castShadow>
            <cylinderGeometry args={[0.68, 0.68, 2.1, 14]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.68} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.35, 0]} castShadow>
            <cylinderGeometry args={[0.68, 0.24, 0.65, 14]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.68} roughness={0.32} />
          </mesh>
          {/* Horizontal duct elbow */}
          <mesh position={[-1.05, 1.65, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.26, 0.26, 1.75, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.68} roughness={0.3} />
          </mesh>
          <mesh position={[-1.85, 0.75, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.26, 1.8, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.68} roughness={0.3} />
          </mesh>
        </group>

        {/* Bright Yellow Industrial Crane I-Beam Accent projecting over the yard */}
        <group position={[-sideX - 0.65, -1.15, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.2, 0.34, 0.24]} />
            <meshStandardMaterial color="#eab308" metalness={0.35} roughness={0.38} />
          </mesh>
          {/* Hoist trolley block */}
          <mesh position={[-0.65, -0.26, 0]}>
            <boxGeometry args={[0.42, 0.28, 0.34]} />
            <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.35} />
          </mesh>
        </group>
      </group>

      {/* Front workshop windows */}
      <ModernWindow position={[-6.25, 2.25, frontZ + 0.06]} width={3.6} height={2.8} mullions={2} />
      <ModernWindow position={[6.25, 2.25, frontZ + 0.06]} width={3.6} height={2.8} mullions={2} />

      {/* Industrial steel entrance canopy */}
      <mesh position={[0, 3.45, frontZ + 1.05]} castShadow>
        <boxGeometry args={[4.6, 0.2, 2.0]} />
        <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[0, 3.45, frontZ + 2.06]}>
        <boxGeometry args={[4.62, 0.2, 0.08]} />
        <meshStandardMaterial color="#eab308" roughness={0.4} />
      </mesh>

      {/* Huge Glass Roll-Up Workshop Garage Bay Door on the north side facade (facing Maker Yard) + Safety Bollards */}
      <group position={[-sideX - 0.08, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        {/* Heavy dark steel garage portal frame */}
        <mesh position={[0, 2.35, 0]} castShadow>
          <boxGeometry args={[5.4, 4.7, 0.24]} />
          <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.38} />
        </mesh>
        {/* Sectional glass roll-up garage panels */}
        {[0.85, 1.85, 2.85, 3.85].map((py) => (
          <group key={py} position={[0, py, 0.08]}>
            <mesh>
              <boxGeometry args={[4.9, 0.84, 0.1]} />
              <meshStandardMaterial
                color="#bae6fd"
                emissive="#38bdf8"
                emissiveIntensity={0.22}
                roughness={0.16}
                metalness={0.3}
              />
            </mesh>
            {/* Horizontal section seam */}
            <mesh position={[0, 0.44, 0.04]}>
              <boxGeometry args={[4.95, 0.08, 0.06]} />
              <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.35} />
            </mesh>
          </group>
        ))}
        {/* Vertical garage mullions */}
        {[-1.6, 0, 1.6].map((mx) => (
          <mesh key={mx} position={[mx, 2.35, 0.14]}>
            <boxGeometry args={[0.08, 4.4, 0.06]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.35} />
          </mesh>
        ))}
        {/* Yellow-and-black safety bollards flanking the garage bay */}
        <SafetyBollard position={[-3.05, 0, 0.65]} />
        <SafetyBollard position={[3.05, 0, 0.65]} />
      </group>

      {/* South-side & rear industrial clerestory windows */}
      <ModernWindow
        position={[sideX + 0.06, 4.4, 0]}
        rotationY={Math.PI / 2}
        width={7.4}
        height={2.1}
        mullions={3}
      />
      <ModernWindow
        position={[0, 4.4, -frontZ - 0.06]}
        rotationY={Math.PI}
        width={9.2}
        height={2.1}
        mullions={4}
      />

      {/* Clickable Front Workshop Entrance & WorldSign */}
      <HallEntrance
        sceneId="cc-tech-hall"
        frontZ={frontZ}
        signY={h + 0.55}
        accentColor={TERRACOTTA}
        subtitle="Electrical, Cyber & CNC Fab"
      />

      {/* ========== REALISTIC WORKING SURROUNDINGS: OUTDOOR MAKER / FABRICATION YARD ========== */}
      {/* North side of building: local [-12.0, 0, 0] -> world [33.5, 0, -18.0] */}
      <group position={[-12.0, 0, 0]}>
        {/* Concrete fabrication yard pad */}
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <boxGeometry args={[6.8, 0.06, 10.4]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.88} />
        </mesh>

        {/* 1. Corrugated Bright-Orange Shipping Container (5.5m × 2.5m × 2.5m) */}
        <group position={[-1.4, 0.06, -2.0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
            <boxGeometry args={[5.5, 2.5, 2.5]} />
            <meshStandardMaterial color={TERRACOTTA} roughness={0.52} metalness={0.28} />
          </mesh>
          {/* Corrugated vertical side ribs */}
          {[-2.2, -1.65, -1.1, -0.55, 0, 0.55, 1.1, 1.65, 2.2].map((rx) => (
            <mesh key={rx} position={[rx, 1.25, 1.27]}>
              <boxGeometry args={[0.14, 2.34, 0.06]} />
              <meshStandardMaterial color="#c2410c" roughness={0.5} metalness={0.3} />
            </mesh>
          ))}
          {/* Container double doors & steel lock bars on end */}
          <mesh position={[2.76, 1.25, 0]}>
            <boxGeometry args={[0.04, 2.32, 0.06]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          {[-0.45, 0.45].map((bz) => (
            <mesh key={bz} position={[2.79, 1.25, bz]}>
              <cylinderGeometry args={[0.025, 0.025, 2.2, 6]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.3} />
            </mesh>
          ))}
        </group>

        {/* 2. Steel Lumber & Pipe Storage Rack */}
        <group position={[1.45, 0.06, -3.3]}>
          {/* 3 Dark-steel A-frame uprights */}
          {[-1.5, 0, 1.5].map((rz) => (
            <group key={rz} position={[0, 0, rz]}>
              <mesh position={[0, 1.1, 0]} castShadow>
                <boxGeometry args={[0.14, 2.2, 0.14]} />
                <meshStandardMaterial color={SLATE_DARK} metalness={0.6} roughness={0.35} />
              </mesh>
              {[0.55, 1.25, 1.9].map((ay) => (
                <mesh key={ay} position={[0, ay, 0]}>
                  <boxGeometry args={[1.1, 0.08, 0.1]} />
                  <meshStandardMaterial color={SLATE_DARK} metalness={0.6} roughness={0.35} />
                </mesh>
              ))}
            </group>
          ))}
          {/* Stacked warm timber planks on lower & middle shelves */}
          {[0.66, 0.78].map((py, idx) => (
            <mesh key={`lumber-${idx}`} position={[0.15, py, 0]} castShadow>
              <boxGeometry args={[0.55, 0.1, 3.8]} />
              <meshStandardMaterial color={idx === 0 ? CEDAR_LIGHT : '#eab308'} roughness={0.78} />
            </mesh>
          ))}
          {/* Silver galvanized conduit pipes on upper shelf */}
          {[-0.22, 0, 0.22].map((px) => (
            <mesh key={`pipe-${px}`} position={[px, 1.38, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.06, 3.9, 10]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.24} />
            </mesh>
          ))}
        </group>

        {/* 3. Parked Campus Electric Utility Cart */}
        <ElectricUtilityCart position={[0.2, 0.06, 2.3]} rotationY={-0.35} />

        {/* 4. Green Pad-Mounted Electrical Transformer Box + Yellow Safety Bollards */}
        <group position={[1.95, 0.06, 4.1]}>
          <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.45, 1.44, 1.3]} />
            <meshStandardMaterial color="#15803d" roughness={0.55} metalness={0.25} />
          </mesh>
          {/* High-voltage yellow warning decal */}
          <mesh position={[0, 0.92, 0.67]}>
            <boxGeometry args={[0.42, 0.32, 0.02]} />
            <meshStandardMaterial color="#facc15" roughness={0.4} />
          </mesh>
          {/* 4 Protective yellow safety bollards */}
          {[
            [-1.05, -0.95],
            [1.05, -0.95],
            [-1.05, 0.95],
            [1.05, 0.95],
          ].map(([bx, bz], i) => (
            <SafetyBollard key={i} position={[bx, 0, bz]} />
          ))}
        </group>
      </group>
    </group>
  );
}

// ============================================================================
// 4. COASTAL COMMONS — Amphitheater Commons, Maritime Sail Arch & Shade Sails
// ============================================================================

/** Tensioned triangular shade sail rendered from 3 world/local vertices. */
function ShadeSailTriangle({
  p1,
  p2,
  p3,
  color,
}: {
  p1: [number, number, number];
  p2: [number, number, number];
  p3: [number, number, number];
  color: string;
}) {
  const geom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const verts = new Float32Array([...p1, ...p2, ...p3]);
    g.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    g.computeVertexNormals();
    return g;
  }, [p1, p2, p3]);

  useEffect(() => () => geom.dispose(), [geom]);

  return (
    <mesh geometry={geom} castShadow receiveShadow>
      <meshStandardMaterial
        color={color}
        roughness={0.62}
        metalness={0.05}
        side={THREE.DoubleSide}
        transparent
        opacity={0.94}
      />
    </mesh>
  );
}

/** Curved quadrant stepped timber-and-concrete amphitheater bench arc. */
function QuadrantBenchArc({ startAngle }: { startAngle: number }) {
  const segments = 6;
  const arcSpan = Math.PI / 2 - 0.42; // leaves generous N/S/E/W walk-through openings!
  const stepAngle = arcSpan / segments;

  return (
    <group>
      {Array.from({ length: segments }, (_, i) => {
        const a = startAngle + 0.21 + (i + 0.5) * stepAngle;
        const r = 5.95;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        const rotY = -a + Math.PI / 2;
        return (
          <group key={i} position={[x, 0, z]} rotation={[0, rotY, 0]}>
            {/* Low concrete base */}
            <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.18, 0.4, 0.72]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
            </mesh>
            {/* Warm teak timber seat top */}
            <mesh position={[0, 0.43, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.22, 0.08, 0.78]} />
              <meshStandardMaterial color={CEDAR_LIGHT} roughness={0.66} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export function CoastalCommons() {
  const grassTex = useRepeatingTexture('./textures/grass.jpg', [3, 3]);
  const compassStarRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!compassStarRef.current) return;
    compassStarRef.current.rotation.y = clock.getElapsedTime() * 0.42;
  });

  // 4 Angled shade-sail masts in the 4 diagonal quadrants (leaving N/S/E/W wide open!)
  const masts = useMemo<
    { base: [number, number, number]; top: [number, number, number]; leanX: number; leanZ: number }[]
  >(
    () => [
      { base: [-5.25, 0, -5.25], top: [-5.7, 5.85, -5.7], leanX: -0.08, leanZ: 0.08 }, // NW
      { base: [5.25, 0, -5.25], top: [5.7, 5.25, -5.7], leanX: -0.08, leanZ: -0.08 }, // NE
      { base: [5.25, 0, 5.25], top: [5.7, 5.75, 5.7], leanX: 0.08, leanZ: -0.08 }, // SE
      { base: [-5.25, 0, 5.25], top: [-5.7, 5.15, 5.7], leanX: 0.08, leanZ: 0.08 }, // SW
    ],
    []
  );

  // Decorative coastal boulders & wildflowers on the center island (r = 3.6m)
  const boulders = useMemo<[number, number, number, number][]>(
    () => [
      [-2.1, 0.42, 1.3, 0.58],
      [2.2, 0.36, -1.1, 0.52],
      [-1.5, 0.32, -2.0, 0.44],
      [1.7, 0.34, 1.8, 0.48],
      [0.4, 0.28, -2.4, 0.38],
    ],
    []
  );

  const wildflowers = useMemo<[number, number, string][]>(
    () => [
      [-2.5, -0.4, AMBER],
      [-2.2, 0.6, '#38bdf8'],
      [-1.2, 2.3, CORAL],
      [0.8, 2.5, AMBER],
      [2.4, 0.7, '#a855f7'],
      [2.1, -1.8, AMBER],
      [-0.7, -2.5, '#38bdf8'],
      [-2.4, -1.5, CORAL],
      [1.4, -2.2, '#f472b6'],
      [-1.7, 1.8, AMBER],
    ],
    []
  );

  return (
    <group position={[0, 0, -5.0]}>
      {/* Broad circular sandstone plaza apron (r = 8.2m) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
        <circleGeometry args={[8.2, 48]} />
        <meshStandardMaterial color="#e7dfd1" roughness={0.84} />
      </mesh>
      {/* Coastal teal inlay accent ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.036, 0]}>
        <ringGeometry args={[7.65, 8.0, 48]} />
        <meshStandardMaterial color={TEAL} roughness={0.5} />
      </mesh>
      {/* Subtle inner sandstone compass ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
        <ringGeometry args={[3.72, 4.05, 40]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.72} />
      </mesh>

      {/* 4 Curved Stepped Timber-and-Concrete Study Bench Arcs (openings at N/S/E/W) */}
      <QuadrantBenchArc startAngle={0} />
      <QuadrantBenchArc startAngle={Math.PI / 2} />
      <QuadrantBenchArc startAngle={Math.PI} />
      <QuadrantBenchArc startAngle={(3 * Math.PI) / 2} />

      {/* Center Circular Native Coastal Grass & Wildflower Island (r = 3.6m) */}
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.62, 3.74, 0.32, 36]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.33, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[3.45, 36]} />
        <meshStandardMaterial map={grassTex} roughness={0.92} />
      </mesh>

      {/* Smooth coastal boulders */}
      {boulders.map(([bx, by, bz, s], i) => (
        <mesh key={`rock-${i}`} position={[bx, by, bz]} scale={[s * 1.25, s * 0.72, s]} castShadow receiveShadow>
          <dodecahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#94a3b8' : '#cbd5e1'} roughness={0.85} />
        </mesh>
      ))}

      {/* Native coastal grass tufts & wildflower clusters */}
      {wildflowers.map(([fx, fz, color], i) => (
        <group key={`wf-${i}`} position={[fx, 0.34, fz]}>
          <mesh position={[0, 0.16, 0]}>
            <coneGeometry args={[0.24, 0.34, 6]} />
            <meshStandardMaterial color="#4d7c0f" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.34, 0]}>
            <sphereGeometry args={[0.1, 7, 7]} />
            <meshStandardMaterial color={color} roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Sculptural Centerpiece: Stainless-Steel & Teak Maritime Sail Arch / Compass Sculpture (4.8m tall) */}
      <group position={[0, 0.33, 0]}>
        {/* Brushed-steel compass rose base */}
        <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.35, 1.5, 0.24, 24]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.3} />
        </mesh>
        {/* 4 Brass cardinal compass points */}
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, i) => (
          <mesh
            key={i}
            position={[Math.sin(ang) * 1.15, 0.26, Math.cos(ang) * 1.15]}
            rotation={[0, ang, 0]}
          >
            <boxGeometry args={[0.14, 0.06, 0.45]} />
            <meshStandardMaterial color="#eab308" metalness={0.78} roughness={0.22} />
          </mesh>
        ))}

        {/* Sweeping Twin Maritime Sail Arch Ribs rising to 4.47m above island (= 4.8m total) */}
        {[-1, 1].map((side) => (
          <group key={side}>
            {/* Lower rising stainless-steel sail rib */}
            <mesh
              position={[side * 0.92, 1.25, 0]}
              rotation={[0, 0, side * 0.22]}
              castShadow
            >
              <boxGeometry args={[0.24, 2.35, 0.42]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.82} roughness={0.2} />
            </mesh>
            {/* Upper inward-curving teak & steel sail wing meeting at apex */}
            <mesh
              position={[side * 0.56, 3.22, 0]}
              rotation={[0, 0, -side * 0.34]}
              castShadow
            >
              <boxGeometry args={[0.22, 2.35, 0.36]} />
              <meshStandardMaterial color={CEDAR_LIGHT} roughness={0.55} />
            </mesh>
            {/* Sleek stainless outer edge trim */}
            <mesh
              position={[side * 0.65, 3.25, 0]}
              rotation={[0, 0, -side * 0.34]}
            >
              <boxGeometry args={[0.08, 2.4, 0.4]} />
              <meshStandardMaterial color="#f8fafc" metalness={0.85} roughness={0.18} />
            </mesh>
          </group>
        ))}

        {/* Apex finial */}
        <mesh position={[0, 4.35, 0]} castShadow>
          <octahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial color="#eab308" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Gently rotating suspended brass compass ring & nautical star */}
        <group ref={compassStarRef} position={[0, 2.3, 0]}>
          <mesh>
            <torusGeometry args={[0.68, 0.045, 10, 28]} />
            <meshStandardMaterial color="#eab308" metalness={0.82} roughness={0.22} />
          </mesh>
          <mesh>
            <octahedronGeometry args={[0.3, 0]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#0891b2"
              emissiveIntensity={0.45}
              metalness={0.5}
              roughness={0.2}
            />
          </mesh>
        </group>
      </group>

      {/* 4 Angled Dark-Steel Masts */}
      {masts.map((m, i) => (
        <group key={`mast-${i}`} position={m.base}>
          <mesh position={[0, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.28, 0.4, 10]} />
            <meshStandardMaterial color="#475569" roughness={0.75} />
          </mesh>
          <mesh position={[0, 2.9, 0]} rotation={[m.leanX, 0, m.leanZ]} castShadow>
            <cylinderGeometry args={[0.09, 0.14, 5.8, 10]} />
            <meshStandardMaterial color={SLATE_DARK} metalness={0.6} roughness={0.35} />
          </mesh>
        </group>
      ))}

      {/* 3 Overhead Tensioned Triangular Shade Sails anchored cleanly to the 4 steel masts */}
      <ShadeSailTriangle
        p1={masts[0].top}
        p2={masts[1].top}
        p3={[masts[3].top[0], masts[3].top[1] - 0.15, masts[3].top[2]]}
        color={TEAL}
      />
      <ShadeSailTriangle
        p1={[masts[1].top[0], masts[1].top[1] - 0.35, masts[1].top[2]]}
        p2={masts[2].top}
        p3={[masts[0].top[0], masts[0].top[1] - 0.45, masts[0].top[2]]}
        color={AMBER}
      />
      <ShadeSailTriangle
        p1={[masts[2].top[0], masts[2].top[1] - 0.35, masts[2].top[2]]}
        p2={[masts[3].top[0], masts[3].top[1] + 0.15, masts[3].top[2]]}
        p3={[masts[1].top[0], masts[1].top[1] - 0.7, masts[1].top[2]]}
        color="#f8fafc"
      />
    </group>
  );
}
