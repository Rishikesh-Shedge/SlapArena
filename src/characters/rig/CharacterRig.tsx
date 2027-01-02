import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import {
  useCharacterRig,
  type CharacterRigAPI,
  type PlayClipOptions,
} from './useCharacterRig';

export interface CharacterRigProps {
  model: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  clip?: string;
  playOptions?: PlayClipOptions;
  stripRootMotion?: boolean;
  extraClips?: Record<string, THREE.AnimationClip>;
  onReady?: (rig: CharacterRigAPI) => void;
}

export function CharacterRig({
  model,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  clip,
  playOptions,
  stripRootMotion = false,
  extraClips,
  onReady,
}: CharacterRigProps) {
  const rig = useCharacterRig(model, { stripRootMotion, extraClips });
  const onReadyRef = useRef(onReady);
  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    onReadyRef.current?.(rig);
  }, [rig]);

  useEffect(() => {
    if (!clip) return;
    const existing = rig.actions[clip];
    if (rig.current === clip && existing?.isRunning()) return;
    rig.play(clip, playOptions);
  }, [clip, playOptions, rig]);

  useFrame((_, delta) => {
    rig.mixer.update(delta);
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <primitive object={rig.scene} />
    </group>
  );
}

export default CharacterRig;
