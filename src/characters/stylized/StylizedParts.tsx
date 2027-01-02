import { useMemo } from 'react';
import * as THREE from 'three';
import { b2t, MAT } from './stylizedPalette';

export function UvSphere({
  pos,
  scale,
  color,
  roughness = 0.72,
}: {
  pos: [number, number, number];
  scale: [number, number, number];
  color: string;
  roughness?: number;
}) {
  return (
    <mesh position={b2t(pos[0], pos[1], pos[2])} scale={[scale[0], scale[2], scale[1]]} castShadow receiveShadow>
      <sphereGeometry args={[1, 24, 16]} />
      <meshStandardMaterial color={color} roughness={roughness} />
    </mesh>
  );
}

export function BevelBox({
  pos,
  scale,
  color,
  roughness = 0.72,
}: {
  pos: [number, number, number];
  scale: [number, number, number];
  color: string;
  roughness?: number;
}) {
  return (
    <mesh position={b2t(pos[0], pos[1], pos[2])} castShadow receiveShadow>
      <boxGeometry args={[scale[0], scale[2], scale[1]]} />
      <meshStandardMaterial color={color} roughness={roughness} />
    </mesh>
  );
}

export function CylBetween({
  a,
  b,
  radius,
  radius2,
  color,
}: {
  a: [number, number, number];
  b: [number, number, number];
  radius: number;
  radius2?: number;
  color: string;
}) {
  const { mid, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...b2t(a[0], a[1], a[2]));
    const vb = new THREE.Vector3(...b2t(b[0], b[1], b[2]));
    const dir = vb.clone().sub(va);
    const length = Math.max(0.001, dir.length());
    const m = va.clone().add(vb).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.normalize(),
    );
    return { mid: m, quat: q, len: length };
  }, [a, b]);

  return (
    <mesh position={mid} quaternion={quat} castShadow receiveShadow>
      <cylinderGeometry args={[radius, radius2 ?? radius, len, 18]} />
      <meshStandardMaterial color={color} roughness={0.72} />
    </mesh>
  );
}

export function Limb({
  a,
  b,
  r,
  color,
}: {
  a: [number, number, number];
  b: [number, number, number];
  r: number;
  color: string;
}) {
  return (
    <group>
      <CylBetween a={a} b={b} radius={r} color={color} />
      <UvSphere pos={a} scale={[r, r, r]} color={color} />
      <UvSphere pos={b} scale={[r, r, r]} color={color} />
    </group>
  );
}

export function StrokeTube({
  pts,
  radius,
  color,
}: {
  pts: [number, number, number][];
  radius: number;
  color: string;
}) {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      pts.map((p) => new THREE.Vector3(...b2t(p[0], p[1], p[2]))),
    );
    return new THREE.TubeGeometry(curve, 20, radius, 10, false);
  }, [pts, radius]);

  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={0.68} />
    </mesh>
  );
}

export function Shoe({
  x,
  z,
  color,
  width = 0.42,
}: {
  x: number;
  z: number;
  color: string;
  width?: number;
}) {
  return <UvSphere pos={[x, -0.04, z]} scale={[width, 0.34, 0.22]} color={color} />;
}

export function StylizedEye({
  x,
  z,
  skinY = -0.43,
  size = 0.2,
  glasses = false,
}: {
  x: number;
  z: number;
  skinY?: number;
  size?: number;
  glasses?: boolean;
}) {
  return (
    <group>
      <UvSphere pos={[x, skinY, z]} scale={[size, 0.1, size * 1.2]} color={MAT.white} roughness={0.2} />
      <UvSphere
        pos={[x + 0.015, skinY - 0.088, z]}
        scale={[size * 0.57, 0.045, size * 0.7]}
        color={MAT.iris}
        roughness={0.25}
      />
      <UvSphere
        pos={[x + 0.025, skinY - 0.126, z]}
        scale={[size * 0.28, 0.025, size * 0.39]}
        color={MAT.pupil}
        roughness={0.2}
      />
      <UvSphere
        pos={[x - 0.035, skinY - 0.151, z + size * 0.3]}
        scale={[size * 0.13, 0.018, size * 0.15]}
        color={MAT.white}
        roughness={0.15}
      />
      {glasses && (
        <mesh position={b2t(x, skinY - 0.12, z)} castShadow>
          <torusGeometry args={[size * 1.02, 0.045, 10, 28]} />
          <meshStandardMaterial color={MAT.ink} roughness={0.4} />
        </mesh>
      )}
    </group>
  );
}

export function StylizedFace({
  z,
  skin,
  width = 0.85,
  height = 0.95,
  eyeSize = 0.19,
  glasses = false,
}: {
  z: number;
  skin: string;
  width?: number;
  height?: number;
  eyeSize?: number;
  glasses?: boolean;
}) {
  return (
    <group>
      <UvSphere pos={[0, 0, z]} scale={[width, 0.48, height]} color={skin} />
      <StylizedEye x={-width * 0.36} z={z + 0.1} skinY={-0.43} size={eyeSize} glasses={glasses} />
      <StylizedEye x={width * 0.36} z={z + 0.1} skinY={-0.43} size={eyeSize} glasses={glasses} />
      <UvSphere pos={[-width * 0.62, -0.43, z - 0.28]} scale={[0.16, 0.035, 0.075]} color={MAT.pink} />
      <UvSphere pos={[width * 0.62, -0.43, z - 0.28]} scale={[0.16, 0.035, 0.075]} color={MAT.pink} />
      <UvSphere pos={[0, -0.5, z - 0.08]} scale={[0.055, 0.035, 0.045]} color={MAT.skin3} />
      <StrokeTube
        pts={[
          [-0.28, -0.49, z - 0.34],
          [0, -0.56, z - 0.46],
          [0.28, -0.49, z - 0.34],
        ]}
        radius={0.045}
        color={MAT.ink}
      />
    </group>
  );
}
