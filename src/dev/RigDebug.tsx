import { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { HUMAN_MODELS } from '../characters/rig/assetManifest';
import { CLIP_LIBRARY } from '../characters/rig/clipLibrary';
import { CharacterRig } from '../characters/rig/CharacterRig';
import type { CharacterRigAPI } from '../characters/rig/useCharacterRig';

interface DualMichelleProps {
  label: string;
  position: [number, number, number];
  clip: string;
  timeScale: number;
  stripRootMotion: boolean;
  extraClips?: Record<string, THREE.AnimationClip>;
}

function MichelleClone({
  label,
  position,
  clip,
  timeScale,
  stripRootMotion,
  extraClips,
}: DualMichelleProps) {
  const rigRef = useRef<CharacterRigAPI | null>(null);
  const loggedFrameRef = useRef(false);
  const playOptions = useMemo(
    () => ({ fade: 0.2, loop: true, timeScale }),
    [timeScale],
  );

  useFrame(() => {
    if (loggedFrameRef.current || !rigRef.current) return;
    const rightHand = rigRef.current.bone('RightHand');
    const hips = rigRef.current.bone('hips');
    if (rightHand && hips) {
      const worldPos = new THREE.Vector3();
      rightHand.getWorldPosition(worldPos);
      console.log(
        `[RigDebug:${label}] clip="${rigRef.current.current}" speed=${timeScale}x RightHand world=(${worldPos.x.toFixed(3)}, ${worldPos.y.toFixed(3)}, ${worldPos.z.toFixed(3)}) hipsBone="${hips.name}"`,
      );
      loggedFrameRef.current = true;
    }
  });

  return (
    <CharacterRig
      model={HUMAN_MODELS.michelle}
      position={position}
      clip={clip}
      playOptions={playOptions}
      stripRootMotion={stripRootMotion}
      extraClips={extraClips}
      onReady={(rig) => {
        rigRef.current = rig;
      }}
    />
  );
}

function DualMichelleScene() {
  const victoryFile = CLIP_LIBRARY.victory?.file ?? '/models/anim/Victory.glb';
  const victoryGltf = useGLTF(victoryFile);
  const extraClips = useMemo(() => {
    const clip = victoryGltf.animations[0];
    return clip ? { victory: clip } : undefined;
  }, [victoryGltf.animations]);

  return (
    <>
      <MichelleClone
        label="Michelle-A (Samba 1.4x)"
        position={[-0.95, 0, 0]}
        clip="SambaDance"
        timeScale={1.4}
        stripRootMotion={false}
      />
      <MichelleClone
        label="Michelle-B (Victory 0.75x)"
        position={[0.95, 0, 0]}
        clip="victory"
        timeScale={0.75}
        stripRootMotion={true}
        extraClips={extraClips}
      />
    </>
  );
}

export function RigDebug() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#1e293b' }}>
      <Canvas
        shadows
        camera={{ position: [0, 1.45, 4.2], fov: 45, near: 0.1, far: 100 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={['#334155']} />
        <ambientLight intensity={0.75} />
        <hemisphereLight args={['#f8fafc', '#475569', 0.6]} />
        <directionalLight
          position={[3, 6, 4]}
          intensity={1.8}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#64748b" roughness={0.85} metalness={0.05} />
        </mesh>

        <Suspense fallback={null}>
          <DualMichelleScene />
        </Suspense>

        <OrbitControls target={[0, 0.9, 0]} />
      </Canvas>
    </div>
  );
}

export default RigDebug;
