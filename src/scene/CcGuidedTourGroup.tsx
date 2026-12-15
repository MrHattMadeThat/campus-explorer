import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { CC_TOUR_START_POS, CC_TOUR_STOPS } from '../data/ccTour';
import { useGameStore } from '../store/gameStore';
import { hudBus } from '../ui/hudBus';
import { WorldSign } from '../ui/WorldSign';
import { CastCharacter } from './CastCharacter';
import { NearHtml } from './cc/NearHtml';

const CC_TOUR_MATES: Array<{
  id: string;
  model: 'char_pilot' | 'ped_adult_a' | 'ped_kid_a';
  outfitTint: string;
  skinColor: string;
  hairColor: string;
  pantsColor: string;
  accentColor: string;
  /** Offset in Alex's local frame while walking: [right, back] */
  walkOffset: [number, number];
  /** Offset in semicircle around Alex when stopped: [angleOffset, dist] */
  semiAngle: number;
  semiDist: number;
  bobPhase: number;
}> = [
  {
    id: 'cc-mate-1',
    model: 'char_pilot',
    outfitTint: '#0284c7',
    skinColor: '#8d5524',
    hairColor: '#1a1412',
    pantsColor: '#1e293b',
    accentColor: '#38bdf8',
    walkOffset: [-1.15, 1.55],
    semiAngle: -0.78,
    semiDist: 1.75,
    bobPhase: 0.6,
  },
  {
    id: 'cc-mate-2',
    model: 'ped_adult_a',
    outfitTint: '#e11d48',
    skinColor: '#e8be9e',
    hairColor: '#5c3317',
    pantsColor: '#273449',
    accentColor: '#fda4af',
    walkOffset: [1.15, 1.75],
    semiAngle: 0.78,
    semiDist: 1.75,
    bobPhase: 2.1,
  },
  {
    id: 'cc-mate-3',
    model: 'ped_kid_a',
    outfitTint: '#ea580c',
    skinColor: '#c68652',
    hairColor: '#291c15',
    pantsColor: '#334155',
    accentColor: '#fbbf24',
    walkOffset: [0.05, 2.55],
    semiAngle: 0.0,
    semiDist: 2.15,
    bobPhase: 3.7,
  },
];

/** Small triangular Harborview teal pennant flag held by Alex Rivera. */
function HarborviewPennant({ flagRef }: { flagRef: React.RefObject<THREE.Group | null> }) {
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
      {/* Coastal birch pennant dowel */}
      <mesh position={[0, 0.58, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.02, 1.38, 8]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.55} metalness={0.25} />
      </mesh>
      {/* Brushed silver finial */}
      <mesh position={[0, 1.29, 0]}>
        <sphereGeometry args={[0.036, 10, 10]} />
        <meshStandardMaterial color="#38bdf8" metalness={0.45} roughness={0.25} />
      </mesh>
      {/* Harborview teal triangular pennant */}
      <mesh position={[0.01, 1.05, 0]} geometry={flagGeo} castShadow>
        <meshStandardMaterial
          color="#0891b2"
          emissive="#0e7490"
          emissiveIntensity={0.26}
          roughness={0.5}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Bright seafoam/white trim strip along hoist */}
      <mesh position={[0.04, 1.05, 0.004]}>
        <planeGeometry args={[0.055, 0.34]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.35} side={THREE.DoubleSide} />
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

export function CcGuidedTourGroup() {
  const tourActive = useGameStore((s) => s.tourActive);
  const tourCampus = useGameStore((s) => s.tourCampus);
  const tourStopIndex = useGameStore((s) => s.tourStopIndex);
  const tourPhase = useGameStore((s) => s.tourPhase);
  const lastScene = useGameStore((s) => s.lastScene);
  const startTour = useGameStore((s) => s.startTour);
  const setTourPhase = useGameStore((s) => s.setTourPhase);

  const isCcTourActive = tourActive && tourCampus === 'community-college';

  const [hovered, setHovered] = useState(false);
  const [waitingForPlayer, setWaitingForPlayer] = useState(false);
  const waitingRef = useRef(false);
  const [isMoving, setIsMoving] = useState(false);
  const isMovingRef = useRef(false);

  const stop = CC_TOUR_STOPS[Math.min(Math.max(0, tourStopIndex), CC_TOUR_STOPS.length - 1)];

  // Compute Alex's initial spawn position on mount
  const initialPos = useMemo<[number, number, number]>(() => {
    if (!isCcTourActive || tourPhase === 'meet-guide' || tourPhase === 'opening') {
      return [...CC_TOUR_START_POS];
    }
    if (tourPhase === 'arrived' || tourPhase === 'post-exit' || tourPhase === 'complete') {
      return [...stop.guidePos];
    }
    // Walking phase: check if we just exited a CC building on the tour
    if (lastScene) {
      const prevStop = CC_TOUR_STOPS.find((s) => s.sceneId === lastScene);
      if (prevStop) return [...prevStop.guidePos];
    }
    if (tourStopIndex === 0) return [...CC_TOUR_START_POS];
    if (stop.waypointsFromPrev.length > 0) {
      const [wx, wz] = stop.waypointsFromPrev[0];
      return [wx, 0, wz];
    }
    return [...CC_TOUR_START_POS];
    // Intentionally only computed on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mutable animation refs (no React re-renders at 60fps)
  const alexGroupRef = useRef<THREE.Group>(null);
  const alexBodyRef = useRef<THREE.Group>(null);
  const flagRef = useRef<THREE.Group>(null);
  const beaconDiamondRef = useRef<THREE.Mesh>(null);
  const beaconRingRef = useRef<THREE.Mesh>(null);

  const alexPosRef = useRef(new THREE.Vector3(initialPos[0], 0, initialPos[2]));
  const alexYawRef = useRef(Math.PI * 0.32);
  const waypointIdxRef = useRef(0);
  const arrivedFiredForStopRef = useRef<number | null>(null);
  const meetTriggeredRef = useRef(false);

  const mateGroupRefs = useRef<Array<THREE.Group | null>>([null, null, null]);
  const matePositionsRef = useRef<THREE.Vector3[]>(
    CC_TOUR_MATES.map(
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

    if (!isCcTourActive) {
      hudBus.beaconActive = false;
      hudBus.tourFocusTarget = null;
    } else if (tourPhase === 'meet-guide' || tourPhase === 'opening') {
      alexPosRef.current.set(CC_TOUR_START_POS[0], 0, CC_TOUR_START_POS[2]);
    } else if (tourPhase === 'arrived' || tourPhase === 'post-exit' || tourPhase === 'complete') {
      alexPosRef.current.set(stop.guidePos[0], 0, stop.guidePos[2]);
    }
  }, [isCcTourActive, tourStopIndex, tourPhase, stop.guidePos]);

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
    const alexPos = alexPosRef.current;

    let alexMoving = false;
    let isWaiting = false;
    let isGreeting = false;

    if (!isCcTourActive) {
      // Idle welcome near Harborview archway
      hudBus.beaconActive = false;
      hudBus.tourFocusTarget = null;

      alexPos.x = THREE.MathUtils.lerp(alexPos.x, CC_TOUR_START_POS[0], 1 - Math.exp(-delta * 4));
      alexPos.z = THREE.MathUtils.lerp(alexPos.z, CC_TOUR_START_POS[2], 1 - Math.exp(-delta * 4));

      // Gently turn toward the player if nearby, else face toward the courtyard / shuttle
      const dxP = hudBus.playerX - alexPos.x;
      const dzP = hudBus.playerZ - alexPos.z;
      const desiredYaw = Math.hypot(dxP, dzP) < 12 ? Math.atan2(dxP, dzP) : Math.PI * 0.35;
      alexYawRef.current = lerpAngle(alexYawRef.current, desiredYaw, 1 - Math.exp(-delta * 4.5));
    } else if (tourPhase === 'meet-guide') {
      // Alex & group wait by the archway, waving toward the shuttle bus / arriving player
      isGreeting = true;
      hudBus.tourFocusTarget = null;

      alexPos.x = THREE.MathUtils.lerp(alexPos.x, CC_TOUR_START_POS[0], 1 - Math.exp(-delta * 6));
      alexPos.z = THREE.MathUtils.lerp(alexPos.z, CC_TOUR_START_POS[2], 1 - Math.exp(-delta * 6));

      const dxP = hudBus.playerX - alexPos.x;
      const dzP = hudBus.playerZ - alexPos.z;
      const distPlayerToStart = Math.hypot(
        hudBus.playerX - CC_TOUR_START_POS[0],
        hudBus.playerZ - CC_TOUR_START_POS[2]
      );
      const desiredYaw = distPlayerToStart < 28 ? Math.atan2(dxP, dzP) : Math.PI * 0.35;
      alexYawRef.current = lerpAngle(alexYawRef.current, desiredYaw, 1 - Math.exp(-delta * 5.5));

      hudBus.beaconActive = true;
      hudBus.beaconX = CC_TOUR_START_POS[0];
      hudBus.beaconZ = CC_TOUR_START_POS[2];
      hudBus.beaconLabel = 'Meet Alex & the Tour Group';
      hudBus.beaconColor = '#22d3ee';

      if (distPlayerToStart <= 5.2 && !meetTriggeredRef.current) {
        meetTriggeredRef.current = true;
        setTourPhase('opening');
      }
    } else if (tourPhase === 'opening') {
      // Alex welcomes the player at CC_TOUR_START_POS with camera locked on Alex
      alexPos.x = THREE.MathUtils.lerp(alexPos.x, CC_TOUR_START_POS[0], 1 - Math.exp(-delta * 6));
      alexPos.z = THREE.MathUtils.lerp(alexPos.z, CC_TOUR_START_POS[2], 1 - Math.exp(-delta * 6));

      const toPlayerYaw = Math.atan2(hudBus.playerX - alexPos.x, hudBus.playerZ - alexPos.z);
      alexYawRef.current = lerpAngle(alexYawRef.current, toPlayerYaw, 1 - Math.exp(-delta * 6));

      hudBus.tourFocusTarget = [CC_TOUR_START_POS[0], 1.55, CC_TOUR_START_POS[2]];
      hudBus.beaconActive = true;
      hudBus.beaconX = CC_TOUR_START_POS[0];
      hudBus.beaconZ = CC_TOUR_START_POS[2];
      hudBus.beaconLabel = 'Meet Alex & the Tour Group';
      hudBus.beaconColor = '#22d3ee';
    } else if (tourPhase === 'walking') {
      hudBus.tourFocusTarget = null;

      const goalX = stop.guidePos[0];
      const goalZ = stop.guidePos[2];
      const waypoints = stop.waypointsFromPrev;
      const totalPts = waypoints.length + 1;
      const wpIdx = Math.min(waypointIdxRef.current, totalPts - 1);
      const [tx, tz] = wpIdx < waypoints.length ? waypoints[wpIdx] : [goalX, goalZ];

      const dx = tx - alexPos.x;
      const dz = tz - alexPos.z;
      const distToWp = Math.hypot(dx, dz);
      const distAlexToGoal = Math.hypot(goalX - alexPos.x, goalZ - alexPos.z);
      const distPlayerToAlex = Math.hypot(hudBus.playerX - alexPos.x, hudBus.playerZ - alexPos.z);
      const distPlayerToGoal = Math.hypot(hudBus.playerX - goalX, hudBus.playerZ - goalZ);

      // Advance intermediate waypoints
      if (wpIdx < waypoints.length && distToWp < 0.75) {
        waypointIdxRef.current = wpIdx + 1;
      }

      // Pace matching
      let speed = 4.6;
      if (distPlayerToGoal < 5.0) {
        speed = 7.0;
      } else if (distPlayerToAlex > 10.0 && distAlexToGoal > 0.85) {
        speed = 0;
        isWaiting = true;
      } else if (distPlayerToAlex > 7.5 && distAlexToGoal > 0.85) {
        speed = 2.5;
      }

      if (distAlexToGoal > 0.45 && speed > 0 && distToWp > 0.05) {
        const step = Math.min(distToWp, speed * delta);
        alexPos.x += (dx / distToWp) * step;
        alexPos.z += (dz / distToWp) * step;
        const moveYaw = Math.atan2(dx, dz);
        alexYawRef.current = lerpAngle(alexYawRef.current, moveYaw, 1 - Math.exp(-delta * 8));
        alexMoving = true;
      } else {
        // Turn toward player while waiting at goal or waiting for player to catch up
        const toPlayerYaw = Math.atan2(hudBus.playerX - alexPos.x, hudBus.playerZ - alexPos.z);
        alexYawRef.current = lerpAngle(alexYawRef.current, toPlayerYaw, 1 - Math.exp(-delta * 6));
      }

      // Publish live compass beacon pointing to Alex
      hudBus.beaconActive = true;
      hudBus.beaconX = alexPos.x;
      hudBus.beaconZ = alexPos.z;
      hudBus.beaconLabel = stop.title;
      hudBus.beaconColor = '#22d3ee';

      // Arrival trigger: Alex reached guidePos AND player is within 6.5m of guidePos
      if (
        distAlexToGoal < 0.75 &&
        distPlayerToGoal <= 6.5 &&
        arrivedFiredForStopRef.current !== tourStopIndex
      ) {
        arrivedFiredForStopRef.current = tourStopIndex;
        setTourPhase('arrived');
      }
    } else if (tourPhase === 'arrived' || tourPhase === 'post-exit' || tourPhase === 'complete') {
      const gx = stop.guidePos[0];
      const gz = stop.guidePos[2];
      alexPos.x = THREE.MathUtils.lerp(alexPos.x, gx, 1 - Math.exp(-delta * 6));
      alexPos.z = THREE.MathUtils.lerp(alexPos.z, gz, 1 - Math.exp(-delta * 6));

      const toPlayerYaw = Math.atan2(hudBus.playerX - alexPos.x, hudBus.playerZ - alexPos.z);
      alexYawRef.current = lerpAngle(alexYawRef.current, toPlayerYaw, 1 - Math.exp(-delta * 6));

      hudBus.tourFocusTarget = [gx, 1.55, gz];
      hudBus.beaconActive = true;
      hudBus.beaconX = gx;
      hudBus.beaconZ = gz;
      hudBus.beaconLabel = stop.title;
      hudBus.beaconColor = '#22d3ee';
    } else {
      hudBus.tourFocusTarget = null;
    }

    // Update "Wait up!" UI badge & walking animation state only on transitions
    if (isWaiting !== waitingRef.current) {
      waitingRef.current = isWaiting;
      setWaitingForPlayer(isWaiting);
    }
    if (alexMoving !== isMovingRef.current) {
      isMovingRef.current = alexMoving;
      setIsMoving(alexMoving);
    }

    // Apply Alex's transform & greeting/waiting sway (walk/idle handled by CastCharacter)
    if (alexGroupRef.current) {
      alexGroupRef.current.position.set(alexPos.x, 0, alexPos.z);
      alexGroupRef.current.rotation.y = alexYawRef.current;
    }
    if (alexBodyRef.current) {
      const targetSway =
        !alexMoving && (isWaiting || isGreeting)
          ? Math.sin(t * (isWaiting ? 6.5 : 4.2)) * (isWaiting ? 0.045 : 0.028)
          : 0;
      alexBodyRef.current.rotation.z = THREE.MathUtils.lerp(
        alexBodyRef.current.rotation.z,
        targetSway,
        delta * 8
      );
    }
    if (flagRef.current) {
      const waving = isWaiting || isGreeting;
      flagRef.current.rotation.z =
        -0.12 +
        Math.sin(t * (isWaiting ? 8.5 : isGreeting ? 5.8 : alexMoving ? 6.0 : 2.4)) *
          (waving ? (isWaiting ? 0.24 : 0.16) : 0.06);
    }

    // Animate beacon visuals above Alex
    if (beaconDiamondRef.current) {
      beaconDiamondRef.current.position.y = 3.05 + Math.sin(t * 3.4) * 0.16;
      beaconDiamondRef.current.rotation.y = t * 1.8;
    }
    if (beaconRingRef.current) {
      const pulse = 1 + Math.sin(t * 3.0) * 0.08;
      beaconRingRef.current.scale.set(pulse, pulse, 1);
    }

    // Update 3 tour-group students smoothly
    const forwardX = Math.sin(alexYawRef.current);
    const forwardZ = Math.cos(alexYawRef.current);
    const rightX = Math.cos(alexYawRef.current);
    const rightZ = -Math.sin(alexYawRef.current);

    for (let i = 0; i < CC_TOUR_MATES.length; i++) {
      const mate = CC_TOUR_MATES[i];
      const pos = matePositionsRef.current[i];

      let targetX: number;
      let targetZ: number;
      let faceAlex = false;

      if (
        !isCcTourActive ||
        tourPhase === 'meet-guide' ||
        tourPhase === 'opening' ||
        tourPhase === 'arrived' ||
        tourPhase === 'post-exit' ||
        tourPhase === 'complete'
      ) {
        // Semicircle slightly behind Alex, facing Alex & the arriving player
        const baseAngle = alexYawRef.current + Math.PI + mate.semiAngle;
        targetX = alexPos.x + Math.sin(baseAngle) * mate.semiDist;
        targetZ = alexPos.z + Math.cos(baseAngle) * mate.semiDist;
        faceAlex = true;
      } else {
        // Cozy cluster trailing behind Alex
        targetX = alexPos.x + rightX * mate.walkOffset[0] - forwardX * mate.walkOffset[1];
        targetZ = alexPos.z + rightZ * mate.walkOffset[0] - forwardZ * mate.walkOffset[1];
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
        mateMoving && !faceAlex
          ? Math.atan2(mdx, mdz)
          : Math.atan2(alexPos.x - pos.x, alexPos.z - pos.z);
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

  const handleClickAlex = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!isCcTourActive) {
      startTour(false, 'community-college');
    } else if (tourPhase === 'meet-guide') {
      meetTriggeredRef.current = true;
      setTourPhase('opening');
    }
  };

  const canClickAlex = !isCcTourActive || tourPhase === 'meet-guide';

  const signSubtitle = !isCcTourActive
    ? 'Click or press E to join tour'
    : tourPhase === 'meet-guide'
      ? 'Walk over to join the tour!'
      : tourPhase === 'opening'
        ? 'Welcome to Harborview!'
        : waitingForPlayer
          ? 'Wait up! Come follow me!'
          : tourPhase === 'walking'
            ? `Heading to ${stop.title}`
            : `Stop ${stop.stopNumber} of ${CC_TOUR_STOPS.length}`;

  return (
    <group>
      {/* Alex Rivera — Harborview CC Tour Guide */}
      <group ref={alexGroupRef} position={initialPos}>
        <group ref={alexBodyRef}>
          <CastCharacter
            model="ped_adult_b"
            outfitTint="#0891b2"
            skinColor="#d4956a"
            hairColor="#1f1612"
            pantsColor="#1e293b"
            accentColor="#38bdf8"
            walking={isMoving}
          />
          <HarborviewPennant flagRef={flagRef} />
        </group>

        {/* Click hitbox */}
        <mesh
          position={[0, 0.95, 0]}
          onClick={handleClickAlex}
          onPointerOver={(e) => {
            e.stopPropagation();
            if (canClickAlex) setHovered(true);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHovered(false);
          }}
        >
          <cylinderGeometry args={[0.62, 0.62, 1.95, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {/* Coastal cyan floor beacon ring */}
        <mesh ref={beaconRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <ringGeometry args={[0.62, 0.88, 32]} />
          <meshBasicMaterial
            color={hovered ? '#67e8f9' : '#22d3ee'}
            transparent
            opacity={isCcTourActive ? 0.78 : hovered ? 0.88 : 0.52}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Active Tour Visual Beacon: tall translucent cyan light pillar + floating diamond */}
        {isCcTourActive && (
          <>
            <mesh position={[0, 6.2, 0]}>
              <cylinderGeometry args={[0.22, 0.52, 12.4, 16, 1, true]} />
              <meshBasicMaterial
                color="#22d3ee"
                transparent
                opacity={0.14}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
            <mesh ref={beaconDiamondRef} position={[0, 3.05, 0]}>
              <octahedronGeometry args={[0.24, 0]} />
              <meshStandardMaterial
                color="#a5f3fc"
                emissive="#0891b2"
                emissiveIntensity={0.85}
                roughness={0.25}
              />
            </mesh>
          </>
        )}

        {/* WorldSign above Alex */}
        <NearHtml position={[0, 2.35, 0]} maxDistance={48} distanceFactor={11}>
          <WorldSign
            size="sm"
            tone="cc"
            icon="🌊"
            title="Alex · CC Tour Guide"
            subtitle={signSubtitle}
            hovered={hovered}
          />
        </NearHtml>
      </group>

      {/* 3 Tour-Group Students */}
      {CC_TOUR_MATES.map((mate, idx) => (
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
            skinColor={mate.skinColor}
            hairColor={mate.hairColor}
            pantsColor={mate.pantsColor}
            accentColor={mate.accentColor}
            walking={isMoving}
            phaseOffset={mate.bobPhase}
          />
        </group>
      ))}
    </group>
  );
}
