import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { TOUR_START_POS, TOUR_STOPS } from '../data/tour';
import { useGameStore } from '../store/gameStore';
import { hudBus } from '../ui/hudBus';
import { WorldSign } from '../ui/WorldSign';
import { CastCharacter } from './CastCharacter';
import { NearHtml } from './cc/NearHtml';

const TOUR_MATES: Array<{
  id: string;
  model: 'ped_kid_a' | 'ped_adult_a' | 'ped_adult_c';
  outfitTint: string;
  /** Offset in Sam's local frame while walking: [right, back] */
  walkOffset: [number, number];
  /** Offset in semicircle around Sam when stopped: [angleOffset, dist] */
  semiAngle: number;
  semiDist: number;
  bobPhase: number;
}> = [
  {
    id: 'mate-1',
    model: 'ped_kid_a',
    outfitTint: '#2563eb',
    walkOffset: [-1.15, 1.55],
    semiAngle: -0.78,
    semiDist: 1.75,
    bobPhase: 0.4,
  },
  {
    id: 'mate-2',
    model: 'ped_adult_a',
    outfitTint: '#059669',
    walkOffset: [1.15, 1.75],
    semiAngle: 0.78,
    semiDist: 1.75,
    bobPhase: 1.9,
  },
  {
    id: 'mate-3',
    model: 'ped_adult_c',
    outfitTint: '#9333ea',
    walkOffset: [0.05, 2.55],
    semiAngle: 0.0,
    semiDist: 2.15,
    bobPhase: 3.3,
  },
];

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
  const tourCampus = useGameStore((s) => s.tourCampus);
  const tourStopIndex = useGameStore((s) => s.tourStopIndex);
  const tourPhase = useGameStore((s) => s.tourPhase);
  const lastScene = useGameStore((s) => s.lastScene);
  const startTour = useGameStore((s) => s.startTour);
  const setTourPhase = useGameStore((s) => s.setTourPhase);

  const isUniTourActive = tourActive && tourCampus === 'university';

  const [hovered, setHovered] = useState(false);
  const [waitingForPlayer, setWaitingForPlayer] = useState(false);
  const waitingRef = useRef(false);
  const [isMoving, setIsMoving] = useState(false);
  const isMovingRef = useRef(false);

  const stop = TOUR_STOPS[Math.min(Math.max(0, tourStopIndex), TOUR_STOPS.length - 1)];

  // Compute Sam's initial spawn position on mount
  const initialPos = useMemo<[number, number, number]>(() => {
    if (!isUniTourActive || tourPhase === 'meet-guide' || tourPhase === 'opening') {
      return [...TOUR_START_POS];
    }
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
  const meetTriggeredRef = useRef(false);

  const mateGroupRefs = useRef<Array<THREE.Group | null>>([null, null, null]);
  const matePositionsRef = useRef<THREE.Vector3[]>(
    TOUR_MATES.map(
      (m) => new THREE.Vector3(initialPos[0] + m.walkOffset[0], 0, initialPos[2] + m.walkOffset[1])
    )
  );
  const mateYawsRef = useRef<number[]>([0, 0, 0]);

  // Reset waypoint tracker whenever stop index or tour state changes
  useEffect(() => {
    waypointIdxRef.current = 0;
    arrivedFiredForStopRef.current = null;
    if (tourPhase !== 'meet-guide') {
      meetTriggeredRef.current = false;
    }
    if (waitingRef.current) {
      waitingRef.current = false;
      setWaitingForPlayer(false);
    }

    if (!isUniTourActive) {
      hudBus.beaconActive = false;
      hudBus.tourFocusTarget = null;
    } else if (tourPhase === 'meet-guide' || tourPhase === 'opening') {
      samPosRef.current.set(TOUR_START_POS[0], 0, TOUR_START_POS[2]);
    } else if (tourPhase === 'arrived' || tourPhase === 'post-exit' || tourPhase === 'complete') {
      samPosRef.current.set(stop.guidePos[0], 0, stop.guidePos[2]);
    }
  }, [isUniTourActive, tourStopIndex, tourPhase, stop.guidePos]);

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
    let isGreeting = false;

    if (!isUniTourActive) {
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
    } else if (tourPhase === 'meet-guide') {
      // Sam & group wait by the Main Gate, waving toward the shuttle bus / arriving player
      isGreeting = true;
      hudBus.tourFocusTarget = null;

      samPos.x = THREE.MathUtils.lerp(samPos.x, TOUR_START_POS[0], 1 - Math.exp(-delta * 6));
      samPos.z = THREE.MathUtils.lerp(samPos.z, TOUR_START_POS[2], 1 - Math.exp(-delta * 6));

      const dxP = hudBus.playerX - samPos.x;
      const dzP = hudBus.playerZ - samPos.z;
      const distPlayerToStart = Math.hypot(
        hudBus.playerX - TOUR_START_POS[0],
        hudBus.playerZ - TOUR_START_POS[2]
      );
      const desiredYaw = distPlayerToStart < 28 ? Math.atan2(dxP, dzP) : 0;
      samYawRef.current = lerpAngle(samYawRef.current, desiredYaw, 1 - Math.exp(-delta * 5.5));

      hudBus.beaconActive = true;
      hudBus.beaconX = TOUR_START_POS[0];
      hudBus.beaconZ = TOUR_START_POS[2];
      hudBus.beaconLabel = 'Meet Sam & the Tour Group';
      hudBus.beaconColor = '#f5b84a';

      if (distPlayerToStart <= 5.2 && !meetTriggeredRef.current) {
        meetTriggeredRef.current = true;
        setTourPhase('opening');
      }
    } else if (tourPhase === 'opening') {
      // Sam welcomes the player at TOUR_START_POS with camera locked on Sam
      samPos.x = THREE.MathUtils.lerp(samPos.x, TOUR_START_POS[0], 1 - Math.exp(-delta * 6));
      samPos.z = THREE.MathUtils.lerp(samPos.z, TOUR_START_POS[2], 1 - Math.exp(-delta * 6));

      const toPlayerYaw = Math.atan2(hudBus.playerX - samPos.x, hudBus.playerZ - samPos.z);
      samYawRef.current = lerpAngle(samYawRef.current, toPlayerYaw, 1 - Math.exp(-delta * 6));

      hudBus.tourFocusTarget = [TOUR_START_POS[0], 1.55, TOUR_START_POS[2]];
      hudBus.beaconActive = true;
      hudBus.beaconX = TOUR_START_POS[0];
      hudBus.beaconZ = TOUR_START_POS[2];
      hudBus.beaconLabel = 'Meet Sam & the Tour Group';
      hudBus.beaconColor = '#f5b84a';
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

    // Update "Wait up!" UI badge & walking animation state only on transitions
    if (isWaiting !== waitingRef.current) {
      waitingRef.current = isWaiting;
      setWaitingForPlayer(isWaiting);
    }
    if (samMoving !== isMovingRef.current) {
      isMovingRef.current = samMoving;
      setIsMoving(samMoving);
    }

    // Apply Sam's transform & greeting/waiting sway (walk/idle handled by CastCharacter)
    if (samGroupRef.current) {
      samGroupRef.current.position.set(samPos.x, 0, samPos.z);
      samGroupRef.current.rotation.y = samYawRef.current;
    }
    if (samBodyRef.current) {
      const targetSway =
        !samMoving && (isWaiting || isGreeting)
          ? Math.sin(t * (isWaiting ? 6.5 : 4.2)) * (isWaiting ? 0.045 : 0.028)
          : 0;
      samBodyRef.current.rotation.z = THREE.MathUtils.lerp(
        samBodyRef.current.rotation.z,
        targetSway,
        delta * 8
      );
    }
    if (flagRef.current) {
      // Gentle pennant sway, extra enthusiastic wave when waiting or greeting!
      const waving = isWaiting || isGreeting;
      flagRef.current.rotation.z =
        -0.12 +
        Math.sin(t * (isWaiting ? 8.5 : isGreeting ? 5.8 : samMoving ? 6.0 : 2.4)) *
          (waving ? (isWaiting ? 0.24 : 0.16) : 0.06);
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

      if (
        !isUniTourActive ||
        tourPhase === 'meet-guide' ||
        tourPhase === 'opening' ||
        tourPhase === 'arrived' ||
        tourPhase === 'post-exit' ||
        tourPhase === 'complete'
      ) {
        // Semicircle slightly behind Sam, facing Sam & the arriving player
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
    }
  });

  const handleClickSam = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!isUniTourActive) {
      startTour(false, 'university');
    } else if (tourPhase === 'meet-guide') {
      meetTriggeredRef.current = true;
      setTourPhase('opening');
    }
  };

  const canClickSam = !isUniTourActive || tourPhase === 'meet-guide';

  const signSubtitle = !isUniTourActive
    ? 'Click or press E to join tour'
    : tourPhase === 'meet-guide'
      ? 'Walk over to join the tour!'
      : tourPhase === 'opening'
        ? 'Welcome to Maplewood!'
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
          <CastCharacter model="char_pilot" outfitTint="#d97706" walking={isMoving} />
          <MaplewoodPennant flagRef={flagRef} />
        </group>

        {/* Click hitbox */}
        <mesh
          position={[0, 0.95, 0]}
          onClick={handleClickSam}
          onPointerOver={(e) => {
            e.stopPropagation();
            if (canClickSam) setHovered(true);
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
            opacity={isUniTourActive ? 0.78 : hovered ? 0.88 : 0.52}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Active Tour Visual Beacon: tall translucent golden light pillar + floating diamond */}
        {isUniTourActive && (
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
          <CastCharacter
            model={mate.model}
            outfitTint={mate.outfitTint}
            walking={isMoving}
            phaseOffset={mate.bobPhase}
          />
        </group>
      ))}
    </group>
  );
}
