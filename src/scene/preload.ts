import { useGLTF, useTexture } from '@react-three/drei';

const TEXTURES_TO_WARM = [
  './textures/brick.jpg',
  './textures/brick-normal.jpg',
  './textures/path.jpg',
  './textures/path-normal.jpg',
  './textures/grass.jpg',
  './textures/grass-normal.jpg',
  './textures/cc-wall.jpg',
  './textures/cc-wall-normal.jpg',
  './textures/wood-floor.jpg',
  './textures/lab-tile.jpg',
];

const MODELS_TO_WARM = [
  './models/tree-oak.glb',
  './models/tree-pine.glb',
  './models/bench.glb',
  './models/lamp-post.glb',
  './models/shuttle-bus.glb',
  './models/clock-tower.glb',
  './models/shrub-bush.glb',
  './models/bookshelf.glb',
  './models/npc-base.glb',
  './models/podium.glb',
  './models/lab-table.glb',
  './models/microscope.glb',
  './models/bridge-model.glb',
  './models/medical-cart.glb',
  './models/workbench.glb',
];

let warmed = false;

/**
 * Quietly preloads all campus textures and GLB models after the initial scene
 * renders, so switching between University, Community College, and Interiors
 * is instantaneous with zero loading screen stalls.
 */
export function scheduleAssetPreload() {
  if (warmed) return;
  warmed = true;

  const run = () => {
    for (const url of TEXTURES_TO_WARM) {
      try {
        useTexture.preload(url);
      } catch {
        // ignore individual preload failures
      }
    }
    for (const url of MODELS_TO_WARM) {
      try {
        useGLTF.preload(url);
      } catch {
        // ignore individual preload failures
      }
    }
  };

  if (typeof window !== 'undefined') {
    const win = window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void };
    if (win.requestIdleCallback) {
      win.requestIdleCallback(run, { timeout: 2000 });
    } else {
      window.setTimeout(run, 1200);
    }
  }
}
