import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Environment, Lightformer } from '@react-three/drei';
import { Canvas, events as createPointerEvents, useFrame, useThree } from '@react-three/fiber';
import type { RootState } from '@react-three/fiber';
import * as THREE from 'three';
import { LOCATIONS } from '../data/campuses';
import { hudBus } from '../ui/hudBus';
import { useGameStore } from '../store/gameStore';
import { BuildingHallway } from './BuildingHallway';
import { CommunityCollegeCourtyard } from './CommunityCollegeCourtyard';
import { InteriorRoom } from './InteriorRoom';
import { scheduleAssetPreload } from './preload';
import { UniversityQuad } from './UniversityQuad';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unable to load 3D campus scene.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center p-6 text-center">
          <div className="g-panel max-w-md p-6">
            <h2 className="text-2xl text-[var(--brass-hi)]">The world didn't load</h2>
            <p className="mt-2 text-sm text-slate-300">{this.state.message}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="g-btn g-btn-primary mt-5"
            >
              Try again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Signals to the DOM overlay when Suspense is actively waiting for assets.
 * Much more reliable than drei's `useProgress` across multiple scene switches,
 * because it always clears the instant `<ActiveScene />` finishes mounting.
 */
function SuspenseSignal({ onSuspended }: { onSuspended: (v: boolean) => void }) {
  useEffect(() => {
    onSuspended(true);
    return () => onSuspended(false);
  }, [onSuspended]);
  return null;
}

function LoadingOverlay({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#120c08]/60">
      <span className="font-display g-outline text-2xl">Loading…</span>
      <span className="block h-1.5 w-40 overflow-hidden rounded-full bg-black/40">
        <span className="block h-full w-1/3 animate-[loadbar_1s_ease-in-out_infinite] bg-[var(--brass)]" />
      </span>
    </div>
  );
}

/**
 * Pointer events that aim from the screen centre (the crosshair) while the
 * mouse is captured, and from the cursor otherwise.
 */
function crosshairEvents(store: Parameters<typeof createPointerEvents>[0]) {
  const base = createPointerEvents(store);
  return {
    ...base,
    compute(event: { offsetX: number; offsetY: number }, state: RootState) {
      if (document.pointerLockElement === state.gl.domElement) {
        state.pointer.set(0, 0);
      } else {
        state.pointer.set(
          (event.offsetX / state.size.width) * 2 - 1,
          -(event.offsetY / state.size.height) * 2 + 1
        );
      }
      state.raycaster.setFromCamera(state.pointer, state.camera);
    },
  };
}

/** Publishes the camera heading for the HUD compass. */
function HudBridge() {
  const camera = useThree((s) => s.camera);
  const events = useThree((s) => s.events);
  const gl = useThree((s) => s.gl);
  const eulerRef = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const sinceRaycastRef = useRef(0);
  useFrame((_, delta) => {
    eulerRef.current.setFromQuaternion(camera.quaternion, 'YXZ');
    hudBus.yaw = eulerRef.current.y;
    // While the mouse is captured, re-aim hover ~10x a second so walking up to
    // something lights the crosshair even if the mouse is still.
    sinceRaycastRef.current += delta;
    if (sinceRaycastRef.current > 0.1 && document.pointerLockElement === gl.domElement) {
      sinceRaycastRef.current = 0;
      events.update?.();
    }
  });
  return null;
}

/**
 * Offline procedural IBL environment baked once on startup (frames={1}) and
 * shared across all outdoor & indoor scenes with zero re-bake cost on travel.
 */
function SharedEnvironment() {
  return (
    <Environment resolution={64} frames={1} environmentIntensity={0.4}>
      <Lightformer
        form="ring"
        intensity={1.5}
        color="#ffe8bc"
        position={[18, 12, -16]}
        scale={18}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={0.95}
        color="#a5ccfe"
        position={[-16, 14, 14]}
        scale={[24, 12, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={0.45}
        color="#6b8f5e"
        position={[0, -8, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[30, 30, 1]}
      />
    </Environment>
  );
}

function ActiveScene() {
  const currentScene = useGameStore((s) => s.currentScene);

  useEffect(() => {
    scheduleAssetPreload();
  }, []);

  if (currentScene === 'uni-quad') {
    return <UniversityQuad />;
  }
  if (currentScene === 'cc-courtyard') {
    return <CommunityCollegeCourtyard />;
  }
  if (LOCATIONS[currentScene]?.isHallway) {
    return <BuildingHallway key={currentScene} sceneId={currentScene} />;
  }
  return <InteriorRoom key={currentScene} sceneId={currentScene} />;
}

export function CampusCanvas() {
  const [suspended, setSuspended] = useState(false);

  return (
    <CanvasErrorBoundary>
      <div className="relative h-full w-full select-none">
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ fov: 60, near: 0.1, far: 200 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.02,
          }}
          events={crosshairEvents}
        >
          <HudBridge />
          <SharedEnvironment />
          <Suspense fallback={<SuspenseSignal onSuspended={setSuspended} />}>
            <ActiveScene />
          </Suspense>
        </Canvas>
        <LoadingOverlay visible={suspended} />
      </div>
    </CanvasErrorBoundary>
  );
}
