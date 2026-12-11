import { useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Module-level cache for configured repeating texture clones so switching
 * scenes (Uni <-> CC <-> Interiors) never disposes and re-uploads GPU textures.
 */
const configuredCache = new Map<string, THREE.Texture>();

/**
 * Loads a seamless texture and returns a cached repeating instance in sRGB
 * (or linear NoColorSpace for normal/data maps).
 */
export function useRepeatingTexture(
  url: string,
  repeat: [number, number] = [1, 1],
  isData = false
): THREE.Texture {
  const baseTexture = useTexture(url);
  const [rx, ry] = repeat;

  return useMemo(() => {
    const key = `${url}|${rx}|${ry}|${isData ? 'data' : 'srgb'}`;
    const existing = configuredCache.get(key);
    if (existing) return existing;

    const tex = baseTexture.clone();
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = isData ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    tex.repeat.set(rx, ry);
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    configuredCache.set(key, tex);
    return tex;
  }, [baseTexture, url, rx, ry, isData]);
}
