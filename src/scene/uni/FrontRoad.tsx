import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { GATE_HALF, GATE_X, WALL } from './layout';
import { compose, useInstanceMatrices } from './instancing';

const ROAD_Z0 = WALL.maxZ + 4.8; // 59.3 (curb edge)
const ROAD_W = 9.2;
const ROAD_CENTER_Z = ROAD_Z0 + ROAD_W / 2; // 63.9
const ROAD_LEN = 360;

/**
 * University Avenue running east-west along the front of Maplewood University,
 * complete with sidewalks, curbs, crosswalk, lane markings, bus pull-out bay,
 * and a covered timber-and-glass campus shuttle shelter.
 */
export function FrontRoad() {
  const { dashes, crosswalk, curbPosts, farLamps } = useMemo(() => {
    const dashes: THREE.Matrix4[] = [];
    for (let x = -150; x <= 150; x += 6) {
      if (Math.abs(x - GATE_X) < 5.5) continue; // clear of crosswalk
      dashes.push(compose(x, 0.032, ROAD_CENTER_Z, -Math.PI / 2, 0, 0, 2.8, 0.14, 1));
    }
    const crosswalk: THREE.Matrix4[] = [];
    for (let z = ROAD_Z0 + 0.9; z <= ROAD_Z0 + ROAD_W - 0.9; z += 0.95) {
      crosswalk.push(compose(GATE_X, 0.033, z, -Math.PI / 2, 0, 0, 4.2, 0.45, 1));
    }
    const curbPosts: THREE.Matrix4[] = [];
    for (const x of [-15.5, -12.5, -6.5, -4.5, 4.5, 6.5]) {
      curbPosts.push(compose(x, 0.42, ROAD_Z0 - 0.45, 0, 0, 0, 1));
    }
    const farLamps: THREE.Matrix4[] = [];
    for (let x = -54; x <= 54; x += 18) {
      farLamps.push(compose(x, 2.2, ROAD_Z0 + ROAD_W + 1.4, 0, 0, 0, 1));
    }
    return { dashes, crosswalk, curbPosts, farLamps };
  }, []);

  const dashRef = useRef<THREE.InstancedMesh>(null);
  const crossRef = useRef<THREE.InstancedMesh>(null);
  const postRef = useRef<THREE.InstancedMesh>(null);
  const lampRef = useRef<THREE.InstancedMesh>(null);
  useInstanceMatrices(dashRef, dashes);
  useInstanceMatrices(crossRef, crosswalk);
  useInstanceMatrices(postRef, curbPosts);
  useInstanceMatrices(lampRef, farLamps);

  const shelterX = -9.6;
  const shelterZ = WALL.maxZ + 2.15;

  return (
    <group>
      {/* Main north sidewalk along campus wall */}
      <mesh position={[0, 0.06, WALL.maxZ + 2.4]} receiveShadow>
        <boxGeometry args={[ROAD_LEN, 0.12, 4.8]} />
        <meshStandardMaterial color="#d2cbc0" roughness={0.92} />
      </mesh>
      {/* Sidewalk curb lip */}
      <mesh position={[0, 0.09, ROAD_Z0 - 0.12]} castShadow receiveShadow>
        <boxGeometry args={[ROAD_LEN, 0.18, 0.24]} />
        <meshStandardMaterial color="#b9b1a3" roughness={0.88} />
      </mesh>

      {/* Gate entrance stone apron connecting sidewalk to avenue */}
      <mesh position={[GATE_X, 0.065, WALL.maxZ + 0.6]} receiveShadow>
        <boxGeometry args={[GATE_HALF * 2 + 4.4, 0.13, 3.6]} />
        <meshStandardMaterial color="#dcd3c1" roughness={0.86} />
      </mesh>

      {/* Main asphalt roadway */}
      <mesh position={[0, 0.02, ROAD_CENTER_Z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[ROAD_LEN, ROAD_W]} />
        <meshStandardMaterial color="#363b42" roughness={0.93} metalness={0.04} />
      </mesh>

      {/* Subtle darker tire wear tracks */}
      {[-2.2, 2.2].map((dz) => (
        <mesh
          key={dz}
          position={[0, 0.024, ROAD_CENTER_Z + dz]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[ROAD_LEN, 1.5]} />
          <meshStandardMaterial color="#2e333a" roughness={0.96} transparent opacity={0.45} />
        </mesh>
      ))}

      {/* Road edge white lines */}
      {[ROAD_Z0 + 0.35, ROAD_Z0 + ROAD_W - 0.35].map((z) => (
        <mesh key={z} position={[0, 0.03, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[ROAD_LEN, 0.12]} />
          <meshStandardMaterial color="#e5e7eb" roughness={0.8} />
        </mesh>
      ))}

      {/* Bus bay painted box */}
      <mesh position={[-9.5, 0.028, ROAD_Z0 + 1.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.2, 2.7]} />
        <meshStandardMaterial color="#2c323a" roughness={0.92} />
      </mesh>
      <mesh position={[-9.5, 0.032, ROAD_Z0 + 2.85]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9.2, 0.14]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.7} />
      </mesh>

      {/* Center dashed yellow line */}
      <instancedMesh ref={dashRef} args={[undefined, undefined, dashes.length]}>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial color="#eab308" roughness={0.75} />
      </instancedMesh>

      {/* Crosswalk stripes */}
      <instancedMesh ref={crossRef} args={[undefined, undefined, crosswalk.length]}>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.8} />
      </instancedMesh>

      {/* Opposite (south) sidewalk & curb */}
      <mesh position={[0, 0.06, ROAD_Z0 + ROAD_W + 1.4]} receiveShadow>
        <boxGeometry args={[ROAD_LEN, 0.12, 2.8]} />
        <meshStandardMaterial color="#c9c2b6" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.09, ROAD_Z0 + ROAD_W + 0.12]} castShadow receiveShadow>
        <boxGeometry args={[ROAD_LEN, 0.18, 0.24]} />
        <meshStandardMaterial color="#b3aba0" roughness={0.88} />
      </mesh>

      {/* Bollards along gate & bus stop curb */}
      <instancedMesh ref={postRef} args={[undefined, undefined, curbPosts.length]} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 0.84, 10]} />
        <meshStandardMaterial color="#2a313b" roughness={0.5} metalness={0.5} />
      </instancedMesh>

      {/* Simple streetlamp poles on far side of road */}
      <instancedMesh ref={lampRef} args={[undefined, undefined, farLamps.length]} castShadow>
        <cylinderGeometry args={[0.06, 0.09, 4.4, 8]} />
        <meshStandardMaterial color="#2a313b" roughness={0.5} metalness={0.5} />
      </instancedMesh>

      {/* Covered Campus Shuttle Bus Shelter */}
      <group position={[shelterX, 0.12, shelterZ]}>
        {/* Timber & dark-iron structural frame */}
        {[-2.1, 0, 2.1].map((px) => (
          <mesh key={`back-${px}`} position={[px, 1.35, -0.75]} castShadow>
            <boxGeometry args={[0.14, 2.7, 0.14]} />
            <meshStandardMaterial color="#242930" roughness={0.45} metalness={0.55} />
          </mesh>
        ))}
        {[-2.1, 2.1].map((px) => (
          <mesh key={`front-${px}`} position={[px, 1.3, 0.75]} castShadow>
            <boxGeometry args={[0.12, 2.6, 0.12]} />
            <meshStandardMaterial color="#242930" roughness={0.45} metalness={0.55} />
          </mesh>
        ))}

        {/* Tempered glass back & side windbreak panels */}
        <mesh position={[0, 1.35, -0.74]}>
          <boxGeometry args={[4.1, 2.25, 0.05]} />
          <meshStandardMaterial
            color="#d8eef8"
            transparent
            opacity={0.32}
            roughness={0.1}
            metalness={0.15}
            depthWrite={false}
          />
        </mesh>
        {[-2.1, 2.1].map((sx) => (
          <mesh key={`side-${sx}`} position={[sx, 1.35, 0]}>
            <boxGeometry args={[0.05, 2.25, 1.4]} />
            <meshStandardMaterial
              color="#d8eef8"
              transparent
              opacity={0.3}
              roughness={0.1}
              metalness={0.15}
              depthWrite={false}
            />
          </mesh>
        ))}

        {/* Sloped copper-trimmed roof canopy */}
        <mesh position={[0, 2.74, 0.05]} rotation={[0.08, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.7, 0.14, 2.05]} />
          <meshStandardMaterial color="#2d3a3a" roughness={0.55} metalness={0.3} />
        </mesh>
        <mesh position={[0, 2.83, 0.05]} rotation={[0.08, 0, 0]} castShadow>
          <boxGeometry args={[4.8, 0.06, 2.12]} />
          <meshStandardMaterial color="#5e8d7d" roughness={0.5} metalness={0.35} />
        </mesh>

        {/* Warm wooden waiting bench inside shelter */}
        <mesh position={[0, 0.48, -0.35]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.08, 0.5]} />
          <meshStandardMaterial color="#8d5b34" roughness={0.78} />
        </mesh>
        {[-1.3, 0, 1.3].map((lx) => (
          <mesh key={lx} position={[lx, 0.24, -0.35]} castShadow>
            <boxGeometry args={[0.1, 0.48, 0.42]} />
            <meshStandardMaterial color="#242930" roughness={0.5} metalness={0.5} />
          </mesh>
        ))}

        {/* Transit route schedule board on back panel */}
        <mesh position={[1.1, 1.45, -0.68]}>
          <boxGeometry args={[1.1, 0.85, 0.06]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} />
        </mesh>
        <mesh position={[1.1, 1.45, -0.64]}>
          <planeGeometry args={[0.96, 0.72]} />
          <meshStandardMaterial
            color="#f8fafc"
            emissive="#fef3c7"
            emissiveIntensity={0.25}
            roughness={0.5}
          />
        </mesh>

        {/* Warm ceiling light strip inside shelter */}
        <mesh position={[0, 2.65, 0]}>
          <boxGeometry args={[2.2, 0.05, 0.16]} />
          <meshStandardMaterial
            color="#fff7d6"
            emissive="#fbbf24"
            emissiveIntensity={0.85}
          />
        </mesh>
      </group>
    </group>
  );
}
