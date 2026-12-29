import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

type Look = {
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
  shoe: string;
  beard?: boolean;
};

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const IMPACT = 1.68;
const END = 4.2;

/** Keyframes: [time, value] pairs with smooth easing. */
const track = (t: number, k: [number, number][]) => {
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) {
      return THREE.MathUtils.lerp(
        k[i - 1][1],
        k[i][1],
        THREE.MathUtils.smoothstep(t, k[i - 1][0], k[i][0]),
      );
    }
  }
  return k[k.length - 1][1];
};

function canvas(draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const face = (mood: 'cocky' | 'brace' | 'dizzy') =>
  canvas((g) => {
    g.lineCap = 'round';
    const line = (
      x1: number,
      y1: number,
      cx: number,
      cy: number,
      x2: number,
      y2: number,
      w = 9,
    ) => {
      g.strokeStyle = '#2a1410';
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x1, y1);
      g.quadraticCurveTo(cx, cy, x2, y2);
      g.stroke();
    };
    const oval = (x: number, y: number, rx: number, ry: number, c: string) => {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, 7);
      g.fill();
    };
    for (const s of [-1, 1]) {
      const x = 128 + s * 46;
      if (mood === 'cocky') {
        oval(x, 110, 27, 29, '#fff');
        oval(x, 114, 15, 18, '#245b9c');
        oval(x, 115, 8, 10, '#111');
        oval(x - 6, 106, 5, 5, '#fff');
      }
      if (mood === 'brace') line(x - 24, 112, x, 130, x + 24, 112);
      if (mood === 'dizzy') {
        line(x - 18, 94, x, 112, x + 18, 130);
        line(x + 18, 94, x, 112, x - 18, 130);
      }
      line(
        x - 28,
        70 + (s < 0 ? 6 : 0),
        x,
        58,
        x + 28,
        70 + (s < 0 ? 0 : 6),
        15,
      );
    }
    line(118, 148, 128, 160, 140, 148, 6);
    if (mood === 'cocky') line(92, 188, 140, 212, 172, 172, 11);
    if (mood === 'brace') line(98, 194, 128, 180, 158, 194, 11);
    if (mood === 'dizzy') {
      oval(128, 196, 24, 28, '#5b1325');
      oval(132, 212, 16, 11, '#ff6b8a');
    }
  });

function makeFighter(look: Look) {
  const root = new THREE.Group();
  const mat = (color: string) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.55 });
  const skin = mat(look.skin);
  const shirt = mat(look.shirt);
  const pants = mat(look.pants);
  const shoe = mat(look.shoe);
  const hair = mat(look.hair);

  const add = (
    g: THREE.BufferGeometry,
    m: THREE.Material,
    parent: THREE.Object3D = root,
  ) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const ball = (r: number, m: THREE.Material, p?: THREE.Object3D) =>
    add(new THREE.SphereGeometry(r, 24, 18), m, p);
  const bone = (r0: number, r1: number, m: THREE.Material) => {
    const mesh = add(new THREE.CylinderGeometry(r1, r0, 1, 16), m);
    const jointMesh = ball(r0, m);
    const endMesh = ball(r1, m);
    return (a: THREE.Vector3, b: THREE.Vector3) => {
      const d = b.clone().sub(a);
      mesh.position.copy(a).addScaledVector(d, 0.5);
      mesh.scale.y = d.length();
      mesh.quaternion.setFromUnitVectors(UP, d.normalize());
      jointMesh.position.copy(a);
      endMesh.position.copy(b);
    };
  };

  // Shaped torso: narrow waist, broad chest, round shoulders
  const profile = [
    [0, 0],
    [0.27, 0.02],
    [0.26, 0.2],
    [0.35, 0.45],
    [0.41, 0.62],
    [0.34, 0.76],
    [0.14, 0.84],
    [0, 0.85],
  ];
  const torso = add(
    new THREE.LatheGeometry(
      profile.map(([x, y]) => new THREE.Vector2(x, y)),
      28,
    ),
    shirt,
  );
  torso.scale.set(0.75, 1, 1.1);
  const hips = ball(0.28, pants);
  hips.scale.set(0.8, 0.75, 1.05);

  const head = new THREE.Group();
  root.add(head);
  ball(0.37, skin, head).scale.set(0.95, 1.05, 0.95);
  for (const s of [-1, 1]) {
    ball(0.085, skin, head).position.set(s * 0.355, -0.02, 0);
  }
  ball(0.065, skin, head).position.set(0, -0.06, 0.37);
  add(
    new THREE.SphereGeometry(0.39, 28, 14, 0, Math.PI * 2, 0, 1.05).rotateX(
      -0.45,
    ),
    hair,
    head,
  ).position.y = 0.02;
  const quiff = ball(0.17, hair, head);
  quiff.position.set(0, 0.36, 0.1);
  quiff.scale.set(1.2, 0.75, 1.4);
  if (look.beard) {
    add(
      new THREE.SphereGeometry(0.375, 28, 12, 0, Math.PI, 2.25, 0.7),
      hair,
      head,
    );
  }
  const faces = {
    cocky: face('cocky'),
    brace: face('brace'),
    dizzy: face('dizzy'),
  };
  const faceMat = new THREE.MeshBasicMaterial({
    map: faces.cocky,
    transparent: true,
    alphaTest: 0.05,
    toneMapped: false,
  });
  add(
    new THREE.SphereGeometry(
      0.378,
      32,
      24,
      Math.PI / 2 - 0.9,
      1.8,
      Math.PI / 2 - 0.8,
      1.7,
    ),
    faceMat,
    head,
  );

  const limbs = [-1, 1].map((side) => {
    const hand = new THREE.Group();
    root.add(hand);
    ball(0.13, skin, hand).scale.set(1, 1.15, 0.65);
    ball(0.055, skin, hand).position.set(0.11, 0.03, 0.02);
    const footMesh = ball(0.16, shoe);
    footMesh.scale.set(1.6, 0.7, 1);
    return {
      side,
      hand,
      foot: footMesh,
      upper: bone(0.14, 0.11, shirt),
      fore: bone(0.11, 0.08, skin),
      thigh: bone(0.17, 0.13, pants),
      shin: bone(0.13, 0.095, pants),
    };
  });
  return { root, torso, hips, head, limbs, faces, faceMat };
}

/** Two-bone IK: returns the elbow or knee, and clamps the end to what the limb can reach. */
function joint(
  a: THREE.Vector3,
  target: THREE.Vector3,
  l1: number,
  l2: number,
  pole: THREE.Vector3,
) {
  const dir = target.clone().sub(a);
  const d = THREE.MathUtils.clamp(
    dir.length(),
    Math.abs(l1 - l2) + 0.01,
    l1 + l2 - 0.001,
  );
  dir.normalize();
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const side = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
  const mid = a
    .clone()
    .addScaledVector(dir, along)
    .addScaledVector(
      side,
      Math.sqrt(Math.max(l1 * l1 - along * along, 0)),
    );
  return { mid, end: a.clone().addScaledVector(dir, d) };
}

type Pose = {
  x: number;
  drop: number;
  lean: number;
  snap: number;
  mood: 'cocky' | 'brace' | 'dizzy';
  hands: THREE.Vector3[];
};

/** f is the way the fighter faces along x: 1 or -1. */
function apply(r: ReturnType<typeof makeFighter>, f: 1 | -1, p: Pose) {
  const hip = V(p.x, 1.12 - p.drop, 0);
  const up = V(f * Math.sin(p.lean), Math.cos(p.lean), 0);
  r.hips.position.copy(hip);
  r.torso.position.copy(hip);
  r.torso.quaternion.setFromUnitVectors(UP, up);
  r.head.position.copy(hip).addScaledVector(up, 1.17);
  r.head.rotation.set(
    0,
    f * (Math.PI / 2 - 0.65) + p.snap * 1.2,
    -f * p.lean * 0.6 + f * p.snap * 0.5,
    'ZYX',
  );
  r.faceMat.map = r.faces[p.mood];
  r.limbs.forEach((l, i) => {
    const z = -f * l.side * 0.42;
    const shoulder = hip.clone().addScaledVector(up, 0.66).setZ(z);
    const arm = joint(
      shoulder,
      p.hands[i],
      0.6,
      0.57,
      V(-f * 0.3, -1, Math.sign(z)),
    );
    l.upper(shoulder, arm.mid);
    l.fore(arm.mid, arm.end);
    l.hand.position.copy(arm.end);
    const foot = V(
      p.x - p.drop * f * 0.1 + f * (i ? -0.16 : 0.12),
      0.1,
      z * 0.65,
    );
    const pelvis = hip.clone().setZ(z * 0.4);
    const leg = joint(pelvis, foot, 0.54, 0.52, V(f, 0, 0));
    l.thigh(pelvis, leg.mid);
    l.shin(leg.mid, leg.end);
    l.foot.position.copy(leg.end).x += f * 0.09;
  });
}

type Props = {
  play: number;
  position?: [number, number, number];
  scale?: number;
  onImpact?: () => void;
};

function seeded(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function SlapDuel({
  play,
  position = [0, 0, 0],
  scale = 1,
  onImpact,
}: Props) {
  const containerRef = useRef<THREE.Group>(null);
  const sceneRef = useRef<{
    a: ReturnType<typeof makeFighter>;
    b: ReturnType<typeof makeFighter>;
    powder: THREE.Points;
    dirs: THREE.Vector3[];
    geo: THREE.BufferGeometry;
    mat: THREE.PointsMaterial;
    puff: THREE.CanvasTexture;
  } | null>(null);

  const time = useRef(END);
  const hit = useRef(true);
  const flash = useRef<THREE.PointLight>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const a = makeFighter({
      skin: '#e8a57a',
      hair: '#2b1a14',
      shirt: '#2563ff',
      pants: '#20222e',
      shoe: '#ff3d6e',
    });
    const b = makeFighter({
      skin: '#b87750',
      hair: '#17100d',
      shirt: '#f4f4fa',
      pants: '#3a3f55',
      shoe: '#19c9a0',
      beard: true,
    });
    const puff = canvas((g) => {
      const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      grad.addColorStop(0, 'rgba(255,255,255,.9)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 256);
    });
    const dirs = Array.from({ length: 70 }, (_, i) =>
      V(
        seeded(i * 3 + 1) * 1.6 - 0.3,
        seeded(i * 3 + 2) * 1.3 - 0.4,
        seeded(i * 3 + 3) - 0.5,
      ),
    );
    const geo = new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(210), 3),
    );
    const mat = new THREE.PointsMaterial({
      map: puff,
      size: 0.55,
      transparent: true,
      depthWrite: false,
      opacity: 0,
    });
    const powder = new THREE.Points(geo, mat);
    powder.frustumCulled = false;

    container.add(a.root, b.root, powder);
    sceneRef.current = { a, b, powder, dirs, geo, mat, puff };

    return () => {
      container.remove(a.root, b.root, powder);
      geo.dispose();
      mat.dispose();
      puff.dispose();
      Object.values(a.faces).forEach((t) => t.dispose());
      Object.values(b.faces).forEach((t) => t.dispose());
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (play > 0) {
      time.current = 0;
      hit.current = false;
    }
  }, [play]);

  useFrame((state, dt) => {
    const s = sceneRef.current;
    if (!s) return;
    const slow =
      time.current > IMPACT - 0.06 && time.current < IMPACT + 0.3 ? 0.25 : 1;
    const t = (time.current = Math.min(
      time.current + Math.min(dt, 0.05) * slow,
      END,
    ));
    const breathe = Math.sin(state.clock.elapsedTime * 2.5) * 0.015;
    const after = t - IMPACT;

    // Attacker: measure the cheek (reachable without clamping), wind up, crisp cheek contact, celebrate
    const hx = track(t, [
      [0, -0.3],
      [0.7, 0.46],
      [0.95, 0.46],
      [1.5, -1.42],
      [IMPACT, 0.58],
      [1.95, 0.2],
      [2.7, -0.2],
      [3.1, -0.6],
      [4.2, -0.3],
    ]);
    const hy = track(t, [
      [0, 1.45],
      [0.7, 2.24],
      [1.5, 2.35],
      [IMPACT, 2.24],
      [1.95, 1.7],
      [2.7, 1.4],
      [3.1, 2.7],
      [3.7, 2.7],
      [4.2, 1.45],
    ]);
    const hz = track(t, [
      [0, 0.5],
      [0.7, 0.36],
      [1.5, 0.95],
      [IMPACT, 0.32],
      [1.95, -0.2],
      [2.7, 0.55],
      [4.2, 0.5],
    ]);

    apply(s.a, 1, {
      x: track(t, [
        [0, -0.72],
        [1.5, -0.82],
        [IMPACT, -0.6],
        [2.4, -0.64],
        [4.2, -0.72],
      ]),
      drop: 0.06 + breathe,
      lean: track(t, [
        [0, 0.08],
        [0.7, 0.24],
        [1.5, -0.2],
        [IMPACT, 0.4],
        [2.6, 0.1],
        [4.2, 0.08],
      ]),
      snap: 0,
      mood: 'cocky',
      hands: [V(hx, hy, hz), V(-0.35, 1.3, -0.5)],
    });

    // Defender: hands behind the back, brace, head snaps, knees buckle, recover
    const x = track(t, [
      [0, 0.68],
      [IMPACT, 0.68],
      [2.1, 1.05],
      [3.2, 1.05],
      [4.2, 0.68],
    ]);
    const drop =
      track(t, [
        [0, 0.04],
        [IMPACT, 0.04],
        [2.0, 0.1],
        [2.5, 0.5],
        [3.1, 0.45],
        [4.0, 0.04],
      ]) + breathe;
    apply(s.b, -1, {
      x,
      drop,
      lean: track(t, [
        [0, 0],
        [IMPACT, -0.03],
        [1.9, -0.4],
        [2.5, 0.6],
        [3.1, 0.5],
        [4.0, 0],
      ]),
      snap: after > 0 ? Math.exp(-after * 3.5) : 0,
      mood:
        t > IMPACT && t < 3.6
          ? 'dizzy'
          : t > 0.7 && t < IMPACT
            ? 'brace'
            : 'cocky',
      hands: [V(x + 0.3, 1.12 - drop, -0.2), V(x + 0.3, 1.12 - drop, 0.2)],
    });

    if (!hit.current && after >= 0) {
      hit.current = true;
      onImpact?.();
    }
    const age = Math.max(after, 0);
    const spread = 1 - Math.exp(-age * 3);
    s.dirs.forEach((d, i) =>
      s.geo.attributes.position.setXYZ(
        i,
        0.58 + d.x * spread,
        2.26 + d.y * spread - age * age * 0.1,
        0.32 + d.z * spread,
      ),
    );
    s.geo.attributes.position.needsUpdate = true;
    s.mat.opacity = after >= 0 ? Math.max(0, 0.7 - age * 0.45) : 0;
    if (flash.current) {
      flash.current.intensity = after >= 0 ? 40 * Math.exp(-age * 12) : 0;
    }
  });

  return (
    <group ref={containerRef} position={position} scale={scale}>
      <pointLight ref={flash} position={[0.5, 2.4, 1]} intensity={0} />
      {/* Centre podium (slimmed slightly at base so shoes never clip) */}
      <mesh position-y={0.75}>
        <cylinderGeometry args={[0.21, 0.14, 1.5, 24]} />
        <meshStandardMaterial color="#171a2e" metalness={0.6} roughness={0.35} />
      </mesh>
      {[0.03, 1.5].map((y) => (
        <mesh key={y} position-y={y} rotation-x={Math.PI / 2}>
          <torusGeometry args={[y > 1 ? 0.21 : 0.15, 0.03, 10, 40]} />
          <meshBasicMaterial color="#ff4fb3" toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}
