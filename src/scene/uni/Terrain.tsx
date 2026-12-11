import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useRepeatingTexture } from '../useTextures';
import { fbm, smoothstep } from './rng';
import { outsideDistance, terrainHeight } from './layout';

const SIZE = 420;
const SEGMENTS = 104;
const GRASS_NORMAL_SCALE = new THREE.Vector2(0.45, 0.45);

/**
 * One grass mesh for the whole world: flat inside the campus walls, rolling
 * into golden hills outside them. Vertex colours warm the far hills and add
 * soft mowing patches so the grass texture doesn't tile so obviously.
 */
export function Terrain() {
  const grassTex = useRepeatingTexture('./textures/grass.jpg', [SIZE / 5.4, SIZE / 5.4]);
  const grassNormal = useRepeatingTexture('./textures/grass-normal.jpg', [SIZE / 5.4, SIZE / 5.4], true);

  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(SIZE, SIZE, SEGMENTS, SEGMENTS);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const near = new THREE.Color('#ffffff');
    const hill = new THREE.Color('#e9dc9a');
    const dry = new THREE.Color('#d8b86a');
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, terrainHeight(x, z));
      const d = outsideDistance(x, z);
      const patch = fbm(x / 9 + 40, z / 9 - 11);
      c.copy(near).multiplyScalar(0.9 + patch * 0.16);
      const t = smoothstep(4, 60, d);
      c.lerp(hill, t * 0.85);
      c.lerp(dry, smoothstep(0.55, 0.8, fbm(x / 30, z / 30)) * t * 0.6);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial
        map={grassTex}
        normalMap={grassNormal}
        normalScale={GRASS_NORMAL_SCALE}
        vertexColors
        roughness={0.96}
      />
    </mesh>
  );
}
