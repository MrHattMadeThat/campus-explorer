import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useRepeatingTexture } from '../useTextures';
import { sampleGround, valueNoise, type Ground } from './world';

/** Terrain patch: 260 x 260 m, 2 m cells, centred south of the campus so it covers the bay. */
const SIZE = 260;
const SEGMENTS = 130;
const CENTER_Z = 20;

const TINTS: Record<Ground, [THREE.Color, THREE.Color]> = {
  grass: [new THREE.Color('#f4ffe6'), new THREE.Color('#d2ecb8')],
  forest: [new THREE.Color('#9fc48a'), new THREE.Color('#6f9a66')],
  sand: [new THREE.Color('#f3e2b8'), new THREE.Color('#e6cf98')],
  rock: [new THREE.Color('#9aa3a8'), new THREE.Color('#7b858c')],
  seabed: [new THREE.Color('#d9c697'), new THREE.Color('#b8aa80')],
};

/**
 * One vertex-coloured heightfield for the whole outdoor world: flat lawn
 * inside the walk area, dunes and beach to the south-west, spruce hills and
 * headlands rising beyond. Grass zones are blended with the grass texture,
 * sand / rock are plain colour for a clean low-poly look.
 */
export function Terrain() {
  const grassTex = useRepeatingTexture('./textures/grass.jpg', [SIZE / 5.5, SIZE / 5.5]);

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEGMENTS, SEGMENTS);
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0, CENTER_Z);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const grassMix = new Float32Array(pos.count);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const { h, ground } = sampleGround(x, z);
      pos.setY(i, h);
      const [a, b] = TINTS[ground];
      c.copy(a).lerp(b, valueNoise(x * 0.09 + 5, z * 0.09 - 3));
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      grassMix[i] = ground === 'grass' || ground === 'forest' ? 1 : 0;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('grassMix', new THREE.BufferAttribute(grassMix, 1));
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    return geo;
  }, []);

  const material = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: grassTex,
      roughness: 0.95,
      metalness: 0,
    });
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nattribute float grassMix;\nvarying float vGrassMix;'
        )
        .replace('#include <uv_vertex>', '#include <uv_vertex>\nvGrassMix = grassMix;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vGrassMix;')
        .replace(
          '#include <map_fragment>',
          `#ifdef USE_MAP
            vec4 sampledDiffuseColor = texture2D( map, vMapUv );
            diffuseColor.rgb *= mix( vec3( 1.0 ), sampledDiffuseColor.rgb * 1.15, vGrassMix );
          #endif`
        );
    };
    mat.customProgramCacheKey = () => 'cc-terrain-v1';
    return mat;
  }, [grassTex]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  return <mesh geometry={geometry} material={material} receiveShadow />;
}
