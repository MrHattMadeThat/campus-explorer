import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const SUN_OFFSET = new THREE.Vector3(26, 32, 18);
const SHADOW_HALF = 30;
const SHADOW_MAP = 2048;
/** World units per shadow texel; the light moves in whole texels so shadows don't shimmer. */
const TEXEL = (SHADOW_HALF * 2) / SHADOW_MAP;
const _dir = new THREE.Vector3();

/**
 * The golden-afternoon sun. Its shadow box follows the player, so the whole
 * (much bigger) grounds get crisp shadows without a giant shadow map.
 * Also lets the camera see the far hills while this scene is mounted.
 */
export function FollowSun() {
  const light = useRef<THREE.DirectionalLight>(null);
  const { camera, scene } = useThree();

  useEffect(() => {
    const l = light.current;
    if (!l) return;
    scene.add(l.target);
    return () => {
      scene.remove(l.target);
    };
  }, [scene]);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const prevFar = cam.far;
    cam.far = 420;
    cam.updateProjectionMatrix();
    return () => {
      cam.far = prevFar;
      cam.updateProjectionMatrix();
    };
  }, [camera]);

  useFrame(() => {
    const l = light.current;
    if (!l) return;
    // centre the shadow box a little ahead of where the player looks
    camera.getWorldDirection(_dir);
    _dir.y = 0;
    _dir.normalize();
    const fx = _dir.x * 8;
    const fz = _dir.z * 8;
    const cx = Math.round((camera.position.x + fx) / TEXEL) * TEXEL;
    const cz = Math.round((camera.position.z + fz) / TEXEL) * TEXEL;
    l.position.set(cx + SUN_OFFSET.x, SUN_OFFSET.y, cz + SUN_OFFSET.z);
    l.target.position.set(cx, 0, cz);
    l.target.updateMatrixWorld();
  });

  return (
    <directionalLight
      ref={light}
      position={SUN_OFFSET.toArray()}
      intensity={1.95}
      color="#fff1d0"
      castShadow
      shadow-mapSize={[SHADOW_MAP, SHADOW_MAP]}
      shadow-camera-left={-SHADOW_HALF}
      shadow-camera-right={SHADOW_HALF}
      shadow-camera-top={SHADOW_HALF}
      shadow-camera-bottom={-SHADOW_HALF}
      shadow-camera-near={5}
      shadow-camera-far={110}
      shadow-bias={-0.0004}
      shadow-normalBias={0.02}
    />
  );
}
