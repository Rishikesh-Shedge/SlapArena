import { useCallback, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MoveType } from '../animations/SignatureMoves';
import type { CartoonMood } from './CartoonFace';
import { FIGHTER_CATALOG, type MixamoFighterId } from './fighterCatalog';
import { CharacterRig } from './rig/CharacterRig';
import { useAnimClipSet } from './rig/loadAnimClips';
import type { CharacterRigAPI } from './rig/useCharacterRig';

export type MixamoAnimState =
  | 'idle'
  | 'attackMove'
  | 'hitLight'
  | 'hitMedium'
  | 'hitHeavy'
  | 'hitPancake'
  | 'hitToing'
  | 'koFall'
  | 'koDown'
  | 'victory';

interface MixamoFighterProps {
  fighterId: MixamoFighterId;
  position?: [number, number, number];
  rotation?: [number, number, number];
  mood?: CartoonMood;
  animState?: MixamoAnimState;
  animProgress?: number;
  moveType?: MoveType;
  powerScale?: number;
  facingDir?: 1 | -1;
}

const MIXAMO_CLIP_URLS: Record<string, string> = {
  idle: '/models/anim/clips/Rallying.anim.json',
  slap: '/models/anim/clips/Punching.anim.json',
  slapHeavy: '/models/anim/clips/Stable Sword Outward Slash.anim.json',
  kick: '/models/anim/clips/Mma Kick.anim.json',
  hitHeavy: '/models/anim/clips/Shoulder Hit And Fall.anim.json',
  stagger: '/models/anim/clips/Stumble Backwards.anim.json',
  ko: '/models/anim/clips/Loser.anim.json',
  victory: '/models/anim/clips/Victory.anim.json',
  rally: '/models/anim/clips/Rallying.anim.json',
};

function selectClipForState(
  animState: MixamoAnimState,
  moveType: MoveType,
): { clip: string; loop: boolean; clamp: boolean; timeScale: number } {
  switch (animState) {
    case 'idle':
      return { clip: 'idle', loop: true, clamp: false, timeScale: 0.45 };
    case 'attackMove':
      if (moveType === 'dragonSneeze') {
        return { clip: 'kick', loop: false, clamp: true, timeScale: 1.2 };
      }
      if (moveType === 'smoothDancer') {
        return { clip: 'rally', loop: false, clamp: true, timeScale: 1.35 };
      }
      if (moveType === 'spaceMeteor' || moveType === 'tornadoDrill') {
        return { clip: 'slapHeavy', loop: false, clamp: true, timeScale: 1.25 };
      }
      return { clip: 'slap', loop: false, clamp: true, timeScale: 1.25 };
    case 'hitLight':
    case 'hitMedium':
      return { clip: 'stagger', loop: false, clamp: true, timeScale: 1.2 };
    case 'hitHeavy':
    case 'hitPancake':
    case 'hitToing':
      return { clip: 'hitHeavy', loop: false, clamp: true, timeScale: 1.1 };
    case 'koFall':
      return { clip: 'hitHeavy', loop: false, clamp: true, timeScale: 1.0 };
    case 'koDown':
      return { clip: 'ko', loop: true, clamp: false, timeScale: 0.9 };
    case 'victory':
      return { clip: 'victory', loop: true, clamp: false, timeScale: 1.0 };
  }
}

/**
 * Renders any of the uploaded Mixamo human fighters (AJ, Michelle, Vanguard, Ty)
 * using CharacterRig + lightweight extracted animation clip JSONs.
 */
export function MixamoFighter({
  fighterId,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  mood = 'cocky',
  animState = 'idle',
  moveType = 'spaceMeteor',
  facingDir = 1,
}: MixamoFighterProps) {
  const profile = FIGHTER_CATALOG[fighterId];
  const headAttachRef = useRef<THREE.Group>(null);
  const dizzyStarsRef = useRef<THREE.Group>(null);
  const [yOffset, setYOffset] = useState(0);
  const extraClips = useAnimClipSet(MIXAMO_CLIP_URLS);

  const handleRigReady = useCallback((rig: CharacterRigAPI) => {
    rig.scene.updateMatrixWorld(true);

    const headBone = rig.bone('Head');
    if (headBone && headAttachRef.current) {
      const ws = new THREE.Vector3();
      headBone.getWorldScale(ws);
      const invS = ws.y > 0 ? 1 / ws.y : 1;
      headAttachRef.current.scale.setScalar(invS);
      headBone.add(headAttachRef.current);
    }

    const box = new THREE.Box3().setFromObject(rig.scene);
    const offset = Number.isFinite(box.min.y) ? Number((-box.min.y).toFixed(4)) : 0;
    setYOffset(offset);
  }, []);

  const clipConfig = useMemo(
    () => selectClipForState(animState, moveType),
    [animState, moveType],
  );

  const playOptions = useMemo(
    () => ({
      fade: 0.2,
      loop: clipConfig.loop,
      clamp: clipConfig.clamp,
      timeScale: clipConfig.timeScale,
    }),
    [clipConfig.clamp, clipConfig.loop, clipConfig.timeScale],
  );

  useFrame(({ clock }) => {
    if (dizzyStarsRef.current && (mood === 'dizzy' || mood === 'ko')) {
      dizzyStarsRef.current.rotation.y = clock.getElapsedTime() * 4.2;
    }
  });

  void facingDir;

  return (
    <group position={position} rotation={rotation}>
      <group position={[0, yOffset, 0]}>
        <CharacterRig
          model={profile.modelUrl ?? '/models/anim/Aj.glb'}
          clip={extraClips[clipConfig.clip] ? clipConfig.clip : undefined}
          playOptions={playOptions}
          stripRootMotion
          extraClips={extraClips}
          onReady={handleRigReady}
        />

        <group ref={headAttachRef}>
          {(mood === 'dizzy' || mood === 'ko') && (
            <group ref={dizzyStarsRef} position={[0, 0.34, 0]}>
              {[0, 1, 2].map((idx) => {
                const a = (idx / 3) * Math.PI * 2;
                return (
                  <mesh
                    key={idx}
                    position={[Math.cos(a) * 0.16, 0, Math.sin(a) * 0.16]}
                  >
                    <octahedronGeometry args={[0.025, 0]} />
                    <meshStandardMaterial
                      color="#facc15"
                      emissive="#facc15"
                      emissiveIntensity={0.6}
                    />
                  </mesh>
                );
              })}
            </group>
          )}
        </group>
      </group>
    </group>
  );
}

export default MixamoFighter;
