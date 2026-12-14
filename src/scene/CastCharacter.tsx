import { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';

export const CAST_MODELS = [
  'char_pilot',
  'ped_adult_a',
  'ped_adult_b',
  'ped_adult_c',
  'ped_elder_a',
  'ped_elder_b',
  'ped_kid_a',
] as const;

export type CastModelId = (typeof CAST_MODELS)[number];

export interface CastCharacterProps {
  model?: string; // e.g. 'ped_adult_a', 'ped_adult_b', 'ped_adult_c', 'ped_elder_a', 'ped_elder_b', 'ped_kid_a', 'char_pilot'
  outfitTint?: string;
  scale?: number;
  walking?: boolean;
  phaseOffset?: number;
}

interface PilotPreset {
  body: string;
  hair: string;
  top: string;
  bottoms: string;
  shoes: string;
}

const PILOT_PRESETS: PilotPreset[] = [
  {
    body: 'body-girl',
    hair: 'hair-ponytail',
    top: 'top-hoodie',
    bottoms: 'bottoms-trousers',
    shoes: 'shoes-sneaker',
  },
  {
    body: 'body-boy',
    hair: 'hair-quiff',
    top: 'top-sweater',
    bottoms: 'bottoms-trousers',
    shoes: 'shoes-hightop',
  },
  {
    body: 'body-girl',
    hair: 'hair-bob',
    top: 'top-sweater',
    bottoms: 'bottoms-shorts',
    shoes: 'shoes-sneaker',
  },
  {
    body: 'body-boy',
    hair: 'hair-crop',
    top: 'top-hoodie',
    bottoms: 'bottoms-shorts',
    shoes: 'shoes-hightop',
  },
];

const PILOT_SLOT_PREFIXES = ['body-', 'hair-', 'top-', 'bottoms-', 'shoes-'] as const;
const PED_TINTABLE_PARTS = new Set(['torso', 'skirt', 'arm_l', 'arm_r']);

function isPilotNodeVisible(nodeName: string, preset: PilotPreset): boolean {
  const matchedSlot = PILOT_SLOT_PREFIXES.find((prefix) => nodeName.startsWith(prefix));
  if (!matchedSlot) return true; // Keep base_* and rig/bone nodes visible

  if (matchedSlot === 'body-') return nodeName.startsWith(`${preset.body}_`);
  if (matchedSlot === 'hair-') return nodeName.startsWith(`${preset.hair}_`);
  if (matchedSlot === 'top-') return nodeName.startsWith(`${preset.top}_`);
  if (matchedSlot === 'bottoms-') return nodeName.startsWith(`${preset.bottoms}_`);
  if (matchedSlot === 'shoes-') return nodeName.startsWith(`${preset.shoes}_`);
  return true;
}

export function CastCharacter({
  model = 'ped_adult_a',
  outfitTint,
  scale = 1,
  walking = false,
  phaseOffset = 0,
}: CastCharacterProps) {
  const url = `./models/cast/${model}.glb`;
  const gltf = useGLTF(url);
  const rootRef = useRef<THREE.Group>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);

  const presetIndex = useMemo(() => {
    if (phaseOffset === 0) return 0;
    return Math.abs(Math.round(phaseOffset * 10)) % PILOT_PRESETS.length;
  }, [phaseOffset]);

  const { clonedScene, clonedMaterials, isSkinned, yOffset } = useMemo(() => {
    let hasSkinned = false;
    gltf.scene.traverse((child) => {
      if ((child as THREE.SkinnedMesh).isSkinnedMesh) {
        hasSkinned = true;
      }
    });

    const clone = hasSkinned ? SkeletonUtils.clone(gltf.scene) : gltf.scene.clone(true);
    const createdMaterials: THREE.Material[] = [];
    const isPilot = model === 'char_pilot';
    const pilotPreset = PILOT_PRESETS[presetIndex];

    const tintColor = outfitTint ? new THREE.Color(outfitTint) : null;
    const subtlePedTint = tintColor
      ? new THREE.Color('#ffffff').lerp(tintColor, 0.22)
      : null;

    clone.traverse((child) => {
      const name = child.name || '';

      // Hide alternate face emotion decals on ped_* models (keep only friendly/calm face)
      if (name.startsWith('face_')) {
        child.visible = name === 'face_calm';
      }

      // Hide alternate modular outfit/hair/body slots on char_pilot
      if (isPilot && (child as THREE.Mesh).isMesh) {
        child.visible = isPilotNodeVisible(name, pilotPreset);
      }

      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        // Skinned meshes animated by bones can clip frustum if bounds aren't updated
        if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) {
          mesh.frustumCulled = false;
        }

        const hasVertexColors = Boolean(mesh.geometry?.getAttribute('color'));

        const cloneMaterial = (mat: THREE.Material): THREE.Material => {
          const matClone = mat.clone();
          createdMaterials.push(matClone);

          if ('vertexColors' in matClone && hasVertexColors) {
            (matClone as THREE.MeshStandardMaterial).vertexColors = true;
          }

          if (tintColor && 'color' in matClone) {
            const stdMat = matClone as THREE.MeshStandardMaterial;
            if (isPilot) {
              // Preserve char_pilot's two-tone stylized top shading while applying outfitTint
              if (stdMat.name.startsWith('M_tint_a_shade')) {
                stdMat.color.copy(tintColor).multiplyScalar(0.7);
              } else if (stdMat.name.startsWith('M_tint_a')) {
                stdMat.color.copy(tintColor);
              }
            } else if (subtlePedTint && PED_TINTABLE_PARTS.has(name)) {
              // Subtle tint on torso/sleeves/skirt without washing out stylized vertex colors
              stdMat.color.copy(subtlePedTint);
            }
          }

          matClone.needsUpdate = true;
          return matClone;
        };

        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map(cloneMaterial);
        } else if (mesh.material) {
          mesh.material = cloneMaterial(mesh.material);
        }
      }
    });

    // Ground static models cleanly at y = 0 if needed
    let computedYOffset = 0;
    if (!hasSkinned) {
      clone.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(clone);
      if (Number.isFinite(box.min.y) && Math.abs(box.min.y) > 0.005) {
        computedYOffset = -box.min.y;
      }
    }

    return {
      clonedScene: clone,
      clonedMaterials: createdMaterials,
      isSkinned: hasSkinned,
      yOffset: computedYOffset,
    };
  }, [gltf.scene, model, outfitTint, presetIndex]);

  // Dispose uniquely cloned materials on unmount / rebuild
  useEffect(() => {
    return () => {
      clonedMaterials.forEach((m) => m.dispose());
    };
  }, [clonedMaterials]);

  // Drive built-in skeletal animations when available (e.g. char_pilot idle / walk)
  useEffect(() => {
    if (!isSkinned || !gltf.animations || gltf.animations.length === 0) {
      mixerRef.current = null;
      return;
    }

    const mixer = new THREE.AnimationMixer(clonedScene);
    mixerRef.current = mixer;

    const targetName = walking ? 'walk' : 'idle';
    const clip =
      gltf.animations.find((a) => a.name.toLowerCase() === targetName) ??
      gltf.animations.find((a) => a.name.toLowerCase().includes(targetName)) ??
      gltf.animations[0];

    if (clip) {
      const action = mixer.clipAction(clip);
      action.reset().play();
      if (phaseOffset !== 0 && clip.duration > 0) {
        action.time = Math.abs(phaseOffset) % clip.duration;
      }
    }

    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(clonedScene);
      mixerRef.current = null;
    };
  }, [clonedScene, gltf.animations, isSkinned, walking, phaseOffset]);

  // Lively idle breathing + walking bob/sway (and skeletal mixer update)
  useFrame((state, delta) => {
    if (mixerRef.current) {
      mixerRef.current.update(Math.min(delta, 0.05));
    }

    const root = rootRef.current;
    if (!root) return;

    const t = state.clock.getElapsedTime();
    if (walking) {
      const stride = t * 9.5 + phaseOffset;
      root.position.y = yOffset + (isSkinned ? 0 : Math.abs(Math.sin(stride)) * 0.09);
      root.rotation.x = isSkinned ? 0.04 : 0.08;
      root.rotation.z = Math.sin(stride) * (isSkinned ? 0.025 : 0.045);
      root.scale.set(scale, scale, scale);
    } else {
      const breathe = 1 + Math.sin(t * 2.1 + phaseOffset) * 0.012;
      root.position.y = yOffset + (isSkinned ? 0 : Math.sin(t * 1.45 + phaseOffset) * 0.012);
      root.rotation.x = 0;
      root.rotation.z = Math.sin(t * 1.05 + phaseOffset) * 0.014;
      root.scale.set(scale, scale * (isSkinned ? 1 : breathe), scale);
    }
  });

  return (
    <group ref={rootRef} scale={[scale, scale, scale]} position={[0, yOffset, 0]}>
      <primitive object={clonedScene} />
    </group>
  );
}

// Preload all cast character GLBs
for (const id of CAST_MODELS) {
  useGLTF.preload(`./models/cast/${id}.glb`);
}
