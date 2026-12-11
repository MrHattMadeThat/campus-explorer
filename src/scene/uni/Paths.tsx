import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { useRepeatingTexture } from '../useTextures';
import { PATHS, sampleCurve } from './layout';
import { ribbonGeometry } from './ribbon';

const PATH_NORMAL_SCALE = new THREE.Vector2(0.7, 0.7);

/** All the winding walks beyond the quad: one textured mesh + one stone-edge mesh. */
export function Paths() {
  const tex = useRepeatingTexture('./textures/path.jpg', [1, 1]);
  const normalMap = useRepeatingTexture('./textures/path-normal.jpg', [1, 1], true);

  const { walk, edge } = useMemo(() => {
    const walks: THREE.BufferGeometry[] = [];
    const edges: THREE.BufferGeometry[] = [];
    PATHS.forEach((p, i) => {
      const pts = sampleCurve(p.pts, 0.9);
      const y = 0.022 + i * 0.0022;
      walks.push(ribbonGeometry(pts, p.width, y, 4.2));
      edges.push(ribbonGeometry(pts, p.width + 0.5, 0.012 + i * 0.0004, 4.2));
    });
    const walk = mergeGeometries(walks)!;
    const edge = mergeGeometries(edges)!;
    walks.forEach((g) => g.dispose());
    edges.forEach((g) => g.dispose());
    return { walk, edge };
  }, []);

  useEffect(
    () => () => {
      walk.dispose();
      edge.dispose();
    },
    [walk, edge]
  );

  return (
    <group>
      <mesh geometry={edge} receiveShadow>
        <meshStandardMaterial color="#b9ab90" roughness={0.95} />
      </mesh>
      <mesh geometry={walk} receiveShadow>
        <meshStandardMaterial
          map={tex}
          normalMap={normalMap}
          normalScale={PATH_NORMAL_SCALE}
          color="#fff6e6"
          roughness={0.9}
        />
      </mesh>
    </group>
  );
}
