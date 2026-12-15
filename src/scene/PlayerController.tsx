import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { LOCATIONS } from '../data/campuses';
import { useGameStore } from '../store/gameStore';
import { hudBus } from '../ui/hudBus';

export interface InteractableTarget {
  id: string;
  position: [number, number, number];
  radius: number;
  label: string;
  sublabel?: string;
  action: () => void;
}

export interface WorldBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface ObstacleBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface PlayerControllerProps {
  bounds: WorldBounds;
  obstacles?: ObstacleBox[];
  targets: InteractableTarget[];
  moveSpeed?: number;
}

const EYE_HEIGHT = 1.65;
const TURN_SPEED = 1.9;
const MOUSE_SENSITIVITY = 0.0045; // drag fallback (no pointer lock)
const LOOK_SENSITIVITY = 0.0022; // captured mouse, per pixel of movement
const MAX_PITCH = 1.2;
const SPRINT_MULT = 1.65;
const PLAYER_RADIUS = 0.45;

export function PlayerController({
  bounds,
  obstacles = [],
  targets,
  moveSpeed = 6.2,
}: PlayerControllerProps) {
  const { camera, gl } = useThree();

  const currentScene = useGameStore((s) => s.currentScene);
  const lastScene = useGameStore((s) => s.lastScene);
  const activeNpcId = useGameStore((s) => s.activeNpcId);
  const activePosterId = useGameStore((s) => s.activePosterId);
  const activeMinigameId = useGameStore((s) => s.activeMinigameId);
  const activeCasualId = useGameStore((s) => s.activeCasualId);
  const isPauseOpen = useGameStore((s) => s.isPauseOpen);
  const showWelcome = useGameStore((s) => s.showWelcome);
  const isTransitioning = useGameStore((s) => s.isTransitioning);
  const tourActive = useGameStore((s) => s.tourActive);
  const tourCampus = useGameStore((s) => s.tourCampus);
  const tourPhase = useGameStore((s) => s.tourPhase);
  const setInteractPrompt = useGameStore((s) => s.setInteractPrompt);

  const isOnTourOutdoor =
    (tourCampus === 'university' && currentScene === 'uni-quad') ||
    (tourCampus === 'community-college' && currentScene === 'cc-courtyard');

  const isTourLocked = Boolean(
    tourActive &&
      isOnTourOutdoor &&
      (tourPhase === 'opening' ||
        tourPhase === 'arrived' ||
        tourPhase === 'post-exit' ||
        tourPhase === 'complete')
  );

  const isPaused = Boolean(
    activeNpcId ||
      activePosterId ||
      activeMinigameId ||
      activeCasualId ||
      isPauseOpen ||
      showWelcome ||
      isTransitioning ||
      isTourLocked
  );

  // The mouse must be free (not captured) whenever a menu, conversation, or tour briefing is up.
  const needsMouse = Boolean(
    activeNpcId ||
      activePosterId ||
      activeMinigameId ||
      activeCasualId ||
      isPauseOpen ||
      showWelcome ||
      isTourLocked
  );

  // Refs for smooth 60fps updates without React re-renders
  const keysRef = useRef<Set<string>>(new Set());
  const posRef = useRef(new THREE.Vector3(0, EYE_HEIGHT, 14));
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const walkPhaseRef = useRef(0);

  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });

  const targetsRef = useRef<InteractableTarget[]>(targets);
  targetsRef.current = targets;

  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;

  const isTourLockedRef = useRef(isTourLocked);
  isTourLockedRef.current = isTourLocked;

  const lastPromptKeyRef = useRef<string | null>(null);
  const activeTargetRef = useRef<InteractableTarget | null>(null);

  // Reusable math objects
  const eulerRef = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const forwardRef = useRef(new THREE.Vector3());
  const rightRef = useRef(new THREE.Vector3());
  const moveVecRef = useRef(new THREE.Vector3());

  // Reset camera & player position whenever scene changes.
  // 1. Stepping off the shuttle for a Guided Tour -> spawn by the shuttle bus facing the tour group.
  // 2. Stepping OUTSIDE a building onto its campus -> spawn right outside that building's door!
  useEffect(() => {
    const loc = LOCATIONS[currentScene];
    let [sx, sy, sz] = loc.spawnPos;
    let spawnYaw = loc.spawnYaw ?? 0;

    const state = useGameStore.getState();
    const isShuttleTourArrival =
      state.tourActive &&
      state.tourPhase === 'meet-guide' &&
      (!lastScene || LOCATIONS[lastScene]?.campus !== loc.campus);

    if (isShuttleTourArrival && currentScene === 'uni-quad') {
      // Step off the Campus Shuttle on University Ave facing the Main Gate & Sam's tour group
      sx = -6.8;
      sy = 0;
      sz = 56.6;
      spawnYaw = -0.95;
    } else if (isShuttleTourArrival && currentScene === 'cc-courtyard') {
      // Step off the Harborview Shuttle on the sunlit waterfront promenade facing the Archway & Alex's tour group
      sx = 9.2;
      sy = 0;
      sz = 26.2;
      spawnYaw = 1.05;
    } else if (loc.isHallway && lastScene && loc.hallwayDoors) {
      // Returning from one of the 3 wing rooms back into this building's middle hallway:
      // spawn cleanly right outside that room's doorway facing the hallway!
      if (lastScene === loc.hallwayDoors.left) {
        sx = -1.6;
        sy = 0;
        sz = -3.4;
        spawnYaw = -Math.PI / 2; // facing east into hallway
      } else if (lastScene === loc.hallwayDoors.right) {
        sx = 1.6;
        sy = 0;
        sz = -3.4;
        spawnYaw = Math.PI / 2; // facing west into hallway
      } else if (lastScene === loc.hallwayDoors.end) {
        sx = 0;
        sy = 0;
        sz = -6.8;
        spawnYaw = Math.PI; // facing south down hallway toward common area
      }
    } else if (loc.isOutdoor && lastScene && lastScene !== currentScene) {
      const rawPrev = LOCATIONS[lastScene];
      const prevLoc = rawPrev?.parentBuildingId
        ? LOCATIONS[rawPrev.parentBuildingId] ?? rawPrev
        : rawPrev;
      if (prevLoc && !prevLoc.isOutdoor && prevLoc.campus === loc.campus) {
        const exitPos = prevLoc.exteriorExitPos ?? prevLoc.exteriorDoorPos;
        if (exitPos) {
          [sx, sy, sz] = exitPos;
          if (typeof prevLoc.exteriorExitYaw === 'number') {
            spawnYaw = prevLoc.exteriorExitYaw;
          }
        }
      }
    }

    posRef.current.set(sx, sy + EYE_HEIGHT, sz);
    yawRef.current = spawnYaw;
    pitchRef.current = 0;
    walkPhaseRef.current = 0;
    keysRef.current.clear();
    isDraggingRef.current = false;

    hudBus.playerX = sx;
    hudBus.playerZ = sz;

    camera.position.copy(posRef.current);
    eulerRef.current.set(0, spawnYaw, 0, 'YXZ');
    camera.quaternion.setFromEuler(eulerRef.current);

    lastPromptKeyRef.current = null;
    activeTargetRef.current = null;
    setInteractPrompt(null);
  }, [currentScene, lastScene, camera, setInteractPrompt]);

  // Clear keys & prompt when modal opens
  useEffect(() => {
    if (isPaused) {
      keysRef.current.clear();
      isDraggingRef.current = false;
      if (lastPromptKeyRef.current !== null) {
        lastPromptKeyRef.current = null;
        activeTargetRef.current = null;
        setInteractPrompt(null);
      }
    }
  }, [isPaused, setInteractPrompt]);

  // Clear prompt on unmount
  useEffect(() => {
    return () => {
      setInteractPrompt(null);
    };
  }, [setInteractPrompt]);

  // Keyboard listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input/textarea
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const code = e.code;

      if (code === 'KeyE' && !e.repeat && !isPausedRef.current) {
        const target = activeTargetRef.current;
        if (target) {
          e.preventDefault();
          target.action();
        }
        return;
      }

      if (
        code === 'KeyW' ||
        code === 'KeyA' ||
        code === 'KeyS' ||
        code === 'KeyD' ||
        code === 'KeyQ' ||
        code === 'KeyR' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'ShiftLeft' ||
        code === 'ShiftRight'
      ) {
        if (!isPausedRef.current) {
          if (code.startsWith('Arrow')) e.preventDefault();
          keysRef.current.add(code);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    const onBlur = () => {
      keysRef.current.clear();
      isDraggingRef.current = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  // Mouse look. Click the world once to capture the mouse (pointer lock);
  // then moving the mouse looks around. Esc frees it. If the browser refuses
  // (Chrome does for ~1 s after Esc, some embeds always do), click-and-drag
  // still works, and the next click tries to capture again.

  const requestLock = useRef(() => {
    const dom = gl.domElement;
    if (document.pointerLockElement === dom) return;
    try {
      const r = dom.requestPointerLock() as unknown as Promise<void> | undefined;
      if (r && typeof r.catch === 'function') {
        r.catch(() => {
          // Usually the post-Esc cooldown; the next click will work.
        });
      }
    } catch {
      // Not supported here; drag-look covers it.
    }
  });

  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (isPausedRef.current) return;
      if (e.button !== 0 && e.button !== 2) return;
      if ('requestPointerLock' in dom) requestLock.current();
      isDraggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (isPausedRef.current) return;
      if (document.pointerLockElement === dom) {
        // Ignore the occasional huge spike some browsers send on lock
        if (Math.abs(e.movementX) > 300 || Math.abs(e.movementY) > 300) return;
        yawRef.current -= e.movementX * LOOK_SENSITIVITY;
        pitchRef.current = THREE.MathUtils.clamp(
          pitchRef.current - e.movementY * LOOK_SENSITIVITY,
          -MAX_PITCH,
          MAX_PITCH
        );
        return;
      }
      if (!isDraggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      yawRef.current -= dx * MOUSE_SENSITIVITY;
      pitchRef.current = THREE.MathUtils.clamp(
        pitchRef.current - dy * MOUSE_SENSITIVITY,
        -MAX_PITCH,
        MAX_PITCH
      );
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('contextmenu', onContextMenu);

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('pointerup', onPointerUp);
        dom.removeEventListener('contextmenu', onContextMenu);
    };
  }, [gl]);

  // Free the mouse for menus; grab it back when they close (the click that
  // closed the menu counts as the user gesture the browser needs).
  const prevNeedsMouseRef = useRef(needsMouse);
  useEffect(() => {
    const was = prevNeedsMouseRef.current;
    prevNeedsMouseRef.current = needsMouse;
    if (needsMouse) {
      if (document.pointerLockElement) document.exitPointerLock();
    } else if (was) {
      requestLock.current();
    }
  }, [needsMouse]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    // Always publish player XZ for compass beacons & tour guide distance checks
    hudBus.playerX = posRef.current.x;
    hudBus.playerZ = posRef.current.z;

    // When locked onto the Tour Guide at a stop, smoothly turn camera to focus on the guide
    if (isTourLockedRef.current && hudBus.tourFocusTarget) {
      const [tx, ty, tz] = hudBus.tourFocusTarget;
      const dx = tx - posRef.current.x;
      const dy = ty - EYE_HEIGHT;
      const dz = tz - posRef.current.z;
      const horiz = Math.hypot(dx, dz) || 0.001;
      const desiredYaw = Math.atan2(-dx, -dz);
      const desiredPitch = THREE.MathUtils.clamp(Math.atan2(dy, horiz), -0.45, 0.45);

      // Shortest-angle yaw lerp
      let diff = desiredYaw - yawRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const t = 1 - Math.exp(-delta * 6.5);
      yawRef.current += diff * t;
      pitchRef.current = THREE.MathUtils.lerp(pitchRef.current, desiredPitch, t);

      camera.position.set(posRef.current.x, EYE_HEIGHT, posRef.current.z);
      eulerRef.current.set(pitchRef.current, yawRef.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(eulerRef.current);
      return;
    }

    if (isPausedRef.current) return;

    const keys = keysRef.current;

    // Keyboard turning (ArrowLeft/ArrowRight or Q/R)
    if (keys.has('ArrowLeft') || keys.has('KeyQ')) {
      yawRef.current += TURN_SPEED * delta;
    }
    if (keys.has('ArrowRight') || keys.has('KeyR')) {
      yawRef.current -= TURN_SPEED * delta;
    }

    // Forward / strafe movement
    let forwardInput = 0;
    let strafeInput = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) forwardInput += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) forwardInput -= 1;
    if (keys.has('KeyD')) strafeInput += 1;
    if (keys.has('KeyA')) strafeInput -= 1;

    const move = moveVecRef.current.set(0, 0, 0);
    if (forwardInput !== 0 || strafeInput !== 0) {
      const yaw = yawRef.current;
      forwardRef.current.set(-Math.sin(yaw), 0, -Math.cos(yaw));
      rightRef.current.set(Math.cos(yaw), 0, -Math.sin(yaw));

      move
        .addScaledVector(forwardRef.current, forwardInput)
        .addScaledVector(rightRef.current, strafeInput)
        .normalize()
        .multiplyScalar(
          moveSpeed * (keys.has('ShiftLeft') || keys.has('ShiftRight') ? SPRINT_MULT : 1) * delta
        );

      posRef.current.x += move.x;
      posRef.current.z += move.z;

      // Clamp to outer world bounds
      posRef.current.x = THREE.MathUtils.clamp(
        posRef.current.x,
        bounds.minX + PLAYER_RADIUS,
        bounds.maxX - PLAYER_RADIUS
      );
      posRef.current.z = THREE.MathUtils.clamp(
        posRef.current.z,
        bounds.minZ + PLAYER_RADIUS,
        bounds.maxZ - PLAYER_RADIUS
      );

      // Push out of AABB obstacles
      for (let i = 0; i < obstacles.length; i++) {
        const obs = obstacles[i];
        const minX = obs.minX - PLAYER_RADIUS;
        const maxX = obs.maxX + PLAYER_RADIUS;
        const minZ = obs.minZ - PLAYER_RADIUS;
        const maxZ = obs.maxZ + PLAYER_RADIUS;

        const px = posRef.current.x;
        const pz = posRef.current.z;

        if (px > minX && px < maxX && pz > minZ && pz < maxZ) {
          const dLeft = px - minX;
          const dRight = maxX - px;
          const dBack = pz - minZ;
          const dFront = maxZ - pz;
          const minOverlap = Math.min(dLeft, dRight, dBack, dFront);

          if (minOverlap === dLeft) posRef.current.x = minX;
          else if (minOverlap === dRight) posRef.current.x = maxX;
          else if (minOverlap === dBack) posRef.current.z = minZ;
          else posRef.current.z = maxZ;
        }
      }

      walkPhaseRef.current += delta * 10.5;
    } else {
      // Smoothly settle head-bob back to 0
      walkPhaseRef.current = THREE.MathUtils.lerp(walkPhaseRef.current, 0, delta * 8);
    }

    const headBob =
      forwardInput !== 0 || strafeInput !== 0
        ? Math.sin(walkPhaseRef.current) * 0.045
        : 0;

    camera.position.set(
      posRef.current.x,
      EYE_HEIGHT + headBob,
      posRef.current.z
    );
    eulerRef.current.set(pitchRef.current, yawRef.current, 0, 'YXZ');
    camera.quaternion.setFromEuler(eulerRef.current);

    // Proximity interaction check
    let nearest: InteractableTarget | null = null;
    let nearestDistSq = Infinity;
    const list = targetsRef.current;

    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      const dx = posRef.current.x - t.position[0];
      const dz = posRef.current.z - t.position[2];
      const distSq = dx * dx + dz * dz;
      if (distSq <= t.radius * t.radius && distSq < nearestDistSq) {
        nearestDistSq = distSq;
        nearest = t;
      }
    }

    const nextKey = nearest ? `${nearest.id}|${nearest.label}|${nearest.sublabel ?? ''}` : null;
    activeTargetRef.current = nearest;

    if (nextKey !== lastPromptKeyRef.current) {
      lastPromptKeyRef.current = nextKey;
      if (nearest) {
        setInteractPrompt({
          label: nearest.label,
          sublabel: nearest.sublabel,
          action: nearest.action,
        });
      } else {
        setInteractPrompt(null);
      }
    }
  });

  return null;
}
