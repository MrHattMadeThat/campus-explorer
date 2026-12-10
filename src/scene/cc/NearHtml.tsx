import { useRef, type ReactNode } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const _v = new THREE.Vector3();

/**
 * drei <Html> that only shows while the camera is within `maxDistance`.
 * HTML labels draw on top of everything, so in the big outdoor world a
 * far-off sign would otherwise float over hills and the lighthouse.
 * Visibility is toggled on the DOM directly (no re-render, no unmount).
 */
export function NearHtml({
  position,
  maxDistance = 42,
  distanceFactor = 15,
  children,
}: {
  position: [number, number, number];
  maxDistance?: number;
  distanceFactor?: number;
  children: ReactNode;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const divRef = useRef<HTMLDivElement>(null);
  const shownRef = useRef<boolean | null>(null);
  useFrame(({ camera }) => {
    const group = groupRef.current;
    const div = divRef.current;
    if (!group || !div) return;
    group.getWorldPosition(_v);
    const near = _v.distanceToSquared(camera.position) < maxDistance * maxDistance;
    if (near !== shownRef.current) {
      shownRef.current = near;
      div.style.visibility = near ? 'visible' : 'hidden';
    }
  });
  return (
    <group ref={groupRef} position={position}>
      <Html center distanceFactor={distanceFactor} zIndexRange={[10, 0]}>
        <div ref={divRef}>{children}</div>
      </Html>
    </group>
  );
}
