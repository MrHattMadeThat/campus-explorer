import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { MAPLE_COLORS } from './layout';
import { mulberry32 } from './rng';

const COUNT = 90;
const RANGE = 16;

interface Leaf {
  x: number;
  y: number;
  z: number;
  speed: number;
  sway: number;
  phase: number;
  spin: number;
}

/**
 * A few maple leaves always drifting down around the player on the breeze.
 * One instanced mesh, recycled; positions wrap around the camera.
 */
export function FallingLeaves() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const { camera } = useThree();
  const leaves = useMemo<Leaf[]>(() => {
    const rnd = mulberry32(314);
    return Array.from({ length: COUNT }, () => ({
      x: (rnd() - 0.5) * RANGE * 2,
      y: rnd() * 7,
      z: (rnd() - 0.5) * RANGE * 2,
      speed: 0.35 + rnd() * 0.4,
      sway: 0.4 + rnd() * 0.6,
      phase: rnd() * 6.28,
      spin: 0.8 + rnd() * 1.6,
    }));
  }, []);

  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const rnd = mulberry32(2718);
    const c = new THREE.Color();
    for (let i = 0; i < COUNT; i++) {
      m.setColorAt(i, c.set(MAPLE_COLORS[Math.floor(rnd() * MAPLE_COLORS.length)]));
    }
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }, rawDelta) => {
    const m = ref.current;
    if (!m) return;
    const dt = Math.min(rawDelta, 0.05);
    const t = clock.elapsedTime;
    const cx = camera.position.x;
    const cz = camera.position.z;
    for (let i = 0; i < COUNT; i++) {
      const l = leaves[i];
      l.y -= l.speed * dt;
      // a light breeze from the west
      l.x += (0.35 + Math.sin(t * 0.7 + l.phase) * 0.25) * dt;
      if (l.y < 0.05) {
        l.y = 5 + (i % 7) * 0.4;
      }
      // keep every leaf within RANGE of the camera (wrap around)
      let wx = l.x;
      let wz = l.z;
      wx = cx + ((((wx - cx + RANGE) % (RANGE * 2)) + RANGE * 2) % (RANGE * 2)) - RANGE;
      wz = cz + ((((wz - cz + RANGE) % (RANGE * 2)) + RANGE * 2) % (RANGE * 2)) - RANGE;
      l.x = wx;
      l.z = wz;
      const s = Math.sin(t * l.spin + l.phase);
      dummy.position.set(wx + s * l.sway * 0.4, l.y, wz + Math.cos(t * l.spin * 0.8 + l.phase) * l.sway * 0.3);
      dummy.rotation.set(s * 1.2, t * l.spin, Math.cos(t * l.spin + l.phase) * 0.9);
      dummy.scale.setScalar(0.11);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, COUNT]} frustumCulled={false}>
      <circleGeometry args={[1, 5]} />
      {/* unlit so a leaf seen from below against the sky stays bright */}
      <meshBasicMaterial color="#f2e6d8" side={THREE.DoubleSide} />
    </instancedMesh>
  );
}
