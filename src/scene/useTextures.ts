import { useEffect, useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Loads a seamless texture and returns a cloned instance configured for
 * repeating UV tiling in sRGB color space. Cleans up the clone on unmount.
 */
export function useRepeatingTexture(
  url: string,
  repeat: [number, number] = [1, 1],
  isData = false
): THREE.Texture {
  const baseTexture = useTexture(url);
  const [rx, ry] = repeat;

  const cloned = useMemo(() => {
    const tex = baseTexture.clone();
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = isData ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    tex.repeat.set(rx, ry);
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }, [baseTexture, rx, ry, isData]);

  useEffect(() => {
    return () => {
      cloned.dispose();
    };
  }, [cloned]);

  return cloned;
}
