import { Component, Suspense, type ReactNode } from 'react';
import { useProgress } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { hudBus } from '../ui/hudBus';
import { useGameStore } from '../store/gameStore';
import { CommunityCollegeCourtyard } from './CommunityCollegeCourtyard';
import { InteriorRoom } from './InteriorRoom';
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

/** Loading bar as a plain DOM overlay (an <Html> fallback inside the
 * Canvas unmounts mid-render and throws a React warning). */
function LoadingOverlay() {
  const active = useProgress((p) => p.active);
  if (!active) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2">
      <span className="font-display g-outline text-2xl">Loading…</span>
      <span className="block h-1.5 w-40 overflow-hidden rounded-full bg-black/40">
        <span className="block h-full w-1/3 animate-[loadbar_1s_ease-in-out_infinite] bg-[var(--brass)]" />
      </span>
    </div>
  );
}

/** Publishes the camera heading for the HUD compass. */
function HudBridge() {
  const camera = useThree((s) => s.camera);
  const euler = new THREE.Euler(0, 0, 0, 'YXZ');
  useFrame(() => {
    euler.setFromQuaternion(camera.quaternion, 'YXZ');
    hudBus.yaw = euler.y;
  });
  return null;
}

function ActiveScene() {
  const currentScene = useGameStore((s) => s.currentScene);

  if (currentScene === 'uni-quad') {
    return <UniversityQuad />;
  }
  if (currentScene === 'cc-courtyard') {
    return <CommunityCollegeCourtyard />;
  }
  return <InteriorRoom key={currentScene} sceneId={currentScene} />;
}

export function CampusCanvas() {
  return (
    <CanvasErrorBoundary>
      <div className="relative h-full w-full select-none">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ fov: 60, near: 0.1, far: 200 }}
          gl={{ antialias: true }}
        >
          <HudBridge />
          <Suspense fallback={null}>
            <ActiveScene />
          </Suspense>
        </Canvas>
        <LoadingOverlay />
      </div>
    </CanvasErrorBoundary>
  );
}
