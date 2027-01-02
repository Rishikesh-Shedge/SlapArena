import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MoveType } from '../animations/SignatureMoves';
import type { CartoonMood } from './CartoonFace';
import { FIGHTER_CATALOG, type MixamoFighterId } from './fighterCatalog';
import { applyMoveChoreography } from './moveChoreography';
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
  | 'sneezeFall'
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
  idle: '/models/anim/clips/Idle.anim.json',
  slap: '/models/anim/clips/Punching.anim.json',
  slapHeavy: '/models/anim/clips/Stable Sword Outward Slash.anim.json',
  kick: '/models/anim/clips/Mma Kick.anim.json',
  jump: '/models/anim/clips/Jumping.anim.json',
  laugh: '/models/anim/clips/Laughing.anim.json',
  taunt: '/models/anim/clips/Insult.anim.json',
  hitByCar: '/models/anim/clips/Hit By Car.anim.json',
  hitHeavy: '/models/anim/clips/Shoulder Hit And Fall.anim.json',
  stagger: '/models/anim/clips/Stumble Backwards.anim.json',
  dizzy: '/models/anim/clips/Stunned.anim.json',
  ko: '/models/anim/clips/Loser.anim.json',
  getUp: '/models/anim/clips/Getting Up.anim.json',
  victory: '/models/anim/clips/Victory.anim.json',
  rally: '/models/anim/clips/Rallying.anim.json',
};

function selectClipForState(
  animState: MixamoAnimState,
  moveType: MoveType,
  animProgress: number,
  idleVariant: 'idle' | 'taunt' | 'laugh' | 'rally',
): { clip: string; loop: boolean; clamp: boolean; timeScale: number } {
  switch (animState) {
    case 'idle':
      return {
        clip: idleVariant,
        loop: true,
        clamp: false,
        timeScale: 1.0,
      };
    case 'attackMove':
      if (moveType === 'dragonSneeze') {
        return { clip: 'idle', loop: true, clamp: false, timeScale: 1.0 };
      }
      if (moveType === 'smoothDancer') {
        return { clip: 'rally', loop: false, clamp: true, timeScale: 1.35 };
      }
      if (moveType === 'spaceMeteor') {
        return animProgress < 0.5
          ? { clip: 'jump', loop: false, clamp: true, timeScale: 1.2 }
          : { clip: 'slapHeavy', loop: false, clamp: true, timeScale: 1.4 };
      }
      if (moveType === 'tornadoDrill') {
        return { clip: 'slapHeavy', loop: false, clamp: true, timeScale: 1.25 };
      }
      if (moveType === 'missileStrike') {
        return animProgress < 0.34
          ? { clip: 'taunt', loop: false, clamp: true, timeScale: 0.9 }
          : { clip: 'idle', loop: true, clamp: false, timeScale: 1.0 };
      }
      return { clip: 'slap', loop: false, clamp: true, timeScale: 1.25 };
    case 'hitLight':
    case 'hitMedium':
      return { clip: 'stagger', loop: false, clamp: true, timeScale: 1.2 };
    case 'hitHeavy':
    case 'hitToing':
      return { clip: 'hitByCar', loop: false, clamp: true, timeScale: 1.15 };
    case 'hitPancake':
      return { clip: 'dizzy', loop: false, clamp: true, timeScale: 1.1 };
    case 'sneezeFall':
      return animProgress >= 0.6
        ? { clip: 'getUp', loop: false, clamp: true, timeScale: 1.4 }
        : { clip: 'hitHeavy', loop: false, clamp: true, timeScale: 1.0 };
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
  animProgress = 0,
  moveType = 'spaceMeteor',
  powerScale = 1,
  facingDir = 1,
}: MixamoFighterProps) {
  const profile = FIGHTER_CATALOG[fighterId];
  const rigRef = useRef<CharacterRigAPI | null>(null);
  const motionRef = useRef<THREE.Group>(null);
  const headAttachRef = useRef<THREE.Group>(null);
  const dizzyStarsRef = useRef<THREE.Group>(null);
  const [yOffset, setYOffset] = useState(0);
  const [idleVariant, setIdleVariant] = useState<'idle' | 'taunt' | 'laugh' | 'rally'>('idle');
  const extraClips = useAnimClipSet(MIXAMO_CLIP_URLS);

  // Cycle subtle idle emotes occasionally so fighters look alive on the home screen.
  useEffect(() => {
    if (animState !== 'idle') return;
    const variants: Array<'idle' | 'taunt' | 'laugh' | 'rally'> =
      facingDir === 1
        ? ['idle', 'taunt', 'idle']
        : ['idle', 'laugh', 'idle'];
    let idx = 0;
    const timer = window.setInterval(() => {
      idx = (idx + 1) % variants.length;
      setIdleVariant(variants[idx]);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [animState, facingDir]);

  const handleRigReady = useCallback((rig: CharacterRigAPI) => {
    rigRef.current = rig;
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
    () => selectClipForState(animState, moveType, animProgress, idleVariant),
    [animProgress, animState, idleVariant, moveType],
  );

  const playOptions = useMemo(
    () => ({
      fade: 0.25,
      loop: clipConfig.loop,
      clamp: clipConfig.clamp,
      timeScale: clipConfig.timeScale,
    }),
    [clipConfig.clamp, clipConfig.loop, clipConfig.timeScale],
  );

  useFrame(({ clock }) => {
    if (motionRef.current) {
      applyMoveChoreography(
        motionRef.current,
        animState,
        animProgress,
        moveType,
        powerScale,
        clock.getElapsedTime(),
        1,
      );
    }
    if (dizzyStarsRef.current && (mood === 'dizzy' || mood === 'ko')) {
      dizzyStarsRef.current.rotation.y = clock.getElapsedTime() * 4.2;
    }
    // Naruto Shadow Clone cross-finger jutsu hand sign during windup (0..0.24)
    if (
      rigRef.current &&
      animState === 'attackMove' &&
      moveType === 'shadowClones' &&
      animProgress < 0.24
    ) {
      const r = rigRef.current;
      const lArm = r.bone('LeftArm');
      const lFore = r.bone('LeftForeArm');
      const rArm = r.bone('RightArm');
      const rFore = r.bone('RightForeArm');
      if (lArm && lFore && rArm && rFore) {
        lArm.rotation.set(-0.9, 0.45, 0.35);
        lFore.rotation.set(-1.15, 0, -1.2);
        rArm.rotation.set(-0.95, -0.45, -0.35);
        rFore.rotation.set(-1.25, 0, 0.95);
      }
    }
    // Hold CoD target-designator tablet pose during missileStrike lock-on (0..0.34)
    if (
      rigRef.current &&
      animState === 'attackMove' &&
      moveType === 'missileStrike' &&
      animProgress < 0.34
    ) {
      const r = rigRef.current;
      const rArm = r.bone('RightArm');
      const rFore = r.bone('RightForeArm');
      if (rArm && rFore) {
        rArm.rotation.set(-0.85, -0.25, -0.2);
        rFore.rotation.set(-0.95, 0, 0.45);
      }
    }
  });

  return (
    <group position={position} rotation={rotation}>
      <group ref={motionRef}>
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
    </group>
  );
}

export default MixamoFighter;
