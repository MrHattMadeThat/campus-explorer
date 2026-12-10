import { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';

export interface GlbPropProps {
  /** Model filename with or without `.glb` (e.g. "tree-oak" or "./models/tree-oak.glb") */
  model: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
  name?: string;
  onClick?: (e: ThreeEvent<MouseEvent>) => void;
  onPointerOver?: (e: ThreeEvent<PointerEvent>) => void;
  onPointerOut?: (e: ThreeEvent<PointerEvent>) => void;
}

function resolveModelUrl(model: string): string {
  if (model.startsWith('./') || model.startsWith('/') || model.startsWith('http')) {
    return model;
  }
  const withExt = model.endsWith('.glb') ? model : `${model}.glb`;
  return `./models/${withExt}`;
}

export function GlbProp({
  model,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  castShadow = true,
  receiveShadow = true,
  name,
  onClick,
  onPointerOver,
  onPointerOut,
}: GlbPropProps) {
  const url = resolveModelUrl(model);
  const { scene } = useGLTF(url);

  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = castShadow;
        mesh.receiveShadow = receiveShadow;
      }
    });
    return clone;
  }, [scene, castShadow, receiveShadow]);

  return (
    <primitive
      object={clonedScene}
      name={name}
      position={position}
      rotation={rotation}
      scale={scale}
      onClick={onClick}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
    />
  );
}
