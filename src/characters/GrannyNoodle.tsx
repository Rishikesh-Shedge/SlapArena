import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { MoveType } from '../animations/SignatureMoves';
import type { CartoonMood } from './CartoonFace';
import { HUMAN_MODELS } from './rig/assetManifest';
import { CharacterRig } from './rig/CharacterRig';
import { CLIP_LIBRARY } from './rig/clipLibrary';
import type { CharacterRigAPI } from './rig/useCharacterRig';

export type GrannyAnimState =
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

interface GrannyNoodleProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  mood?: CartoonMood;
  animState?: GrannyAnimState;
  animProgress?: number;
  moveType?: MoveType;
  powerScale?: number;
  facingDir?: 1 | -1;
}

const RIG_SCALE = 0.85;
const HIDDEN_BONE_REGIONS = new Set([
  'mixamorigHips',
  'mixamorigSpine',
  'mixamorigSpine1',
  'mixamorigSpine2',
  'mixamorigLeftArm',
  'mixamorigLeftForeArm',
]);

function normalizeBoneKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function createPolkaDotDressTexture(): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d')!;

  g.fillStyle = '#F2A7C3';
  g.fillRect(0, 0, size, size);

  // Dots ~6% of skirt width, offset rows
  const dotRadius = size * 0.03;
  const stepX = size / 6;
  const stepY = size / 6;
  g.fillStyle = '#ffffff';
  for (let row = 0; row < 7; row++) {
    const y = row * stepY + stepY * 0.5;
    const xOffset = row % 2 === 1 ? stepX * 0.5 : 0;
    for (let col = -1; col < 7; col++) {
      const x = col * stepX + xOffset;
      g.beginPath();
      g.arc(x, y, dotRadius, 0, Math.PI * 2);
      g.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.5);
  return tex;
}

function createDressGeometry(): THREE.LatheGeometry {
  // Profile from mid-calf (-0.52m relative to Hips) up to shoulders (+0.38m)
  const pts = [
    new THREE.Vector2(0.36, -0.52),
    new THREE.Vector2(0.33, -0.34),
    new THREE.Vector2(0.27, -0.14),
    new THREE.Vector2(0.22, 0.04),
    new THREE.Vector2(0.19, 0.2),
    new THREE.Vector2(0.21, 0.34),
    new THREE.Vector2(0.13, 0.4),
  ];
  const geo = new THREE.LatheGeometry(pts, 32);

  // Subtle fabric fold / noise displacement so it is not a rigid cone
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(z, x);
    const hemFactor = THREE.MathUtils.clamp((0.38 - y) / 0.9, 0, 1);
    const ripple =
      Math.sin(angle * 7 + y * 5) * 0.014 * hemFactor +
      Math.cos(angle * 11 - y * 3) * 0.007 * hemFactor;
    const r = Math.hypot(x, z);
    if (r > 0.01) {
      const scale = (r + ripple) / r;
      pos.setX(i, x * scale);
      pos.setZ(i, z * scale);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

function hideMeshTrianglesByBones(
  skinnedMesh: THREE.SkinnedMesh,
  hiddenNormNames: Set<string>,
): string[] {
  const geo = skinnedMesh.geometry.clone();
  const index = geo.getIndex();
  const skinIndex = geo.getAttribute('skinIndex');
  const skinWeight = geo.getAttribute('skinWeight');
  const bones = skinnedMesh.skeleton.bones;

  if (!index || !skinIndex || !skinWeight) return [];

  const hiddenIndices = new Set<number>();
  const hiddenMatchedNames: string[] = [];
  bones.forEach((b, idx) => {
    if (hiddenNormNames.has(normalizeBoneKey(b.name))) {
      hiddenIndices.add(idx);
      hiddenMatchedNames.push(b.name);
    }
  });

  const isVertexHidden = (vIdx: number): boolean => {
    let hiddenWeight = 0;
    for (let k = 0; k < 4; k++) {
      const bIdx =
        k === 0
          ? skinIndex.getX(vIdx)
          : k === 1
            ? skinIndex.getY(vIdx)
            : k === 2
              ? skinIndex.getZ(vIdx)
              : skinIndex.getW(vIdx);
      const w =
        k === 0
          ? skinWeight.getX(vIdx)
          : k === 1
            ? skinWeight.getY(vIdx)
            : k === 2
              ? skinWeight.getZ(vIdx)
              : skinWeight.getW(vIdx);
      if (hiddenIndices.has(bIdx)) {
        hiddenWeight += w;
      }
    }
    return hiddenWeight > 0.45;
  };

  const kept: number[] = [];
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i);
    const b = index.getX(i + 1);
    const c = index.getX(i + 2);
    if (!isVertexHidden(a) && !isVertexHidden(b) && !isVertexHidden(c)) {
      kept.push(a, b, c);
    }
  }

  geo.setIndex(kept);
  skinnedMesh.geometry = geo;
  return hiddenMatchedNames;
}

function createTaperedTubeGeometry(
  curve: THREE.CatmullRomCurve3,
  tubularSegments: number,
  radialSegments: number,
  rStart: number,
  rEnd: number,
): THREE.TubeGeometry {
  const geo = new THREE.TubeGeometry(curve, tubularSegments, 1, radialSegments, false);
  const pos = geo.attributes.position;
  const center = new THREE.Vector3();
  const offset = new THREE.Vector3();
  const ringStride = radialSegments + 1;

  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments;
    const radius = THREE.MathUtils.lerp(rStart, rEnd, u);
    curve.getPointAt(u, center);
    for (let j = 0; j < ringStride; j++) {
      const idx = i * ringStride + j;
      offset.fromBufferAttribute(pos, idx).sub(center).multiplyScalar(radius);
      pos.setXYZ(idx, center.x + offset.x, center.y + offset.y, center.z + offset.z);
    }
  }

  geo.computeVertexNormals();
  return geo;
}

function selectClipForState(
  animState: GrannyAnimState,
  moveType: MoveType,
): { clip: string; loop: boolean; clamp: boolean; timeScale: number } {
  switch (animState) {
    case 'idle':
      return { clip: 'SambaDance', loop: true, clamp: false, timeScale: 0.45 };
    case 'attackMove':
      if (moveType === 'smoothDancer') {
        return { clip: 'SambaDance', loop: true, clamp: false, timeScale: 1.5 };
      }
      if (moveType === 'dragonSneeze') {
        return { clip: 'kick', loop: false, clamp: true, timeScale: 1.2 };
      }
      return {
        clip: moveType === 'spaceMeteor' ? 'slapHeavy' : 'slap',
        loop: false,
        clamp: true,
        timeScale: 1.25,
      };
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
      return { clip: 'ko', loop: true, clamp: false, timeScale: 0.8 };
    case 'victory':
      return { clip: 'victory', loop: true, clamp: false, timeScale: 1.0 };
  }
}

/**
 * Granny Noodle rebuilt on the realistic Michelle rig:
 * 1.45m grandma proportions, pink polka-dot dress, lavender-white hair cap + bun,
 * gold round glasses, protruding buck teeth, CartoonMood expression overlay,
 * and a dynamic CatmullRomCurve3 tapered elastic noodle left arm.
 */
export function GrannyNoodle({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  mood = 'cocky',
  animState = 'idle',
  moveType = 'spaceMeteor',
  facingDir = 1,
}: GrannyNoodleProps) {
  const rootRef = useRef<THREE.Group>(null);
  const rigRef = useRef<CharacterRigAPI | null>(null);
  const headAttachRef = useRef<THREE.Group>(null);
  const hipsAttachRef = useRef<THREE.Group>(null);
  const noodleMeshRef = useRef<THREE.Mesh>(null);
  const dizzyStarsRef = useRef<THREE.Group>(null);
  const [yOffset, setYOffset] = useState(0);

  // Preload & attach Mixamo animation clips used by Granny's states
  const slapGltf = useGLTF(CLIP_LIBRARY.slap?.file ?? '/models/anim/Punching.glb');
  const slapHeavyGltf = useGLTF(
    CLIP_LIBRARY.slapHeavy?.file ?? '/models/anim/Stable Sword Outward Slash.glb',
  );
  const kickGltf = useGLTF(CLIP_LIBRARY.kick?.file ?? '/models/anim/Mma Kick.glb');
  const hitHeavyGltf = useGLTF(
    CLIP_LIBRARY.hitHeavy?.file ?? '/models/anim/Shoulder Hit And Fall.glb',
  );
  const staggerGltf = useGLTF(
    CLIP_LIBRARY.stagger?.file ?? '/models/anim/Stumble Backwards.glb',
  );
  const koGltf = useGLTF(CLIP_LIBRARY.ko?.file ?? '/models/anim/Loser.glb');
  const victoryGltf = useGLTF(
    CLIP_LIBRARY.victory?.file ?? '/models/anim/Victory.glb',
  );

  const extraClips = useMemo(() => {
    const out: Record<string, THREE.AnimationClip> = {};
    if (slapGltf.animations[0]) out.slap = slapGltf.animations[0];
    if (slapHeavyGltf.animations[0]) out.slapHeavy = slapHeavyGltf.animations[0];
    if (kickGltf.animations[0]) out.kick = kickGltf.animations[0];
    if (hitHeavyGltf.animations[0]) out.hitHeavy = hitHeavyGltf.animations[0];
    if (staggerGltf.animations[0]) out.stagger = staggerGltf.animations[0];
    if (koGltf.animations[0]) out.ko = koGltf.animations[0];
    if (victoryGltf.animations[0]) out.victory = victoryGltf.animations[0];
    return out;
  }, [
    hitHeavyGltf.animations,
    kickGltf.animations,
    koGltf.animations,
    slapGltf.animations,
    slapHeavyGltf.animations,
    staggerGltf.animations,
    victoryGltf.animations,
  ]);

  const { dressGeo, dressTex, initialNoodleGeo } = useMemo(() => {
    const dGeo = createDressGeometry();
    const dTex = createPolkaDotDressTexture();
    const nGeo = createTaperedTubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.2, 1.15, 0),
        new THREE.Vector3(-0.3, 0.92, 0.05),
        new THREE.Vector3(-0.32, 0.68, 0.1),
      ]),
      32,
      14,
      0.075,
      0.045,
    );
    return { dressGeo: dGeo, dressTex: dTex, initialNoodleGeo: nGeo };
  }, []);

  useEffect(() => {
    return () => {
      dressGeo.dispose();
      dressTex.dispose();
      initialNoodleGeo.dispose();
    };
  }, [dressGeo, dressTex, initialNoodleGeo]);

  const handleRigReady = useCallback((rig: CharacterRigAPI) => {
    rigRef.current = rig;

    // 1. Grandma proportions: widen hips & torso slightly (1.1 on x and z)
    const widenedBones: string[] = [];
    for (const bName of ['Hips', 'Spine', 'Spine1', 'Spine2']) {
      const b = rig.bone(bName);
      if (b) {
        b.scale.set(1.1, 1.0, 1.1);
        widenedBones.push(`${b.name}=(1.1,1,1.1)`);
      }
    }

    // 2. Hide rig body triangles covered by dress & left noodle arm
    const hiddenMeshes: string[] = [];
    rig.scene.traverse((obj) => {
      if ((obj as THREE.SkinnedMesh).isSkinnedMesh) {
        const sm = obj as THREE.SkinnedMesh;
        const hiddenRegions = hideMeshTrianglesByBones(sm, HIDDEN_BONE_REGIONS);
        hiddenMeshes.push(`${sm.name}[${hiddenRegions.join(',')}]`);

        // Tint hair material slightly cooler/lighter if present
        const mat = sm.material as THREE.MeshStandardMaterial;
        if (mat && mat.name === 'Ch03_Body') {
          mat.roughness = 0.65;
        }
      }
    });

    // 3. Re-parent dress to Hips and head attachments to Head
    const hipsBone = rig.bone('Hips');
    const headBone = rig.bone('Head');
    rig.scene.updateMatrixWorld(true);

    if (hipsBone && hipsAttachRef.current) {
      const ws = new THREE.Vector3();
      hipsBone.getWorldScale(ws);
      const invS = ws.y > 0 ? 1 / ws.y : 1;
      hipsAttachRef.current.scale.setScalar(invS * RIG_SCALE);
      hipsBone.add(hipsAttachRef.current);
    }

    if (headBone && headAttachRef.current) {
      const ws = new THREE.Vector3();
      headBone.getWorldScale(ws);
      const invS = ws.y > 0 ? 1 / ws.y : 1;
      headAttachRef.current.scale.setScalar(invS * RIG_SCALE);
      headBone.add(headAttachRef.current);
    }

    // 4. Measure bounding box after scaling & fix y-offset so soles sit at y=0
    rig.scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(rig.scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const computedOffset = Number((-box.min.y * RIG_SCALE).toFixed(4));
    setYOffset(computedOffset);

    console.log('[GrannyNoodle] rig ready', {
      heightM: Number((size.y * RIG_SCALE).toFixed(3)),
      yOffset: computedOffset,
      boneScales: widenedBones,
      hiddenMeshes,
    });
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

  // Rebuild elastic noodle left arm every frame from LeftArm -> LeftForeArm -> LeftHand
  const pArm = useMemo(() => new THREE.Vector3(), []);
  const pFore = useMemo(() => new THREE.Vector3(), []);
  const pHand = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const rig = rigRef.current;
    const root = rootRef.current;
    const noodleMesh = noodleMeshRef.current;
    if (rig && root && noodleMesh) {
      const bArm = rig.bone('LeftArm');
      const bFore = rig.bone('LeftForeArm');
      const bHand = rig.bone('LeftHand');
      if (bArm && bFore && bHand) {
        root.updateMatrixWorld(true);
        bArm.getWorldPosition(pArm);
        bFore.getWorldPosition(pFore);
        bHand.getWorldPosition(pHand);

        root.worldToLocal(pArm);
        root.worldToLocal(pFore);
        root.worldToLocal(pHand);

        // Add subtle elastic noodle curve bow during idle/attack
        const t = clock.getElapsedTime();
        const wobble = Math.sin(t * 5) * 0.025;
        const mid = pFore.clone().add(new THREE.Vector3(wobble, -0.02, 0.03));

        const curve = new THREE.CatmullRomCurve3([pArm, mid, pHand]);
        const nextGeo = createTaperedTubeGeometry(curve, 32, 14, 0.075, 0.045);
        noodleMesh.geometry.dispose();
        noodleMesh.geometry = nextGeo;
      }
    }

    if (dizzyStarsRef.current && (mood === 'dizzy' || mood === 'ko')) {
      dizzyStarsRef.current.rotation.y = clock.getElapsedTime() * 4.2;
    }
  });

  // Note: CharacterSelection renders facing +Z (rotation [0,0.25,0]),
  // ArenaFightersController passes rotation & facingDir.
  void facingDir;

  return (
    <group ref={rootRef} position={position} rotation={rotation}>
      <group position={[0, yOffset, 0]}>
        <CharacterRig
          model={HUMAN_MODELS.michelle}
          scale={RIG_SCALE}
          clip={clipConfig.clip}
          playOptions={playOptions}
          stripRootMotion
          extraClips={extraClips}
          onReady={handleRigReady}
        />

        {/* Dynamic elastic noodle left arm (in rootRef local space) */}
        <mesh ref={noodleMeshRef} geometry={initialNoodleGeo} castShadow receiveShadow>
          <meshStandardMaterial color="#d49b7a" roughness={0.6} />
        </mesh>

        {/* Dress attachment (re-parented to Hips on rig ready) */}
        <group ref={hipsAttachRef}>
          <mesh geometry={dressGeo} castShadow receiveShadow>
            <meshPhysicalMaterial
              map={dressTex}
              roughness={0.85}
              sheen={0.4}
              sheenColor="#ffffff"
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* Head attachments: hair cap, bun, gold glasses, buck teeth, mood overlay */}
        <group ref={headAttachRef}>
          {/* Lavender-white hair cap shell covering skull */}
          <mesh position={[0, 0.11, -0.015]} scale={[1.05, 0.95, 1.08]} castShadow>
            <sphereGeometry args={[0.128, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            <meshStandardMaterial color="#E9E4F2" roughness={0.35} />
          </mesh>

          {/* Lavender-white hair bun (r=0.11, scaled 1.0 x 1.1 x 1.0) */}
          <mesh position={[0, 0.23, -0.1]} scale={[1.0, 1.1, 1.0]} castShadow>
            <sphereGeometry args={[0.11, 20, 16]} />
            <meshStandardMaterial color="#E9E4F2" roughness={0.32} />
          </mesh>

          {/* Round gold glasses sitting in front of eyes, clear of nose */}
          <group position={[0, 0.065, 0.125]}>
            {[-1, 1].map((side) => (
              <group key={side}>
                <mesh position={[side * 0.056, 0, 0]}>
                  <torusGeometry args={[0.075, 0.008, 12, 28]} />
                  <meshStandardMaterial
                    color="#C9A227"
                    metalness={0.9}
                    roughness={0.25}
                  />
                </mesh>
                {/* Temple arm going back toward ear */}
                <mesh
                  position={[side * 0.115, 0.005, -0.07]}
                  rotation={[Math.PI / 2, 0, 0]}
                >
                  <cylinderGeometry args={[0.004, 0.004, 0.14, 8]} />
                  <meshStandardMaterial
                    color="#C9A227"
                    metalness={0.9}
                    roughness={0.25}
                  />
                </mesh>
              </group>
            ))}
            {/* Bridge */}
            <mesh position={[0, 0.01, 0.005]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.005, 0.005, 0.04, 8]} />
              <meshStandardMaterial
                color="#C9A227"
                metalness={0.9}
                roughness={0.25}
              />
            </mesh>
          </group>

          {/* Dark mouth backing + protruding white buck teeth */}
          <group position={[0, -0.025, 0.118]}>
            <mesh position={[0, -0.004, -0.006]}>
              <boxGeometry args={[0.052, 0.028, 0.012]} />
              <meshStandardMaterial color="#1e1b2e" roughness={0.8} />
            </mesh>
            {[-1, 1].map((side) => (
              <mesh key={side} position={[side * 0.013, -0.003, 0.006]} castShadow>
                <boxGeometry args={[0.02, 0.024, 0.014]} />
                <meshStandardMaterial color="#ffffff" roughness={0.2} />
              </mesh>
            ))}
          </group>

          {/* CartoonMood expression overlay (cocky | scared | hit | dizzy | ko | victory) */}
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
          {(mood === 'scared' || mood === 'hit') && (
            <mesh position={[0.11, 0.15, 0.08]}>
              <sphereGeometry args={[0.018, 10, 8]} />
              <meshStandardMaterial color="#38bdf8" roughness={0.15} />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
}

export default GrannyNoodle;
