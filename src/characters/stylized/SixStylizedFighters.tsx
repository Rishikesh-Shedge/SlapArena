import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CartoonMood } from '../CartoonFace';
import type { MixamoAnimState } from '../MixamoFighter';
import {
  BevelBox,
  CylBetween,
  Limb,
  Shoe,
  StrokeTube,
  StylizedFace,
  UvSphere,
} from './StylizedParts';
import { b2t, MAT } from './stylizedPalette';

export type StylizedCharacterId =
  | 'professor'
  | 'melon'
  | 'tank'
  | 'lefty'
  | 'granny'
  | 'ninja';

interface StylizedFighterProps {
  id: StylizedCharacterId;
  position?: [number, number, number];
  rotation?: [number, number, number];
  mood?: CartoonMood;
  animState?: MixamoAnimState;
  animProgress?: number;
}

const SCALE_TO_ARENA = 0.42;

function ProfessorPipMesh() {
  return (
    <group>
      <StylizedFace z={3.25} skin={MAT.skin1} width={0.82} height={0.95} eyeSize={0.19} glasses />
      <UvSphere pos={[0, 0.12, 4.0]} scale={[0.84, 0.48, 0.48]} color={MAT.hairRust} />
      <StrokeTube
        pts={[
          [-0.78, -0.3, 3.8],
          [-0.25, -0.47, 4.18],
          [0.42, -0.44, 4.12],
          [0.72, -0.28, 3.85],
        ]}
        radius={0.1}
        color={MAT.hairRust}
      />
      <StrokeTube
        pts={[
          [0.05, -0.15, 4.35],
          [0.12, -0.18, 4.65],
          [0.4, -0.18, 4.63],
        ]}
        radius={0.055}
        color={MAT.ink}
      />
      <BevelBox pos={[0, -0.02, 1.9]} scale={[1.05, 0.42, 1.18]} color={MAT.blue} />
      <BevelBox pos={[0, -0.01, 0.78]} scale={[0.94, 0.42, 1.18]} color={MAT.brown} />
      <CylBetween a={[-0.25, 0, 1.05]} b={[-0.3, 0, 0.28]} radius={0.2} color={MAT.brown} />
      <CylBetween a={[0.25, 0, 1.05]} b={[0.3, 0, 0.28]} radius={0.2} color={MAT.brown} />
      <Shoe x={-0.32} z={0.1} color={MAT.shoe} width={0.43} />
      <Shoe x={0.32} z={0.1} color={MAT.shoe} width={0.43} />
      <Limb a={[-0.48, 0, 2.35]} b={[-0.98, -0.02, 1.75]} r={0.17} color={MAT.blue} />
      <Limb a={[0.48, 0, 2.35]} b={[0.98, -0.02, 1.75]} r={0.17} color={MAT.blue} />
      <UvSphere pos={[-0.99, -0.05, 1.65]} scale={[0.22, 0.2, 0.24]} color={MAT.skin1} />
      <UvSphere pos={[0.99, -0.05, 1.65]} scale={[0.22, 0.2, 0.24]} color={MAT.skin1} />
      <StrokeTube
        pts={[
          [-0.18, -0.28, 2.45],
          [0, -0.32, 2.2],
          [0.18, -0.28, 2.45],
          [0, -0.33, 2.0],
        ]}
        radius={0.07}
        color={MAT.red}
      />
      <BevelBox pos={[0.29, -0.25, 1.9]} scale={[0.23, 0.06, 0.28]} color={MAT.white} />
      <StrokeTube
        pts={[
          [-0.1, -0.58, 3.36],
          [0.1, -0.58, 3.36],
        ]}
        radius={0.045}
        color={MAT.ink}
      />
    </group>
  );
}

function MelonMaxMesh() {
  return (
    <group>
      <StylizedFace z={3.28} skin={MAT.skin2} width={0.95} height={1.03} eyeSize={0.2} />
      <UvSphere pos={[0, 0.12, 4.05]} scale={[1.03, 0.5, 0.48]} color={MAT.hair} />
      <StrokeTube
        pts={[
          [-0.98, -0.28, 3.88],
          [-0.48, -0.46, 4.04],
          [0.35, -0.46, 4.04],
          [0.98, -0.28, 3.88],
        ]}
        radius={0.1}
        color={MAT.hair}
      />
      <BevelBox pos={[0, -0.02, 1.92]} scale={[0.9, 0.42, 1.18]} color={MAT.yellow} />
      <CylBetween a={[-0.22, 0, 1.35]} b={[-0.32, 0, 0.45]} radius={0.19} color={MAT.darkBlue} />
      <CylBetween a={[0.22, 0, 1.35]} b={[0.32, 0, 0.45]} radius={0.19} color={MAT.darkBlue} />
      <Shoe x={-0.34} z={0.2} color={MAT.pinkC} width={0.42} />
      <Shoe x={0.34} z={0.2} color={MAT.pinkC} width={0.42} />
      <Limb a={[-0.42, 0, 2.35]} b={[-0.9, -0.02, 1.9]} r={0.15} color={MAT.yellow} />
      <Limb a={[0.42, 0, 2.35]} b={[0.9, -0.02, 1.9]} r={0.15} color={MAT.yellow} />
      <UvSphere pos={[-0.92, -0.05, 1.82]} scale={[0.19, 0.18, 0.2]} color={MAT.skin2} />
      <UvSphere pos={[0.92, -0.05, 1.82]} scale={[0.19, 0.18, 0.2]} color={MAT.skin2} />
    </group>
  );
}

function TinyTankMesh() {
  return (
    <group>
      <StylizedFace z={4.05} skin={MAT.skin1} width={0.36} height={0.42} eyeSize={0.075} />
      <UvSphere pos={[0, 0.1, 4.4]} scale={[0.34, 0.3, 0.16]} color={MAT.yellow} />
      <UvSphere pos={[0, 0, 2.45]} scale={[1.12, 0.48, 1.25]} color={MAT.red} />
      <UvSphere pos={[-1.08, 0, 3.05]} scale={[0.55, 0.5, 0.7]} color={MAT.red} />
      <UvSphere pos={[1.08, 0, 3.05]} scale={[0.55, 0.5, 0.7]} color={MAT.red} />
      <Limb a={[-1.15, 0, 3.0]} b={[-1.48, -0.02, 1.95]} r={0.34} color={MAT.red} />
      <Limb a={[1.15, 0, 3.0]} b={[1.48, -0.02, 1.95]} r={0.34} color={MAT.red} />
      <UvSphere pos={[-1.5, -0.08, 1.78]} scale={[0.38, 0.34, 0.4]} color={MAT.skin1} />
      <UvSphere pos={[1.5, -0.08, 1.78]} scale={[0.38, 0.34, 0.4]} color={MAT.skin1} />
      <BevelBox pos={[0, -0.48, 1.9]} scale={[1.35, 0.16, 0.25]} color={MAT.yellow} />
      <BevelBox pos={[0, 0, 0.88]} scale={[1.48, 0.48, 1.65]} color={MAT.black} />
      <CylBetween a={[-0.4, 0, 1.0]} b={[-0.5, 0, 0.2]} radius={0.32} color={MAT.black} />
      <CylBetween a={[0.4, 0, 1.0]} b={[0.5, 0, 0.2]} radius={0.32} color={MAT.black} />
      <Shoe x={-0.52} z={0.05} color={MAT.teal} width={0.43} />
      <Shoe x={0.52} z={0.05} color={MAT.teal} width={0.43} />
      <StrokeTube
        pts={[
          [-0.6, -0.45, 3.2],
          [-0.2, -0.5, 3.0],
          [0, -0.5, 3.18],
          [0.2, -0.5, 3.0],
          [0.6, -0.45, 3.2],
        ]}
        radius={0.045}
        color={MAT.ink}
      />
      <StrokeTube pts={[[-0.3, -0.5, 2.65], [0.3, -0.5, 2.65]]} radius={0.035} color={MAT.ink} />
      <StrokeTube pts={[[-0.3, -0.5, 2.2], [0.3, -0.5, 2.2]]} radius={0.035} color={MAT.ink} />
      <StrokeTube pts={[[0, -0.51, 2.85], [0, -0.52, 2.05]]} radius={0.035} color={MAT.ink} />
    </group>
  );
}

function LeftyLouMesh() {
  return (
    <group>
      <StylizedFace z={3.25} skin={MAT.skin4} width={0.82} height={0.93} eyeSize={0.17} />
      <UvSphere pos={[0, 0.04, 3.95]} scale={[0.86, 0.45, 0.4]} color={MAT.blue} />
      <StrokeTube
        pts={[
          [-0.9, -0.4, 3.75],
          [0, -0.49, 3.72],
          [0.9, -0.4, 3.75],
        ]}
        radius={0.09}
        color={MAT.ink}
      />
      <UvSphere pos={[0, 0, 1.92]} scale={[0.67, 0.4, 0.98]} color={MAT.teal} />
      <CylBetween a={[-0.5, 0, 2.45]} b={[-0.9, -0.02, 1.65]} radius={0.15} color={MAT.teal} />
      <UvSphere pos={[-0.94, -0.05, 1.55]} scale={[0.18, 0.18, 0.2]} color={MAT.skin4} />
      <StrokeTube
        pts={[
          [0.48, -0.02, 2.55],
          [1.05, -0.1, 2.72],
          [1.45, -0.12, 2.35],
          [1.38, -0.18, 1.95],
        ]}
        radius={0.31}
        color={MAT.teal}
      />
      <UvSphere pos={[1.42, -0.18, 1.62]} scale={[0.48, 0.4, 0.5]} color={MAT.skin4} />
      <CylBetween a={[-0.28, 0, 1.05]} b={[-0.4, 0, 0.2]} radius={0.2} color={MAT.purple} />
      <CylBetween a={[0.28, 0, 1.05]} b={[0.4, 0, 0.2]} radius={0.2} color={MAT.purple} />
      <Shoe x={-0.42} z={0.06} color={MAT.white} width={0.42} />
      <Shoe x={0.42} z={0.06} color={MAT.white} width={0.42} />
    </group>
  );
}

function GrannyStylizedMesh() {
  const dressGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.92, 1.1),
      new THREE.Vector2(0.78, 1.9),
      new THREE.Vector2(0.62, 2.72),
    ];
    return new THREE.LatheGeometry(pts, 20);
  }, []);

  const dots: [number, number, number][] = [
    [-0.35, -0.78, 2.35],
    [0.28, -0.78, 2.1],
    [-0.4, -0.86, 1.7],
    [0.35, -0.86, 1.55],
    [0, -0.9, 1.35],
  ];

  return (
    <group>
      <StylizedFace z={3.25} skin={MAT.skin1} width={0.78} height={0.88} eyeSize={0.17} glasses />
      <UvSphere pos={[0, 0.1, 4.1]} scale={[0.42, 0.42, 0.42]} color={MAT.lavender} />
      <UvSphere pos={[0, 0.08, 3.82]} scale={[0.83, 0.47, 0.48]} color={MAT.lavender} />
      <StrokeTube
        pts={[
          [-0.78, -0.34, 3.72],
          [0, -0.48, 3.85],
          [0.78, -0.34, 3.72],
        ]}
        radius={0.08}
        color={MAT.ink}
      />
      <mesh geometry={dressGeo} scale={[1, 1, 0.55]} castShadow receiveShadow>
        <meshStandardMaterial color={MAT.pinkC} roughness={0.68} side={THREE.DoubleSide} />
      </mesh>
      {dots.map((d, i) => (
        <UvSphere key={i} pos={d} scale={[0.075, 0.035, 0.075]} color={MAT.white} />
      ))}
      <StrokeTube
        pts={[
          [-0.58, -0.05, 2.6],
          [-1.05, -0.1, 2.3],
          [-1.42, -0.12, 1.65],
        ]}
        radius={0.105}
        color={MAT.pinkC}
      />
      <UvSphere pos={[-1.45, -0.12, 1.48]} scale={[0.24, 0.22, 0.24]} color={MAT.skin1} />
      <StrokeTube
        pts={[
          [0.58, -0.05, 2.6],
          [1.15, -0.1, 2.7],
          [1.38, -0.1, 2.3],
          [1.22, -0.12, 1.72],
          [1.55, -0.12, 1.35],
        ]}
        radius={0.12}
        color={MAT.skin1}
      />
      <UvSphere pos={[1.62, -0.12, 1.25]} scale={[0.3, 0.25, 0.3]} color={MAT.skin1} />
      <CylBetween a={[-0.3, 0, 1.1]} b={[-0.42, 0, 0.28]} radius={0.13} color={MAT.skin1} />
      <CylBetween a={[0.3, 0, 1.1]} b={[0.42, 0, 0.28]} radius={0.13} color={MAT.skin1} />
      <Shoe x={-0.44} z={0.12} color={MAT.purple} width={0.4} />
      <Shoe x={0.44} z={0.12} color={MAT.purple} width={0.4} />
    </group>
  );
}

function NinjaNaniMesh() {
  return (
    <group>
      <StylizedFace z={3.25} skin={MAT.skin1} width={0.82} height={0.92} eyeSize={0.18} />
      <UvSphere pos={[0, 0.1, 3.95]} scale={[0.9, 0.45, 0.48]} color={MAT.darkBlue} />
      <StrokeTube
        pts={[
          [-0.84, -0.44, 3.77],
          [-0.35, -0.53, 3.88],
          [0.35, -0.53, 3.88],
          [0.84, -0.4, 3.77],
        ]}
        radius={0.1}
        color={MAT.pinkC}
      />
      <StrokeTube
        pts={[
          [0.7, 0.05, 3.98],
          [1.25, 0.1, 4.08],
          [1.55, 0.1, 3.72],
        ]}
        radius={0.24}
        color={MAT.darkBlue}
      />
      <BevelBox pos={[0, 0, 1.95]} scale={[1.0, 0.42, 1.22]} color={MAT.darkBlue} />
      <CylBetween a={[-0.27, 0, 1.3]} b={[-0.4, 0, 0.24]} radius={0.21} color={MAT.darkBlue} />
      <CylBetween a={[0.27, 0, 1.3]} b={[0.4, 0, 0.24]} radius={0.21} color={MAT.darkBlue} />
      <Shoe x={-0.42} z={0.08} color={MAT.darkBlue} width={0.42} />
      <Shoe x={0.42} z={0.08} color={MAT.darkBlue} width={0.42} />
      <Limb a={[-0.48, 0, 2.4]} b={[-1.08, -0.02, 2.78]} r={0.18} color={MAT.darkBlue} />
      <UvSphere pos={[-1.15, -0.05, 2.9]} scale={[0.22, 0.2, 0.24]} color={MAT.skin1} />
      <Limb a={[0.48, 0, 2.38]} b={[1.15, -0.02, 2.05]} r={0.18} color={MAT.darkBlue} />
      <UvSphere pos={[1.24, -0.05, 2.0]} scale={[0.22, 0.2, 0.24]} color={MAT.skin1} />
      <BevelBox pos={[0, -0.26, 1.55]} scale={[1.05, 0.12, 0.22]} color={MAT.pinkC} />
      <StrokeTube pts={[[-0.4, -0.27, 2.48], [0.4, -0.28, 1.7]]} radius={0.045} color={MAT.ink} />
      <StrokeTube pts={[[0.4, -0.28, 2.48], [-0.4, -0.28, 1.7]]} radius={0.045} color={MAT.ink} />
      <StrokeTube pts={[[-0.35, -0.3, 1.55], [-0.55, -0.34, 1.1]]} radius={0.07} color={MAT.pinkC} />
    </group>
  );
}

export function SixStylizedFighter({
  id,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  mood = 'cocky',
  animState = 'idle',
  animProgress = 0,
}: StylizedFighterProps) {
  const bodyRef = useRef<THREE.Group>(null);
  const starsRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const g = bodyRef.current;
    if (!g) return;
    const t = clock.getElapsedTime();

    g.position.set(0, 0, 0);
    g.rotation.set(0, 0, 0);
    g.scale.setScalar(1);

    if (animState === 'idle') {
      g.position.y = Math.abs(Math.sin(t * 2.4)) * 0.08;
      g.rotation.z = Math.sin(t * 1.8) * 0.03;
    } else if (animState === 'attackMove') {
      const k = Math.sin(animProgress * Math.PI);
      g.position.z = k * 3.2;
      g.position.y = Math.sin(animProgress * Math.PI) * 0.9;
      g.rotation.y = Math.sin(animProgress * Math.PI * 2) * 0.45;
    } else if (animState === 'hitLight' || animState === 'hitMedium') {
      const k = Math.sin(animProgress * Math.PI);
      g.position.z = -k * 0.8;
      g.rotation.x = -k * 0.3;
    } else if (animState === 'hitHeavy' || animState === 'hitToing') {
      const k = Math.sin(animProgress * Math.PI);
      g.position.set(0, k * 1.4, -k * 1.6);
      g.rotation.x = -k * 1.2;
      g.rotation.y = animProgress * Math.PI * 2;
    } else if (animState === 'hitPancake') {
      const flat = Math.sin(animProgress * Math.PI);
      g.scale.set(1 + flat * 0.45, Math.max(0.2, 1 - flat * 0.8), 1 + flat * 0.45);
    } else if (animState === 'koFall' || animState === 'koDown') {
      const k = animState === 'koDown' ? 1 : Math.min(1, animProgress * 1.3);
      g.position.set(0, 0.35 * k, -1.2 * k);
      g.rotation.x = -k * (Math.PI / 2);
    } else if (animState === 'victory') {
      g.position.y = Math.abs(Math.sin(t * 5.2)) * 0.35;
      g.rotation.y = Math.sin(t * 3.0) * 0.25;
    }

    if (starsRef.current && (mood === 'dizzy' || mood === 'ko')) {
      starsRef.current.rotation.y = t * 4.5;
    }
  });

  const body = (() => {
    switch (id) {
      case 'professor':
        return <ProfessorPipMesh />;
      case 'melon':
        return <MelonMaxMesh />;
      case 'tank':
        return <TinyTankMesh />;
      case 'lefty':
        return <LeftyLouMesh />;
      case 'granny':
        return <GrannyStylizedMesh />;
      case 'ninja':
        return <NinjaNaniMesh />;
    }
  })();

  return (
    <group position={position} rotation={rotation} scale={SCALE_TO_ARENA}>
      <group ref={bodyRef}>
        {body}
        {(mood === 'dizzy' || mood === 'ko') && (
          <group ref={starsRef} position={b2t(0, 0, 4.75)}>
            {[0, 1, 2].map((idx) => {
              const a = (idx / 3) * Math.PI * 2;
              return (
                <mesh key={idx} position={[Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45]}>
                  <octahedronGeometry args={[0.09, 0]} />
                  <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={0.6} />
                </mesh>
              );
            })}
          </group>
        )}
      </group>
    </group>
  );
}

export default SixStylizedFighter;
