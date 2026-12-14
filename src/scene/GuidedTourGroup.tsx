import { useEffect, useMemo, useRef, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { TOUR_START_POS, TOUR_STOPS } from '../data/tour';
import { useGameStore } from '../store/gameStore';
import { hudBus } from '../ui/hudBus';
import { WorldSign } from '../ui/WorldSign';
import { NearHtml } from './cc/NearHtml';

const NPC_MODEL_URL = './models/npc-base.glb';

interface Appearance {
  skinColor: string;
  outfitColor: string;
  pantsColor: string;
  hairColor: string;
  accentColor: string;
  hasGlasses?: boolean;
}

const SAM_LOOK: Appearance = {
  skinColor: '#f1c27d',
  outfitColor: '#f59e0b', // bright gold/amber tour polo
  pantsColor: '#1e293b',
  hairColor: '#451a03',
  accentColor: '#b45309',
  hasGlasses: false,
};

const TOUR_MATES: Array<{
  id: string;
  look: Appearance;
  /** Offset in Sam's local frame while walking: [right, back] */
  walkOffset: [number, number];
  /** Offset in semicircle around Sam when stopped: [angleOffset, dist] */
  semiAngle: number;
  semiDist: number;
  bobPhase: number;
}> = [
  {
    id: 'mate-1',
    look: {
      skinColor: '#8d5524',
      outfitColor: '#2563eb',
      pantsColor: '#334155',
      hairColor: '#18181b',
      accentColor: '#60a5fa',
      hasGlasses: true,
    },
    walkOffset: [-1.15, 1.55],
    semiAngle: -0.78,
    semiDist: 1.75,
    bobPhase: 0.4,
  },
  {
    id: 'mate-2',
    look: {
      skinColor: '#ffdbac',
      outfitColor: '#059669',
      pantsColor: '#1f2937',
      hairColor: '#92400e',
      accentColor: '#34d399',
      hasGlasses: false,
    },
    walkOffset: [1.15, 1.75],
    semiAngle: 0.78,
    semiDist: 1.75,
    bobPhase: 1.9,
  },
  {
    id: 'mate-3',
    look: {
      skinColor: '#c68642',
      outfitColor: '#9333ea',
      pantsColor: '#27272a',
      hairColor: '#0f172a',
      accentColor: '#c084fc',
      hasGlasses: false,
    },
    walkOffset: [0.05, 2.55],
    semiAngle: 0.0,
    semiDist: 2.15,
    bobPhase: 3.3,
  },
];

function ClonedNpcBody({ look }: { look: Appearance }) {
  const { scene } = useGLTF(NPC_MODEL_URL);

  const { clonedScene, clonedMaterials } = useMemo(() => {
    const clone = scene.clone(true);
    const createdMaterials: THREE.Material[] = [];

    const colorMap: Record<string, string> = {
      Skin: look.skinColor,
      Outfit: look.outfitColor,
      Pants: look.pantsColor,
      Hair: look.hairColor,
      Accent: look.accentColor,
    };

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        if (mesh.name.toLowerCase().includes('glasses')) {
          mesh.visible = Boolean(look.hasGlasses);
        }

        const applyRecolor = (mat: THREE.Material): THREE.Material => {
          const matClone = mat.clone();
          createdMaterials.push(matClone);
          const matchedKey = Object.keys(colorMap).find(
            (key) => matClone.name === key || matClone.name.startsWith(`${key}.`)
          );
          if (matchedKey && 'color' in matClone) {
            (matClone as THREE.MeshStandardMaterial).color.set(colorMap[matchedKey]);
          }
          return matClone;
        };

        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map(applyRecolor);
        } else if (mesh.material) {
          mesh.material = applyRecolor(mesh.material);
        }
      }
    });

    return { clonedScene: clone, clonedMaterials: createdMaterials };
  }, [
    scene,
    look.skinColor,
    look.outfitColor,
    look.pantsColor,
    look.hairColor,
    look.accentColor,
    look.hasGlasses,
  ]);

  useEffect(() => {
    return () => {
      clonedMaterials.forEach((m) => m.dispose());
    };
  }, [clonedMaterials]);

  return <primitive object={clonedScene} />;
}

/** Small triangular Maplewood pennant flag held by Sam. */
function MaplewoodPennant({ flagRef }: { flagRef: React.RefObject<THREE.Group | null> }) {
  const flagGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.19);
    shape.lineTo(0.54, 0.0);
    shape.lineTo(0, -0.19);
    shape.closePath();
    return new THREE.ShapeGeometry(shape);
  }, []);

  useEffect(() => {
    return () => {
      flagGeo.dispose();
    };
  }, [flagGeo]);

  return (
    <group ref={flagRef} position={[0.34, 1.08, 0.18]} rotation={[0.08, 0, -0.12]}>
      {/* Wooden pennant dowel */}
      <mesh position={[0, 0.58, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.02, 1.38, 8]} />
        <meshStandardMaterial color="#78350f" roughness={0.75} />
      </mesh>
      {/* Brass finial */}
      <mesh position={[0, 1.29, 0]}>
        <sphereGeometry args={[0.036, 10, 10]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.5} roughness={0.3} />
      </mesh>
      {/* Crimson & gold triangular pennant */}
      <mesh position={[0.01, 1.05, 0]} geometry={flagGeo} castShadow>
        <meshStandardMaterial
          color="#b91c1c"
          emissive="#7f1d1d"
          emissiveIntensity={0.22}
          roughness={0.55}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Gold trim strip along hoist */}
      <mesh position={[0.04, 1.05, 0.004]}>
        <planeGeometry args={[0.055, 0.34]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function lerpAngle(current: number, target: number, alpha: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

export function GuidedTourGroup() {
  const tourActive = useGameStore((s) => s.tourActive);
  const tourStopIndex = useGameStore((s) => s.tourStopIndex);
  const tourPhase = useGameStore((s) => s.tourPhase);
  const lastScene = useGameStore((s) => s.lastScene);
  const startTour = useGameStore((s) => s.startTour);
  const setTourPhase = useGameStore((s) => s.setTourPhase);

  const [hovered, setHovered] = useState(false);
  const [waitingForPlayer, setWaitingForPlayer] = useState(false);
  const waitingRef = useRef(false);

  const stop = TOUR_STOPS[Math.min(Math.max(0, tourStopIndex), TOUR_STOPS.length - 1)];

  // Compute Sam's initial spawn position on mount
  const initialPos = useMemo<[number, number, number]>(() => {
    if (!tourActive) return [...TOUR_START_POS];
    if (tourPhase === 'arrived' || tourPhase === 'post-exit' || tourPhase === 'complete') {
      return [...stop.guidePos];
    }
    // Walking phase: check if we just exited a building on the tour
    if (lastScene) {
      const prevStop = TOUR_STOPS.find((s) => s.sceneId === lastScene);
      if (prevStop) return [...prevStop.guidePos];
    }
    if (tourStopIndex === 0) return [...TOUR_START_POS];
    if (stop.waypointsFromPrev.length > 0) {
      const [wx, wz] = stop.waypointsFromPrev[0];
      return [wx, 0, wz];
    }
    return [...TOUR_START_POS];
    // Intentionally only computed on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mutable animation refs (no React re-renders at 60fps)
  const samGroupRef = useRef<THREE.Group>(null);
  const samBodyRef = useRef<THREE.Group>(null);
  const flagRef = useRef<THREE.Group>(null);
  const beaconDiamondRef = useRef<THREE.Mesh>(null);
  const beaconRingRef = useRef<THREE.Mesh>(null);

  const samPosRef = useRef(new THREE.Vector3(initialPos[0], 0, initialPos[2]));
  const samYawRef = useRef(0);
  const waypointIdxRef = useRef(0);
  const arrivedFiredForStopRef = useRef<number | null>(null);

  const mateGroupRefs = useRef<Array<THREE.Group | null>>([null, null, null]);
  const mateBodyRefs = useRef<Array<THREE.Group | null>>([null, null, null]);
  const matePositionsRef = useRef<THREE.Vector3[]>(
    TOUR_MATES.map(
      (m) => new THREE.Vector3(initialPos[0] + m.walkOffset[0], 0, initialPos[2] + m.walkOffset[1])
    )
  );
  const mateYawsRef = useRef<number[]>([0, 0, 0]);

  // Reset waypoint tracker whenever stop index or tourActive changes
  useEffect(() => {
    waypointIdxRef.current = 0;
    arrivedFiredForStopRef.current = null;
    if (waitingRef.current) {
      waitingRef.current = false;
      setWaitingForPlayer(false);
    }

    if (!tourActive) {
      hudBus.beaconActive = false;
      hudBus.tourFocusTarget = null;
    } else if (tourPhase === 'arrived' || tourPhase === 'post-exit' || tourPhase === 'complete') {
      samPosRef.current.set(stop.guidePos[0], 0, stop.guidePos[2]);
    }
  }, [tourActive, tourStopIndex, tourPhase, stop.guidePos]);

  // Cursor management
  useEffect(() => {
    if (hovered) document.body.style.cursor = 'pointer';
    return () => {
      if (hovered) document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  // Clean up hudBus on unmount
  useEffect(() => {
    return () => {
      hudBus.beaconActive = false;
      hudBus.tourFocusTarget = null;
    };
  }, []);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();
    const samPos = samPosRef.current;

    let samMoving = false;
    let isWaiting = false;

    if (!tourActive) {
      // Idle welcome near front gate
      hudBus.beaconActive = false;
      hudBus.tourFocusTarget = null;

      samPos.x = THREE.MathUtils.lerp(samPos.x, TOUR_START_POS[0], 1 - Math.exp(-delta * 4));
      samPos.z = THREE.MathUtils.lerp(samPos.z, TOUR_START_POS[2], 1 - Math.exp(-delta * 4));

      // Gently turn toward the player if they are nearby, else face south (+Z)
      const dxP = hudBus.playerX - samPos.x;
      const dzP = hudBus.playerZ - samPos.z;
      const desiredYaw = Math.hypot(dxP, dzP) < 12 ? Math.atan2(dxP, dzP) : 0;
      samYawRef.current = lerpAngle(samYawRef.current, desiredYaw, 1 - Math.exp(-delta * 4.5));
    } else if (tourPhase === 'walking') {
      hudBus.tourFocusTarget = null;

      const goalX = stop.guidePos[0];
      const goalZ = stop.guidePos[2];
      const waypoints = stop.waypointsFromPrev;
      const totalPts = waypoints.length + 1;
      const wpIdx = Math.min(waypointIdxRef.current, totalPts - 1);
      const [tx, tz] = wpIdx < waypoints.length ? waypoints[wpIdx] : [goalX, goalZ];

      const dx = tx - samPos.x;
      const dz = tz - samPos.z;
      const distToWp = Math.hypot(dx, dz);
      const distSamToGoal = Math.hypot(goalX - samPos.x, goalZ - samPos.z);
      const distPlayerToSam = Math.hypot(hudBus.playerX - samPos.x, hudBus.playerZ - samPos.z);
      const distPlayerToGoal = Math.hypot(hudBus.playerX - goalX, hudBus.playerZ - goalZ);

      // Advance intermediate waypoints
      if (wpIdx < waypoints.length && distToWp < 0.75) {
        waypointIdxRef.current = wpIdx + 1;
      }

      // Pace matching
      let speed = 4.8;
      if (distPlayerToGoal < 5.0) {
        speed = 7.2;
      } else if (distPlayerToSam > 10.0 && distSamToGoal > 0.85) {
        speed = 0;
        isWaiting = true;
      } else if (distPlayerToSam > 7.5 && distSamToGoal > 0.85) {
        speed = 2.6;
      }

      if (distSamToGoal > 0.45 && speed > 0 && distToWp > 0.05) {
        const step = Math.min(distToWp, speed * delta);
        samPos.x += (dx / distToWp) * step;
        samPos.z += (dz / distToWp) * step;
        const moveYaw = Math.atan2(dx, dz);
        samYawRef.current = lerpAngle(samYawRef.current, moveYaw, 1 - Math.exp(-delta * 8));
        samMoving = true;
      } else {
        // Turn toward player while waiting at goal or waiting for player to catch up
        const toPlayerYaw = Math.atan2(hudBus.playerX - samPos.x, hudBus.playerZ - samPos.z);
        samYawRef.current = lerpAngle(samYawRef.current, toPlayerYaw, 1 - Math.exp(-delta * 6));
      }

      // Publish live compass beacon pointing to Sam
      hudBus.beaconActive = true;
      hudBus.beaconX = samPos.x;
      hudBus.beaconZ = samPos.z;
      hudBus.beaconLabel = stop.title;
      hudBus.beaconColor = '#f5b84a';

      // Arrival trigger: Sam reached guidePos AND player is within 6.5m of guidePos
      if (
        distSamToGoal < 0.75 &&
        distPlayerToGoal <= 6.5 &&
        arrivedFiredForStopRef.current !== tourStopIndex
      ) {
        arrivedFiredForStopRef.current = tourStopIndex;
        setTourPhase('arrived');
      }
    } else if (tourPhase === 'arrived' || tourPhase === 'post-exit' || tourPhase === 'complete') {
      const gx = stop.guidePos[0];
      const gz = stop.guidePos[2];
      samPos.x = THREE.MathUtils.lerp(samPos.x, gx, 1 - Math.exp(-delta * 6));
      samPos.z = THREE.MathUtils.lerp(samPos.z, gz, 1 - Math.exp(-delta * 6));

      const toPlayerYaw = Math.atan2(hudBus.playerX - samPos.x, hudBus.playerZ - samPos.z);
      samYawRef.current = lerpAngle(samYawRef.current, toPlayerYaw, 1 - Math.exp(-delta * 6));

      hudBus.tourFocusTarget = [gx, 1.55, gz];
      hudBus.beaconActive = true;
      hudBus.beaconX = gx;
      hudBus.beaconZ = gz;
      hudBus.beaconLabel = stop.title;
      hudBus.beaconColor = '#f5b84a';
    } else {
      hudBus.tourFocusTarget = null;
    }

    // Update "Wait up!" UI badge only on state transition
    if (isWaiting !== waitingRef.current) {
      waitingRef.current = isWaiting;
      setWaitingForPlayer(isWaiting);
    }

    // Apply Sam's transform & bob/wave animations
    if (samGroupRef.current) {
      samGroupRef.current.position.set(samPos.x, 0, samPos.z);
      samGroupRef.current.rotation.y = samYawRef.current;
    }
    if (samBodyRef.current) {
      if (samMoving) {
        samBodyRef.current.position.y = Math.abs(Math.sin(t * 9.5)) * 0.085;
        samBodyRef.current.rotation.z = Math.sin(t * 9.5) * 0.035;
        samBodyRef.current.scale.set(1, 1, 1);
      } else {
        const breathe = 1 + Math.sin(t * 2.2) * 0.012;
        samBodyRef.current.scale.set(1, breathe, 1);
        samBodyRef.current.position.y = THREE.MathUtils.lerp(
          samBodyRef.current.position.y,
          Math.sin(t * 1.5) * 0.012,
          delta * 8
        );
        samBodyRef.current.rotation.z = THREE.MathUtils.lerp(
          samBodyRef.current.rotation.z,
          isWaiting ? Math.sin(t * 6.5) * 0.05 : 0,
          delta * 8
        );
      }
    }
    if (flagRef.current) {
      // Gentle pennant sway, extra enthusiastic wave when waiting for player!
      flagRef.current.rotation.z =
        -0.12 + Math.sin(t * (isWaiting ? 8.5 : samMoving ? 6.0 : 2.4)) * (isWaiting ? 0.24 : 0.06);
    }

    // Animate beacon visuals above Sam
    if (beaconDiamondRef.current) {
      beaconDiamondRef.current.position.y = 3.05 + Math.sin(t * 3.4) * 0.16;
      beaconDiamondRef.current.rotation.y = t * 1.8;
    }
    if (beaconRingRef.current) {
      const pulse = 1 + Math.sin(t * 3.0) * 0.08;
      beaconRingRef.current.scale.set(pulse, pulse, 1);
    }

    // Update 3 tour-group students smoothly
    const forwardX = Math.sin(samYawRef.current);
    const forwardZ = Math.cos(samYawRef.current);
    const rightX = Math.cos(samYawRef.current);
    const rightZ = -Math.sin(samYawRef.current);

    for (let i = 0; i < TOUR_MATES.length; i++) {
      const mate = TOUR_MATES[i];
      const pos = matePositionsRef.current[i];

      let targetX: number;
      let targetZ: number;
      let faceSam = false;

      if (!tourActive || tourPhase === 'arrived' || tourPhase === 'post-exit' || tourPhase === 'complete') {
        // Semicircle slightly behind Sam, facing Sam
        const baseAngle = samYawRef.current + Math.PI + mate.semiAngle;
        targetX = samPos.x + Math.sin(baseAngle) * mate.semiDist;
        targetZ = samPos.z + Math.cos(baseAngle) * mate.semiDist;
        faceSam = true;
      } else {
        // Cozy cluster trailing behind Sam
        targetX = samPos.x + rightX * mate.walkOffset[0] - forwardX * mate.walkOffset[1];
        targetZ = samPos.z + rightZ * mate.walkOffset[0] - forwardZ * mate.walkOffset[1];
      }

      const mdx = targetX - pos.x;
      const mdz = targetZ - pos.z;
      const mDist = Math.hypot(mdx, mdz);
      const mateMoving = mDist > 0.18;

      if (mDist > 0.02) {
        const followSpeed = Math.min(mDist * 3.4, 6.2);
        const step = Math.min(mDist, followSpeed * delta);
        pos.x += (mdx / mDist) * step;
        pos.z += (mdz / mDist) * step;
      }

      const desiredMateYaw =
        mateMoving && !faceSam
          ? Math.atan2(mdx, mdz)
          : Math.atan2(samPos.x - pos.x, samPos.z - pos.z);
      mateYawsRef.current[i] = lerpAngle(
        mateYawsRef.current[i],
        desiredMateYaw,
        1 - Math.exp(-delta * 6.5)
      );

      const group = mateGroupRefs.current[i];
      if (group) {
        group.position.set(pos.x, 0, pos.z);
        group.rotation.y = mateYawsRef.current[i];
      }

      const body = mateBodyRefs.current[i];
      if (body) {
        if (mateMoving) {
          body.position.y = Math.abs(Math.sin(t * 9.0 + mate.bobPhase)) * 0.075;
          body.rotation.z = Math.sin(t * 9.0 + mate.bobPhase) * 0.03;
          body.scale.set(1, 1, 1);
        } else {
          const breathe = 1 + Math.sin(t * 2.0 + mate.bobPhase) * 0.011;
          body.scale.set(1, breathe, 1);
          body.position.y = THREE.MathUtils.lerp(
            body.position.y,
            Math.sin(t * 1.3 + mate.bobPhase) * 0.01,
            delta * 8
          );
          body.rotation.z = THREE.MathUtils.lerp(body.rotation.z, 0, delta * 8);
        }
      }
    }
  });

  const handleClickSam = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!tourActive) {
      startTour(false);
    }
  };

  const signSubtitle = !tourActive
    ? 'Click or press E to join tour'
    : waitingForPlayer
      ? 'Wait up! Come follow me!'
      : tourPhase === 'walking'
        ? `Heading to ${stop.title}`
        : `Stop ${stop.stopNumber} of ${TOUR_STOPS.length}`;

  return (
    <group>
      {/* Sam the Tour Guide */}
      <group ref={samGroupRef} position={initialPos}>
        <group ref={samBodyRef}>
          <ClonedNpcBody look={SAM_LOOK} />
          <MaplewoodPennant flagRef={flagRef} />
        </group>

        {/* Click hitbox */}
        <mesh
          position={[0, 0.95, 0]}
          onClick={handleClickSam}
          onPointerOver={(e) => {
            e.stopPropagation();
            if (!tourActive) setHovered(true);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHovered(false);
          }}
        >
          <cylinderGeometry args={[0.62, 0.62, 1.95, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {/* Golden floor beacon ring */}
        <mesh ref={beaconRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <ringGeometry args={[0.62, 0.88, 32]} />
          <meshBasicMaterial
            color={hovered ? '#fde047' : '#f5b84a'}
            transparent
            opacity={tourActive ? 0.78 : hovered ? 0.88 : 0.52}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Active Tour Visual Beacon: tall translucent golden light pillar + floating diamond */}
        {tourActive && (
          <>
            <mesh position={[0, 6.2, 0]}>
              <cylinderGeometry args={[0.22, 0.52, 12.4, 16, 1, true]} />
              <meshBasicMaterial
                color="#f5b84a"
                transparent
                opacity={0.14}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
            <mesh ref={beaconDiamondRef} position={[0, 3.05, 0]}>
              <octahedronGeometry args={[0.24, 0]} />
              <meshStandardMaterial
                color="#fde047"
                emissive="#f59e0b"
                emissiveIntensity={0.85}
                roughness={0.25}
              />
            </mesh>
          </>
        )}

        {/* WorldSign above Sam */}
        <NearHtml position={[0, 2.35, 0]} maxDistance={48} distanceFactor={11}>
          <WorldSign
            size="sm"
            tone="uni"
            icon="🚩"
            title="Sam · Campus Tour Guide"
            subtitle={signSubtitle}
            hovered={hovered}
          />
        </NearHtml>
      </group>

      {/* 3 Tour-Group Students */}
      {TOUR_MATES.map((mate, idx) => (
        <group
          key={mate.id}
          ref={(el) => {
            mateGroupRefs.current[idx] = el;
          }}
          position={[
            initialPos[0] + mate.walkOffset[0],
            0,
            initialPos[2] + mate.walkOffset[1],
          ]}
        >
          <group
            ref={(el) => {
              mateBodyRefs.current[idx] = el;
            }}
          >
            <ClonedNpcBody look={mate.look} />
          </group>
        </group>
      ))}
    </group>
  );
}
