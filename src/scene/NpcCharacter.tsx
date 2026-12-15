import { useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { WorldSign } from '../ui/WorldSign';
import type { NpcData } from '../types/game';
import { LOCATIONS } from '../data/campuses';
import { useGameStore } from '../store/gameStore';
import { CastCharacter, type CastAccessory } from './CastCharacter';

function getNpcAccessory(npc: NpcData): CastAccessory | undefined {
  switch (npc.id) {
    case 'chef-dante':
      return 'chef-hat';
    case 'inst-reyes':
    case 'inst-ray':
      return 'hard-hat';
    case 'capt-hannah':
      return 'captain-cap';
    case 'prof-brooks':
    case 'paramedic-luis':
      return 'stethoscope';
    case 'inst-tanya':
      return 'headset';
    default:
      return npc.hasGlasses ? 'glasses' : undefined;
  }
}

export interface NpcCharacterProps {
  npc: NpcData;
  position?: [number, number, number];
  rotationY?: number;
  onInteract?: () => void;
}

export function NpcCharacter({
  npc,
  position = [0, 0, 0],
  rotationY = 0,
  onInteract,
}: NpcCharacterProps) {
  const openNpc = useGameStore((s) => s.openNpc);
  const completedTaskIds = useGameStore((s) => s.completedTaskIds);
  const [hovered, setHovered] = useState(false);

  const ringRef = useRef<THREE.Mesh>(null);

  const talkTask =
    LOCATIONS[npc.sceneId]?.tasks.find((t) => t.type === 'talk' && t.npcId === npc.id) ??
    LOCATIONS[npc.sceneId]?.tasks.find((t) => t.type === 'talk' && !t.npcId);
  const hasTalked = talkTask ? completedTaskIds.includes(talkTask.id) : false;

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

  // Gentle floor ring pulse
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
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
      {/* Stylized cast character mesh with built-in idle animation */}
      <CastCharacter
        model={npc.castModel ?? 'ped_adult_a'}
        outfitTint={npc.outfitColor}
        skinColor={npc.skinColor}
        hairColor={npc.hairColor}
        pantsColor={npc.pantsColor}
        accentColor={npc.accentColor}
        accessory={getNpcAccessory(npc)}
      />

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
