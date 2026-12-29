import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { HUMAN_MODELS } from '../characters/rig/assetManifest';
import {
  CLIP_CATEGORIES,
  CLIP_LIBRARY,
  type ClipCategory,
  type ClipLibraryEntry,
  type SemanticClipKey,
} from '../characters/rig/clipLibrary';

function adaptMixamoClipForRig(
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

interface MichellePlayerProps {
  activeKey: SemanticClipKey;
  entry: ClipLibraryEntry;
}

function MichelleClipPlayer({ activeKey, entry }: MichellePlayerProps) {
  const { scene: michelleScene } = useGLTF(HUMAN_MODELS.michelle);
  const { animations: animClips } = useGLTF(entry.file);
  const helperContainerRef = useRef<THREE.Group>(null);
  const mixer = useMemo(() => new THREE.AnimationMixer(michelleScene), [michelleScene]);

  useEffect(() => {
    michelleScene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    const helper = new THREE.SkeletonHelper(michelleScene);
    const container = helperContainerRef.current;
    container?.add(helper);

    return () => {
      container?.remove(helper);
      helper.dispose();
    };
  }, [michelleScene]);

  useEffect(() => {
    const rawClip =
      animClips.find((c) => c.name === entry.clip) ?? animClips[0];
    if (!rawClip) return;

    const clip = adaptMixamoClipForRig(rawClip, michelleScene);

    mixer.stopAllAction();
    const action = mixer.clipAction(clip);
    action.reset().setLoop(THREE.LoopRepeat, Infinity).fadeIn(0.15).play();

    console.log(
      `[AnimDebug] playing "${activeKey}" -> ${entry.file} (${clip.name}, ${clip.duration.toFixed(3)}s)`,
    );

    return () => {
      action.fadeOut(0.15);
      mixer.uncacheClip(clip);
    };
  }, [activeKey, animClips, entry.clip, entry.file, michelleScene, mixer]);

  useFrame((_, delta) => {
    mixer.update(delta);
  });

  return (
    <group>
      <primitive object={michelleScene} />
      <group ref={helperContainerRef} />
    </group>
  );
}

const CLIP_KEYS = Object.keys(CLIP_LIBRARY) as SemanticClipKey[];

export function AnimDebug() {
  const firstAvailable =
    CLIP_KEYS.find((k) => CLIP_LIBRARY[k] !== null) ?? 'slap';
  const [selectedKey, setSelectedKey] = useState<SemanticClipKey>(firstAvailable);
  const activeEntry = CLIP_LIBRARY[selectedKey];

  const groupedByCategory = useMemo(() => {
    const map = new Map<ClipCategory, Array<{ key: SemanticClipKey; entry: ClipLibraryEntry }>>();
    for (const cat of CLIP_CATEGORIES) {
      map.set(cat, []);
    }
    for (const key of CLIP_KEYS) {
      const entry = CLIP_LIBRARY[key];
      if (entry) {
        map.get(entry.category)?.push({ key, entry });
      }
    }
    return map;
  }, []);

  const missingKeys = useMemo(
    () => CLIP_KEYS.filter((k) => CLIP_LIBRARY[k] === null),
    [],
  );

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', background: '#0f172a' }}>
      <Canvas
        shadows
        camera={{ position: [0, 1.45, 3.6], fov: 45, near: 0.1, far: 100 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={['#1e293b']} />
        <ambientLight intensity={0.75} />
        <hemisphereLight args={['#f8fafc', '#334155', 0.6]} />
        <directionalLight
          position={[3, 6, 4]}
          intensity={1.8}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#475569" roughness={0.85} metalness={0.05} />
        </mesh>

        <Suspense fallback={null}>
          {activeEntry && (
            <MichelleClipPlayer activeKey={selectedKey} entry={activeEntry} />
          )}
        </Suspense>

        <OrbitControls target={[0, 0.9, 0]} />
      </Canvas>

      <div
        style={{
          position: 'fixed',
          top: 16,
          right: 16,
          width: 350,
          maxHeight: 'calc(100vh - 32px)',
          overflowY: 'auto',
          padding: 14,
          borderRadius: 12,
          background: 'rgba(15, 23, 42, 0.88)',
          border: '1px solid rgba(148, 163, 184, 0.25)',
          color: '#f8fafc',
          fontFamily: 'system-ui, sans-serif',
          zIndex: 20,
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>
          Mixamo Clip Library (/dev/anim)
        </div>
        <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 12 }}>
          Active: <strong style={{ color: '#38bdf8' }}>{selectedKey}</strong>
          {activeEntry ? ` (${activeEntry.durationSec}s)` : ' (missing)'}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {CLIP_CATEGORIES.map((category) => {
            const items = groupedByCategory.get(category) ?? [];
            if (items.length === 0) return null;
            return (
              <div key={category}>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: '#94a3b8',
                    marginBottom: 6,
                  }}
                >
                  {category} ({items.length})
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: 8,
                  }}
                >
                  {items.map(({ key, entry }) => {
                    const isSelected = key === selectedKey;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedKey(key)}
                        title={`${entry.file} (${entry.durationSec}s)`}
                        style={{
                          padding: '8px 10px',
                          borderRadius: 8,
                          border: isSelected
                            ? '1px solid #38bdf8'
                            : '1px solid rgba(148, 163, 184, 0.2)',
                          background: isSelected
                            ? 'rgba(56, 189, 248, 0.22)'
                            : 'rgba(30, 41, 59, 0.9)',
                          color: '#f8fafc',
                          fontSize: 12,
                          fontWeight: 600,
                          textAlign: 'left',
                          cursor: 'pointer',
                        }}
                      >
                        <div>{key}</div>
                        <div style={{ fontSize: 10, color: '#94a3b8' }}>
                          {entry.durationSec}s
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: '#64748b',
                marginBottom: 6,
              }}
            >
              Missing ({missingKeys.length})
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {missingKeys.map((key) => (
                <span
                  key={key}
                  style={{
                    padding: '4px 8px',
                    borderRadius: 6,
                    background: 'rgba(15, 23, 42, 0.5)',
                    border: '1px solid rgba(100, 116, 139, 0.2)',
                    color: '#64748b',
                    fontSize: 11,
                  }}
                >
                  {key}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AnimDebug;
