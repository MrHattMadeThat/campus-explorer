import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BLEACHERS, TRACK } from './layout';

function stadiumPath<T extends THREE.Path>(p: T, halfLen: number, r: number): T {
  p.moveTo(r, -halfLen);
  p.lineTo(r, halfLen);
  p.absarc(0, halfLen, r, 0, Math.PI, false);
  p.lineTo(-r, -halfLen);
  p.absarc(0, -halfLen, r, Math.PI, Math.PI * 2, false);
  return p;
}

/** Flat stadium-shaped ring in the XZ plane. */
function stadiumRing(halfLen: number, rOut: number, rIn: number, y: number) {
  const shape = stadiumPath(new THREE.Shape(), halfLen, rOut);
  shape.holes.push(stadiumPath(new THREE.Path(), halfLen, rIn));
  const g = new THREE.ShapeGeometry(shape, 24);
  g.rotateX(-Math.PI / 2);
  g.translate(0, y, 0);
  return g;
}

function flatBox(x: number, z: number, w: number, d: number, y: number) {
  const g = new THREE.PlaneGeometry(w, d);
  g.rotateX(-Math.PI / 2);
  g.translate(x, y, z);
  return g;
}

function RunningTrack() {
  const { cx, cz, halfLen, rOuter, rInner } = TRACK;
  const geos = useMemo(() => {
    const surface = stadiumRing(halfLen, rOuter, rInner, 0.03);
    const curb = stadiumRing(halfLen, rOuter + 0.3, rOuter, 0.028);
    const innerCurb = stadiumRing(halfLen, rInner, rInner - 0.25, 0.028);
    const lines: THREE.BufferGeometry[] = [];
    const lanes = 4;
    for (let i = 0; i <= lanes; i++) {
      const r = rInner + 0.06 + (i / lanes) * (rOuter - rInner - 0.12);
      lines.push(stadiumRing(halfLen, r + 0.04, r - 0.04, 0.036));
    }
    // start/finish line
    lines.push(flatBox(rInner + (rOuter - rInner) / 2, 0, rOuter - rInner, 0.25, 0.036));
    // football pitch markings
    const pw = 9.4;
    const pl = 26;
    const lw = 0.1;
    lines.push(flatBox(-pw / 2, 0, lw, pl, 0.02));
    lines.push(flatBox(pw / 2, 0, lw, pl, 0.02));
    lines.push(flatBox(0, -pl / 2, pw, lw, 0.02));
    lines.push(flatBox(0, pl / 2, pw, lw, 0.02));
    lines.push(flatBox(0, 0, pw, lw, 0.02));
    for (const s of [-1, 1]) {
      lines.push(flatBox(0, s * (pl / 2 - 2), 5, lw, 0.02));
      lines.push(flatBox(-2.5, s * (pl / 2 - 1), lw, 2, 0.02));
      lines.push(flatBox(2.5, s * (pl / 2 - 1), lw, 2, 0.02));
    }
    const circle = new THREE.RingGeometry(1.7, 1.8, 32);
    circle.rotateX(-Math.PI / 2);
    circle.translate(0, 0.02, 0);
    lines.push(circle);
    const white = mergeGeometries(lines)!;
    lines.forEach((g) => g.dispose());

    const stripes: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 8; i += 2) {
      stripes.push(flatBox(0, -pl / 2 + (i + 0.5) * (pl / 8), pw, pl / 8, 0.012));
    }
    const stripe = mergeGeometries(stripes)!;
    stripes.forEach((g) => g.dispose());
    return { surface, curb: mergeGeometries([curb, innerCurb])!, white, stripe };
  }, [halfLen, rOuter, rInner]);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  return (
    <group position={[cx, 0, cz]}>
      <mesh geometry={geos.surface} receiveShadow>
        <meshStandardMaterial color="#b9583c" roughness={0.95} />
      </mesh>
      <mesh geometry={geos.curb} receiveShadow>
        <meshStandardMaterial color="#e8e2d4" roughness={0.9} />
      </mesh>
      <mesh geometry={geos.white}>
        <meshStandardMaterial color="#fbfbf6" roughness={0.8} />
      </mesh>
      <mesh geometry={geos.stripe} receiveShadow>
        <meshStandardMaterial color="#9ccf63" transparent opacity={0.22} roughness={1} depthWrite={false} />
      </mesh>
      {[-1, 1].map((s) => (
        <Goal key={s} z={s * 13} facing={s} />
      ))}
    </group>
  );
}

function Goal({ z, facing }: { z: number; facing: number }) {
  const w = 3.6;
  const h = 1.7;
  const depth = 1.1;
  const mat = <meshStandardMaterial color="#ffffff" roughness={0.5} />;
  return (
    <group position={[0, 0, z]}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[(s * w) / 2, h / 2, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, h, 8]} />
          {mat}
        </mesh>
      ))}
      <mesh position={[0, h, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, w, 8]} />
        {mat}
      </mesh>
      {/* net */}
      <mesh position={[0, h / 2, facing * depth * 0.5]} rotation={[facing * -0.55, 0, 0]}>
        <planeGeometry args={[w, h * 1.12]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.35} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Bleachers() {
  const { x, z, w, len } = BLEACHERS;
  const tiers = 4;
  return (
    <group position={[x, 0, z]}>
      {Array.from({ length: tiers }, (_, i) => {
        // lowest tier on the east (track) side
        const tx = w / 2 - (i + 0.5) * (w / tiers);
        const top = 0.45 + i * 0.5;
        return (
          <group key={i}>
            <mesh position={[tx, top / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[w / tiers, top, len]} />
              <meshStandardMaterial color="#a3abb5" roughness={0.8} />
            </mesh>
            <mesh position={[tx + 0.05, top + 0.05, 0]} castShadow>
              <boxGeometry args={[0.45, 0.1, len - 0.2]} />
              <meshStandardMaterial color={i % 2 ? '#1d4ed8' : '#b91c1c'} roughness={0.6} />
            </mesh>
          </group>
        );
      })}
      {/* back rail */}
      <mesh position={[-w / 2, 2.6, 0]}>
        <boxGeometry args={[0.08, 0.08, len]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.5} roughness={0.4} />
      </mesh>
    </group>
  );
}

function Scoreboard() {
  const { cx, cz, halfLen, rOuter } = TRACK;
  const z = cz - halfLen - rOuter - 2.4;
  return (
    <group position={[cx, 0, z]}>
      {[-2.2, 2.2].map((px) => (
        <mesh key={px} position={[px, 2, 0]} castShadow>
          <boxGeometry args={[0.25, 4, 0.25]} />
          <meshStandardMaterial color="#374151" roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, 4.2, 0]} castShadow>
        <boxGeometry args={[5.6, 2.2, 0.35]} />
        <meshStandardMaterial color="#1f4d2e" roughness={0.7} />
      </mesh>
      <mesh position={[0, 5.45, 0]} castShadow>
        <boxGeometry args={[5.8, 0.35, 0.45]} />
        <meshStandardMaterial color="#b45309" roughness={0.6} />
      </mesh>
      {[-1.4, 1.4].map((px) => (
        <mesh key={px} position={[px, 4.1, 0.19]}>
          <boxGeometry args={[1.5, 1.1, 0.04]} />
          <meshStandardMaterial color="#111827" emissive="#fbbf24" emissiveIntensity={0.25} />
        </mesh>
      ))}
    </group>
  );
}

export function SportsGrounds() {
  return (
    <group>
      <RunningTrack />
      <Bleachers />
      <Scoreboard />
    </group>
  );
}
