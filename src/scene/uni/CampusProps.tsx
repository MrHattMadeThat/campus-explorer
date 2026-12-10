import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useGameStore } from '../../store/gameStore';
import { WorldSign } from '../../ui/WorldSign';
import { NearHtml } from '../cc/NearHtml';
import { compose, useInstanceMatrices } from './instancing';
import { WALL } from './layout';

/**
 * Lived-in campus micro-props: welcome directory kiosk, wayfinding fingerpost,
 * bike racks, lamp-post university banners, and trash/recycling bin pairs.
 */
export function CampusProps() {
  const openMap = useGameStore((s) => s.openMap);

  const { binBodies, binLids, bannerFrames, bannerCloths } = useMemo(() => {
    const binSpots: [number, number][] = [
      [-6.8, WALL.maxZ + 2.0], // beside bus shelter
      [4.5, 49.5], // by main gate
      [-6.5, 44.5], // Student Center terrace
      [-5.2, 6.0], // Quad SW
      [5.2, -6.5], // Quad NE
    ];
    const binBodies: THREE.Matrix4[] = [];
    const binLids: THREE.Matrix4[] = [];
    for (const [bx, bz] of binSpots) {
      binBodies.push(compose(bx, 0.42, bz, 0, 0, 0, 1));
      binLids.push(compose(bx, 0.87, bz, 0, 0, 0, 1));
    }

    // Vertical university banners along Maple Avenue lamps
    const bannerSpots: [number, number, number][] = [
      [-3.2, 24, 1],
      [3.2, 24, -1],
      [-3.2, 33, 1],
      [3.2, 33, -1],
      [3.2, 42, -1],
      [-3.2, 50.5, 1],
      [3.2, 50.5, -1],
    ];
    const bannerFrames: THREE.Matrix4[] = [];
    const bannerCloths: THREE.Matrix4[] = [];
    for (const [lx, lz, dir] of bannerSpots) {
      bannerFrames.push(compose(lx + dir * 0.28, 2.72, lz, 0, 0, 0, 0.56, 0.04, 0.04));
      bannerFrames.push(compose(lx + dir * 0.28, 1.92, lz, 0, 0, 0, 0.56, 0.04, 0.04));
      bannerCloths.push(compose(lx + dir * 0.30, 2.32, lz, 0, 0, 0, 0.46, 0.76, 0.025));
    }
    return { binBodies, binLids, bannerFrames, bannerCloths };
  }, []);

  const binBodyRef = useRef<THREE.InstancedMesh>(null);
  const binLidRef = useRef<THREE.InstancedMesh>(null);
  const bannerFrameRef = useRef<THREE.InstancedMesh>(null);
  const bannerClothRef = useRef<THREE.InstancedMesh>(null);
  useInstanceMatrices(binBodyRef, binBodies);
  useInstanceMatrices(binLidRef, binLids);
  useInstanceMatrices(bannerFrameRef, bannerFrames);
  useInstanceMatrices(bannerClothRef, bannerCloths);

  return (
    <group>
      {/* Interactive Campus Directory Map Kiosk just inside the Main Gate */}
      <group
        position={[4.6, 0, 48.2]}
        rotation={[0, -Math.PI * 0.18, 0]}
        onClick={(e) => {
          e.stopPropagation();
          openMap('map');
        }}
      >
        {[-0.85, 0.85].map((px) => (
          <mesh key={px} position={[px, 1.2, 0]} castShadow>
            <boxGeometry args={[0.14, 2.4, 0.14]} />
            <meshStandardMaterial color="#5c3a21" roughness={0.78} />
          </mesh>
        ))}
        {/* Display case */}
        <mesh position={[0, 1.45, 0]} castShadow>
          <boxGeometry args={[1.65, 1.15, 0.18]} />
          <meshStandardMaterial color="#3b2615" roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.45, 0.1]}>
          <planeGeometry args={[1.45, 0.96]} />
          <meshStandardMaterial
            color="#fef9e7"
            emissive="#fde68a"
            emissiveIntensity={0.28}
            roughness={0.5}
          />
        </mesh>
        {/* Copper-pitched kiosk roof */}
        <mesh position={[0, 2.52, 0]} castShadow>
          <boxGeometry args={[2.1, 0.12, 0.92]} />
          <meshStandardMaterial color="#4a7c6b" roughness={0.48} metalness={0.35} />
        </mesh>
        <NearHtml position={[0, 3.0, 0]} maxDistance={24} distanceFactor={11}>
          <WorldSign
            size="sm"
            tone="uni"
            icon="🗺️"
            title="Campus Directory"
            subtitle="Click to open map"
          />
        </NearHtml>
      </group>

      {/* Directional Wayfinding Fingerpost at the Quad Entrance */}
      <group position={[3.3, 0, 17.5]}>
        <mesh position={[0, 1.5, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.09, 3.0, 10]} />
          <meshStandardMaterial color="#232830" roughness={0.48} metalness={0.55} />
        </mesh>
        <mesh position={[0, 3.04, 0]}>
          <sphereGeometry args={[0.11, 10, 8]} />
          <meshStandardMaterial color="#d4a338" metalness={0.75} roughness={0.32} />
        </mesh>
        {[
          { y: 2.68, rot: 0, color: '#0f766e' }, // Library (North)
          { y: 2.42, rot: Math.PI / 2, color: '#7c3aed' }, // Humanities (West)
          { y: 2.16, rot: -Math.PI / 2, color: '#059669' }, // Science (East)
          { y: 1.9, rot: Math.PI * 0.85, color: '#d97706' }, // Student Center (SW)
        ].map((arm, idx) => (
          <group key={idx} position={[0, arm.y, 0]} rotation={[0, arm.rot, 0]}>
            <mesh position={[0, 0, -0.42]} castShadow>
              <boxGeometry args={[0.06, 0.18, 0.78]} />
              <meshStandardMaterial color={arm.color} roughness={0.5} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Bike Racks outside Student Center & Library */}
      {[
        { pos: [-17.4, 0, 42.6] as [number, number, number], rot: 0 },
        { pos: [7.6, 0, -15.8] as [number, number, number], rot: Math.PI / 2 },
      ].map((rack, rIdx) => (
        <group key={rIdx} position={rack.pos} rotation={[0, rack.rot, 0]}>
          <mesh position={[0, 0.03, 0]} receiveShadow>
            <boxGeometry args={[2.6, 0.06, 0.9]} />
            <meshStandardMaterial color="#c4bcb0" roughness={0.9} />
          </mesh>
          {[-0.9, -0.3, 0.3, 0.9].map((hx) => (
            <mesh key={hx} position={[hx, 0.38, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
              <torusGeometry args={[0.34, 0.03, 6, 14, Math.PI]} />
              <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.38} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Instanced Trash/Recycling Bins */}
      <instancedMesh ref={binBodyRef} args={[undefined, undefined, binBodies.length]} castShadow>
        <cylinderGeometry args={[0.26, 0.23, 0.84, 12]} />
        <meshStandardMaterial color="#2f4f3e" roughness={0.65} metalness={0.2} />
      </instancedMesh>
      <instancedMesh ref={binLidRef} args={[undefined, undefined, binLids.length]} castShadow>
        <cylinderGeometry args={[0.29, 0.29, 0.08, 12]} />
        <meshStandardMaterial color="#1f2937" roughness={0.5} metalness={0.45} />
      </instancedMesh>

      {/* Instanced Lamp-post Campus Banners */}
      <instancedMesh ref={bannerFrameRef} args={[undefined, undefined, bannerFrames.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#232830" metalness={0.6} roughness={0.4} />
      </instancedMesh>
      <instancedMesh ref={bannerClothRef} args={[undefined, undefined, bannerCloths.length]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#9f2b2b" roughness={0.78} />
      </instancedMesh>
    </group>
  );
}
