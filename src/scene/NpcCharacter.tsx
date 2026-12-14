import { useEffect, useMemo, useRef, useState } from 'react';
import { Html, useGLTF } from '@react-three/drei';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { WorldSign } from '../ui/WorldSign';
import type { NpcData } from '../types/game';
import { LOCATIONS } from '../data/campuses';
import { useGameStore } from '../store/gameStore';

export interface NpcCharacterProps {
  npc: NpcData;
  position?: [number, number, number];
  rotationY?: number;
  onInteract?: () => void;
}

const NPC_MODEL_URL = './models/npc-base.glb';

export function NpcCharacter({
  npc,
  position = [0, 0, 0],
  rotationY = 0,
  onInteract,
}: NpcCharacterProps) {
  const { scene } = useGLTF(NPC_MODEL_URL);
  const openNpc = useGameStore((s) => s.openNpc);
  const completedTaskIds = useGameStore((s) => s.completedTaskIds);
  const [hovered, setHovered] = useState(false);

  const bodyRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const talkTask =
    LOCATIONS[npc.sceneId]?.tasks.find((t) => t.type === 'talk' && t.npcId === npc.id) ??
    LOCATIONS[npc.sceneId]?.tasks.find((t) => t.type === 'talk' && !t.npcId);
  const hasTalked = talkTask ? completedTaskIds.includes(talkTask.id) : false;

  // Clone scene and materials uniquely per NPC instance
  const { clonedScene, clonedMaterials } = useMemo(() => {
    const clone = scene.clone(true);
    const createdMaterials: THREE.Material[] = [];

    const colorMap: Record<string, string> = {
      Skin: npc.skinColor,
      Outfit: npc.outfitColor,
      Pants: npc.pantsColor,
      Hair: npc.hairColor,
      Accent: npc.accentColor,
    };

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        // Toggle glasses meshes
        if (mesh.name.toLowerCase().includes('glasses')) {
          mesh.visible = Boolean(npc.hasGlasses);
        }

        const applyRecolor = (mat: THREE.Material): THREE.Material => {
          const matClone = mat.clone();
          createdMaterials.push(matClone);
          const matchedKey = Object.keys(colorMap).find(
            (key) => matClone.name === key || matClone.name.startsWith(`${key}.`)
          );
          if (matchedKey && 'color' in matClone) {
            (matClone as THREE.MeshStandardMaterial).color.set(colorMap[matchedKey]);
          }
          return matClone;
        };

        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map(applyRecolor);
        } else if (mesh.material) {
          mesh.material = applyRecolor(mesh.material);
        }
      }
    });

    return { clonedScene: clone, clonedMaterials: createdMaterials };
  }, [
    scene,
    npc.skinColor,
    npc.outfitColor,
    npc.pantsColor,
    npc.hairColor,
    npc.accentColor,
    npc.hasGlasses,
  ]);

  // Dispose uniquely cloned materials on unmount
  useEffect(() => {
    return () => {
      clonedMaterials.forEach((m) => m.dispose());
    };
  }, [clonedMaterials]);

  // Cursor management
  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = 'pointer';
    }
    return () => {
      if (hovered) {
        document.body.style.cursor = 'auto';
      }
    };
  }, [hovered]);

  // Gentle idle breathing + floor ring pulse
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (bodyRef.current) {
      const breathe = 1 + Math.sin(t * 2.1) * 0.012;
      bodyRef.current.scale.set(1, breathe, 1);
      bodyRef.current.position.y = Math.sin(t * 1.4) * 0.015;
    }
    if (ringRef.current) {
      const pulse = 1 + Math.sin(t * 2.6) * 0.06;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (onInteract) {
      onInteract();
    } else {
      openNpc(npc.id);
    }
  };

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Animated character mesh */}
      <group ref={bodyRef}>
        <primitive object={clonedScene} />
      </group>

      {/* Forgiving invisible click hitbox */}
      <mesh
        position={[0, 0.95, 0]}
        onClick={handleClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
        }}
      >
        <cylinderGeometry args={[0.55, 0.55, 1.9, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Warm glowing floor ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <ringGeometry args={[0.52, 0.72, 32]} />
        <meshBasicMaterial
          color={hovered ? '#fde047' : hasTalked ? '#34d399' : '#fbbf24'}
          transparent
          opacity={hovered ? 0.85 : 0.55}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Floating clean nametag pill */}
      <Html
        position={[0, 2.25, 0]}
        center
        distanceFactor={9}
        zIndexRange={[10, 0]}
      >
        <WorldSign
          size="sm"
          tone={npc.campus === 'university' ? 'uni' : 'cc'}
          icon={hasTalked ? '✓' : '💬'}
          title={npc.name}
          subtitle={npc.roleBadge}
          hovered={hovered}
        />
      </Html>
    </group>
  );
}
