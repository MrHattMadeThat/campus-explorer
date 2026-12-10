import { Component, Suspense, type ReactNode } from 'react';
import { Html } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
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
        <div className="flex h-full w-full items-center justify-center bg-slate-900 p-6 text-center text-white">
          <div className="max-w-md rounded-2xl bg-slate-800/90 p-6 shadow-xl ring-1 ring-white/15">
            <h2 className="text-lg font-bold text-amber-300">
              3D Scene Unavailable
            </h2>
            <p className="mt-2 text-sm text-slate-300">{this.state.message}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="mt-4 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400"
            >
              Retry Scene
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function SceneLoadingFallback() {
  return (
    <Html center>
      <div className="pointer-events-none select-none flex items-center gap-2.5 rounded-full bg-slate-900/90 px-4 py-2 text-sm font-semibold text-white shadow-xl ring-1 ring-white/20">
        <span className="inline-block h-3 w-3 animate-ping rounded-full bg-amber-400" />
        Loading campus...
      </div>
    </Html>
  );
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
          <Suspense fallback={<SceneLoadingFallback />}>
            <ActiveScene />
          </Suspense>
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
