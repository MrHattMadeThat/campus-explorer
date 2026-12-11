import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BEACH_WATERLINE_Z, SEAWALL_MAX_X, SEAWALL_MIN_X, SEAWALL_Z, WATER_Y } from './world';

/** Direction TO the sun (matches the key light in the courtyard scene). */
export const SUN_DIR = new THREE.Vector3(-22, 34, 20).normalize();

const vertexShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying float vCrest;
  #include <fog_pars_vertex>

  float wave(vec2 p, vec2 dir, float freq, float amp, float speed, inout vec2 grad) {
    float ph = dot(dir, p) * freq + uTime * speed;
    grad += dir * freq * amp * cos(ph);
    return amp * sin(ph);
  }

  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vec2 g = vec2(0.0);
    float h = 0.0;
    h += wave(wp.xz, normalize(vec2(0.25, 1.0)), 0.16, 0.16, 1.05, g);
    h += wave(wp.xz, normalize(vec2(-0.75, 0.6)), 0.29, 0.07, 1.6, g);
    h += wave(wp.xz, normalize(vec2(0.9, 0.3)), 0.53, 0.035, 2.3, g);
    // Calm the water right against the seawall / beach so it doesn't climb the wall.
    float calm = smoothstep(${SEAWALL_Z.toFixed(1)}, ${(SEAWALL_Z + 8).toFixed(1)}, wp.z);
    h *= mix(0.35, 1.0, calm);
    g *= mix(0.35, 1.0, calm);
    wp.y += h;
    vWorld = wp.xyz;
    vNormalW = normalize(vec3(-g.x, 1.0, -g.y));
    vCrest = h;
    vec4 mvPosition = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uShallow;
  uniform vec3 uSky;
  uniform vec3 uSunDir;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying float vCrest;
  #include <common>
  #include <fog_pars_fragment>

  void main() {
    // Small animated ripples on top of the big swell.
    vec3 n = vNormalW;
    n.x += sin(vWorld.x * 1.7 + uTime * 2.1) * sin(vWorld.z * 1.3 - uTime * 1.4) * 0.06;
    n.z += sin(vWorld.z * 2.3 + uTime * 1.8) * sin(vWorld.x * 0.9 + uTime * 1.1) * 0.06;
    n = normalize(n);

    vec3 v = normalize(cameraPosition - vWorld);
    float fres = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 5.0);

    // Shallow turquoise near the shore, deep blue out in the bay.
    float offshore = smoothstep(${SEAWALL_Z.toFixed(1)}, ${(SEAWALL_Z + 55).toFixed(1)}, vWorld.z);
    vec3 col = mix(uShallow, uDeep, offshore);
    col += vec3(0.10, 0.14, 0.14) * clamp(vCrest * 3.0, 0.0, 1.0);
    col = mix(col, uSky, fres * 0.35);

    // Stylised sun glints.
    vec3 r = reflect(-uSunDir, n);
    float spec = pow(max(dot(r, v), 0.0), 180.0);
    col += vec3(1.0, 0.97, 0.88) * spec * 1.6;

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

/** The whole sea: one subdivided plane with gentle vertex waves. */
export function Sea() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        fog: true,
        uniforms: THREE.UniformsUtils.merge([
          THREE.UniformsLib.fog,
          {
            uTime: { value: 0 },
            uDeep: { value: new THREE.Color('#145f99') },
            uShallow: { value: new THREE.Color('#2bb3c0') },
            uSky: { value: new THREE.Color('#cfe8f7') },
            uSunDir: { value: SUN_DIR.clone() },
          },
        ]),
      }),
    []
  );

  const geometry = useMemo(() => {
    // Smooth low-frequency waves need far fewer vertices while looking identical.
    const geo = new THREE.PlaneGeometry(420, 260, 96, 64);
    geo.rotateX(-Math.PI / 2);
    geo.translate(10, WATER_Y, 32 + 130);
    return geo;
  }, []);

  useEffect(
    () => () => {
      material.dispose();
      geometry.dispose();
    },
    [material, geometry]
  );

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
  });

  return <mesh geometry={geometry} material={material} frustumCulled={false} />;
}

/** White foam lapping at the seawall and rolling up the beach. */
export function ShoreFoam() {
  const wallRef = useRef<THREE.MeshBasicMaterial>(null);
  const beachRef = useRef<THREE.Mesh>(null);
  const beachMatRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (wallRef.current) wallRef.current.opacity = 0.35 + 0.2 * Math.sin(t * 1.3);
    if (beachRef.current) {
      const s = Math.sin(t * 0.7);
      beachRef.current.position.z = BEACH_WATERLINE_Z - 0.6 + s * 0.9;
      beachRef.current.position.y = WATER_Y + 0.12 + s * 0.06;
    }
    if (beachMatRef.current) beachMatRef.current.opacity = 0.18 + 0.14 * Math.cos(t * 0.7);
  });

  const wallLen = SEAWALL_MAX_X - SEAWALL_MIN_X;
  const beachLen = 34;

  return (
    <>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[(SEAWALL_MIN_X + SEAWALL_MAX_X) / 2, WATER_Y + 0.14, SEAWALL_Z + 0.85]}
      >
        <planeGeometry args={[wallLen, 0.9]} />
        <meshBasicMaterial ref={wallRef} color="#ffffff" transparent opacity={0.4} depthWrite={false} />
      </mesh>
      <mesh
        ref={beachRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[SEAWALL_MIN_X - beachLen / 2, WATER_Y + 0.12, BEACH_WATERLINE_Z - 0.6]}
      >
        <planeGeometry args={[beachLen, 2.2]} />
        <meshBasicMaterial ref={beachMatRef} color="#ffffff" transparent opacity={0.5} depthWrite={false} />
      </mesh>
    </>
  );
}
