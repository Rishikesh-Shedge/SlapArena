import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';

export interface PlayClipOptions {
  fade?: number;
  loop?: boolean;
  timeScale?: number;
  clamp?: boolean;
  layer?: number;
  stripRootMotion?: boolean;
}

export interface UseCharacterRigOptions {
  stripRootMotion?: boolean;
  extraClips?: Record<string, THREE.AnimationClip>;
}

export interface CharacterRigAPI {
  scene: THREE.Object3D;
  mixer: THREE.AnimationMixer;
  actions: Record<string, THREE.AnimationAction>;
  bones: Record<string, THREE.Bone>;
  bone: (name: string) => THREE.Bone | undefined;
  play: (name: string, options?: PlayClipOptions) => THREE.AnimationAction | null;
  current: string | null;
  setSpeed: (speed: number) => void;
  dispose: () => void;
}

function normalizeBoneName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

const ROOT_MOTION_TRACK_RE = /^(?:mixamorig:?Hips|Hips|Armature|RootNode|Character)\.position$/i;

function alignClipInitialYaw(clip: THREE.AnimationClip): void {
  const hipsQuatTrack = clip.tracks.find(
    (t) =>
      /^(?:mixamorig:?Hips|Hips)\.quaternion$/i.test(t.name) &&
      t.values.length >= 4,
  );
  if (!hipsQuatTrack) return;

  const vals = hipsQuatTrack.values;
  const q0 = new THREE.Quaternion(vals[0], vals[1], vals[2], vals[3]);
  const euler0 = new THREE.Euler().setFromQuaternion(q0, 'YXZ');
  if (Math.abs(euler0.y) < 0.05) return;

  const invYaw = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(0, 1, 0),
    -euler0.y,
  );
  const tmp = new THREE.Quaternion();
  for (let i = 0; i < vals.length; i += 4) {
    tmp.set(vals[i], vals[i + 1], vals[i + 2], vals[i + 3]);
    tmp.premultiply(invYaw);
    vals[i] = tmp.x;
    vals[i + 1] = tmp.y;
    vals[i + 2] = tmp.z;
    vals[i + 3] = tmp.w;
  }
}

export function stripRootMotionTracks(clip: THREE.AnimationClip): {
  clip: THREE.AnimationClip;
  strippedCount: number;
} {
  const cloned = clip.clone();
  const kept: THREE.KeyframeTrack[] = [];
  let strippedCount = 0;

  for (const track of cloned.tracks) {
    if (ROOT_MOTION_TRACK_RE.test(track.name)) {
      strippedCount += 1;
    } else {
      kept.push(track);
    }
  }

  cloned.tracks = kept;
  return { clip: cloned, strippedCount };
}

export function adaptMixamoClipForRig(
  sourceClip: THREE.AnimationClip,
  rigRoot: THREE.Object3D,
): THREE.AnimationClip {
  rigRoot.updateMatrixWorld(true);
  const hips =
    rigRoot.getObjectByName('mixamorig:Hips') ??
    rigRoot.getObjectByName('mixamorigHips');
  if (!hips?.parent) return sourceClip;

  const parentWorldQuat = new THREE.Quaternion();
  hips.parent.getWorldQuaternion(parentWorldQuat);

  const parentWorldScale = new THREE.Vector3();
  hips.parent.getWorldScale(parentWorldScale);

  const isIdentityRot =
    Math.abs(parentWorldQuat.x) < 1e-4 &&
    Math.abs(parentWorldQuat.y) < 1e-4 &&
    Math.abs(parentWorldQuat.z) < 1e-4;
  const isUnitScale = Math.abs(parentWorldScale.y - 1) < 1e-3;
  if (isIdentityRot && isUnitScale) return sourceClip;

  const invParentQuat = parentWorldQuat.clone().invert();
  const invParentMat = new THREE.Matrix4()
    .copy(hips.parent.matrixWorld)
    .invert();

  const cloned = sourceClip.clone();
  const tmpQuat = new THREE.Quaternion();
  const tmpVec = new THREE.Vector3();

  for (const track of cloned.tracks) {
    if (!/^mixamorig:?Hips\./.test(track.name)) continue;

    if (track.name.endsWith('.quaternion')) {
      const vals = track.values;
      for (let i = 0; i < vals.length; i += 4) {
        tmpQuat.set(vals[i], vals[i + 1], vals[i + 2], vals[i + 3]);
        tmpQuat.premultiply(invParentQuat);
        vals[i] = tmpQuat.x;
        vals[i + 1] = tmpQuat.y;
        vals[i + 2] = tmpQuat.z;
        vals[i + 3] = tmpQuat.w;
      }
    } else if (track.name.endsWith('.position')) {
      const vals = track.values;
      for (let i = 0; i < vals.length; i += 3) {
        tmpVec.set(vals[i], vals[i + 1], vals[i + 2]);
        tmpVec.applyMatrix4(invParentMat);
        vals[i] = tmpVec.x;
        vals[i + 1] = tmpVec.y;
        vals[i + 2] = tmpVec.z;
      }
    }
  }

  return cloned;
}

function configureAndPlayAction(
  action: THREE.AnimationAction,
  fade: number,
  loop: boolean,
  timeScale: number,
  clamp: boolean,
): void {
  action.enabled = true;
  action.setEffectiveWeight(1);
  action.setEffectiveTimeScale(timeScale);
  action.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
  action.clampWhenFinished = clamp;
  action.reset().fadeIn(fade).play();
}

export function preloadCharacterRig(modelUrl: string): void {
  useGLTF.preload(modelUrl);
}

export function useCharacterRig(
  modelUrl: string,
  options: UseCharacterRigOptions = {},
): CharacterRigAPI {
  const { stripRootMotion = false, extraClips } = options;

  // Preload once per model URL (drei caches by URL).
  useEffect(() => {
    useGLTF.preload(modelUrl);
  }, [modelUrl]);

  const gltf = useGLTF(modelUrl);

  const { scene, bones, normalizedBones } = useMemo(() => {
    const clonedScene = cloneSkeleton(gltf.scene);
    const boneMap: Record<string, THREE.Bone> = {};
    const normList: Array<{ norm: string; bone: THREE.Bone }> = [];

    clonedScene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
      if ((obj as THREE.SkinnedMesh).isSkinnedMesh) {
        obj.frustumCulled = false;
      }
      if ((obj as THREE.Bone).isBone) {
        const b = obj as THREE.Bone;
        boneMap[b.name] = b;
        normList.push({ norm: normalizeBoneName(b.name), bone: b });
      }
    });

    return { scene: clonedScene, bones: boneMap, normalizedBones: normList };
  }, [gltf.scene]);

  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene]);
  const mixerRef = useRef(mixer);
  useEffect(() => {
    mixerRef.current = mixer;
  }, [mixer]);

  const bone = useCallback(
    (name: string): THREE.Bone | undefined => {
      if (bones[name]) return bones[name];
      const target = normalizeBoneName(name);
      if (!target) {
        console.warn(`[useCharacterRig] bone("${name}") failed to resolve (empty name)`);
        return undefined;
      }

      const exact = normalizedBones.find((entry) => entry.norm === target);
      if (exact) return exact.bone;

      const suffix = normalizedBones.find((entry) => entry.norm.endsWith(target));
      if (suffix) return suffix.bone;

      console.warn(`[useCharacterRig] bone("${name}") failed to resolve`);
      return undefined;
    },
    [bones, normalizedBones],
  );

  const preparedClips = useMemo(() => {
    const map: Record<string, THREE.AnimationClip> = {};

    const registerClip = (name: string, rawClip: THREE.AnimationClip, isExternal: boolean) => {
      const adapted = isExternal ? adaptMixamoClipForRig(rawClip, scene) : rawClip.clone();
      // Strip .scale tracks and remap track node names to actual sanitized bone names in scene.
      adapted.tracks = adapted.tracks
        .filter((t) => !t.name.endsWith('.scale'))
        .map((t) => {
          const dotIdx = t.name.lastIndexOf('.');
          if (dotIdx > 0) {
            const rawNode = t.name.slice(0, dotIdx);
            const prop = t.name.slice(dotIdx + 1);
            const resolved = bone(rawNode);
            if (resolved && resolved.name !== rawNode) {
              t.name = `${resolved.name}.${prop}`;
            }
          }
          return t;
        });
      if (stripRootMotion) {
        const { clip: stripped, strippedCount } = stripRootMotionTracks(adapted);
        alignClipInitialYaw(stripped);
        console.log(
          `[useCharacterRig] clip "${name}": stripped ${strippedCount} root-motion position track(s)`,
        );
        map[name] = stripped;
      } else {
        console.log(
          `[useCharacterRig] clip "${name}": stripped 0 root-motion position track(s) (stripRootMotion=false)`,
        );
        map[name] = adapted;
      }
    };

    for (const clip of gltf.animations) {
      registerClip(clip.name, clip, false);
    }

    if (extraClips) {
      for (const [name, clip] of Object.entries(extraClips)) {
        registerClip(name, clip, true);
      }
    }

    return map;
  }, [bone, extraClips, gltf.animations, scene, stripRootMotion]);

  const actions = useMemo(() => {
    const actionMap: Record<string, THREE.AnimationAction> = {};
    for (const [name, clip] of Object.entries(preparedClips)) {
      actionMap[name] = mixer.clipAction(clip);
    }
    return actionMap;
  }, [mixer, preparedClips]);

  const actionsRef = useRef(actions);
  useEffect(() => {
    actionsRef.current = actions;
  }, [actions]);

  const currentRef = useRef<string | null>(null);
  const activeByLayerRef = useRef<Map<number, THREE.AnimationAction>>(new Map());
  const strippedVariantCacheRef = useRef<Map<string, THREE.AnimationAction>>(new Map());

  const play = useCallback(
    (name: string, playOpts: PlayClipOptions = {}): THREE.AnimationAction | null => {
      const {
        fade = 0.2,
        loop = true,
        timeScale = 1,
        clamp = false,
        layer = 0,
        stripRootMotion: playStripOverride,
      } = playOpts;

      const baseClip = preparedClips[name];
      if (!baseClip) {
        console.warn(`[useCharacterRig] play("${name}"): clip not found`);
        return null;
      }

      // Acquire directly from mixer so play() never depends on actionsRef effect timing.
      let nextAction = mixerRef.current.clipAction(baseClip);

      // Allow per-play stripRootMotion override even if rig default differs.
      if (playStripOverride === true && !stripRootMotion) {
        let cached = strippedVariantCacheRef.current.get(name);
        if (!cached) {
          const { clip: stripped, strippedCount } = stripRootMotionTracks(baseClip);
          console.log(
            `[useCharacterRig] play("${name}") override: stripped ${strippedCount} root-motion position track(s)`,
          );
          cached = mixerRef.current.clipAction(stripped);
          strippedVariantCacheRef.current.set(name, cached);
        }
        nextAction = cached;
      }

      const prevAction = activeByLayerRef.current.get(layer);
      if (prevAction && prevAction !== nextAction) {
        prevAction.fadeOut(fade);
      }

      // Ensure no other stale action on this layer stays at full weight.
      for (const action of Object.values(actionsRef.current)) {
        if (action !== nextAction && action !== prevAction && action.isRunning()) {
          action.fadeOut(fade);
        }
      }

      configureAndPlayAction(nextAction, fade, loop, timeScale, clamp);

      activeByLayerRef.current.set(layer, nextAction);
      currentRef.current = name;
      return nextAction;
    },
    [preparedClips, stripRootMotion],
  );

  const setSpeed = useCallback((speed: number) => {
    mixerRef.current.timeScale = speed;
  }, []);

  const dispose = useCallback(() => {
    mixer.stopAllAction();
    mixer.uncacheRoot(scene);
    activeByLayerRef.current.clear();
    strippedVariantCacheRef.current.clear();
    currentRef.current = null;
  }, [mixer, scene]);

  useEffect(() => {
    const activeMixer = mixerRef.current;
    const activeLayers = activeByLayerRef.current;
    return () => {
      activeMixer.stopAllAction();
      activeLayers.clear();
      currentRef.current = null;
    };
  }, [mixer]);

  return useMemo(
    () => ({
      scene,
      mixer,
      actions,
      bones,
      bone,
      play,
      get current() {
        return currentRef.current;
      },
      setSpeed,
      dispose,
    }),
    [actions, bone, bones, dispose, mixer, play, scene, setSpeed],
  );
}
