import { useMemo } from 'react';
import * as THREE from 'three';
import {
  FIGHTER_CATALOG,
  type FighterId,
  type MixamoFighterId,
} from '../../characters/fighterCatalog';
import { MixamoFighter } from '../../characters/MixamoFighter';
import {
  SixStylizedFighter,
  type StylizedCharacterId,
} from '../../characters/stylized/SixStylizedFighters';

interface ShadowClonesVFXProps {
  active: boolean;
  attackerId: FighterId;
  attackerPos: [number, number, number];
  defenderPos: [number, number, number];
  progress: number;
}

const SMOKE_PUFFS: [number, number, number, number][] = [
  [0, 0.7, 0, 0.42],
  [0.28, 1.05, 0.18, 0.34],
  [-0.28, 0.95, -0.18, 0.36],
  [0.18, 0.45, -0.25, 0.32],
  [-0.2, 1.25, 0.2, 0.3],
];

function NarutoSmokeCloud({
  position,
  age,
}: {
  position: [number, number, number];
  age: number; // 0..1
}) {
  if (age <= 0 || age >= 1) return null;
  const expand = 0.45 + Math.sin(age * Math.PI) * 1.15;
  const opacity = Math.max(0, (1 - age) * 0.92);

  return (
    <group position={position}>
      {SMOKE_PUFFS.map(([px, py, pz, r], idx) => (
        <mesh
          key={idx}
          position={[px * expand, py + age * 0.55, pz * expand]}
          scale={expand}
        >
          <sphereGeometry args={[r, 12, 10]} />
          <meshStandardMaterial
            color="#f8fafc"
            roughness={0.95}
            transparent
            opacity={opacity}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Naruto-style Shadow Clone Jutsu VFX:
 * - 0.00..0.24: Chakra ring around attacker holding the cross-finger jutsu seal
 * - 0.20..0.34: POOF! 4 clones spawn inside white Naruto smoke clouds
 * - 0.28..0.52: All 4 clones rush to surround the defender
 * - 0.50..0.72: All 4 clones perform slap animations against the defender
 * - 0.72..0.88: POOF! All 4 clones vanish in Naruto smoke clouds
 */
export function ShadowClonesVFX({
  active,
  attackerId,
  attackerPos,
  defenderPos,
  progress,
}: ShadowClonesVFXProps) {
  const isStylized = FIGHTER_CATALOG[attackerId].kind === 'stylized';
  const dir = defenderPos[0] >= attackerPos[0] ? 1 : -1;

  const cloneConfigs = useMemo(() => {
    const offsetsFromAttacker: [number, number][] = [
      [0.15 * dir, -0.85],
      [0.15 * dir, 0.85],
      [-0.45 * dir, -0.55],
      [-0.45 * dir, 0.55],
    ];
    const surroundDefender: [number, number][] = [
      [-0.95 * dir, -0.55],
      [-0.95 * dir, 0.55],
      [0.85 * dir, -0.55],
      [0.85 * dir, 0.55],
    ];
    return offsetsFromAttacker.map((spawn, idx) => ({
      spawn: [
        attackerPos[0] + spawn[0],
        attackerPos[1],
        attackerPos[2] + spawn[1],
      ] as [number, number, number],
      target: [
        defenderPos[0] + surroundDefender[idx][0],
        defenderPos[1],
        defenderPos[2] + surroundDefender[idx][1],
      ] as [number, number, number],
    }));
  }, [attackerPos, defenderPos, dir]);

  if (!active) return null;

  const showSealAura = progress < 0.25;
  const clonesVisible = progress >= 0.22 && progress <= 0.74;
  const spawnSmokeAge =
    progress >= 0.19 && progress <= 0.36 ? (progress - 0.19) / 0.17 : -1;
  const despawnSmokeAge =
    progress >= 0.71 && progress <= 0.9 ? (progress - 0.71) / 0.19 : -1;

  const rushT = THREE.MathUtils.clamp((progress - 0.26) / 0.24, 0, 1);
  const easedRush = 1 - Math.pow(1 - rushT, 3);

  return (
    <group>
      {/* Chakra burst during Naruto hand-sign seal */}
      {showSealAura && (
        <mesh
          position={[attackerPos[0], attackerPos[1] + 0.06, attackerPos[2]]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={0.8 + Math.sin(progress * 40) * 0.15}
        >
          <ringGeometry args={[0.65, 1.05, 28]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.75}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Spawn POOF smoke clouds */}
      {spawnSmokeAge > 0 &&
        cloneConfigs.map((cfg, idx) => (
          <NarutoSmokeCloud key={`spawn-${idx}`} position={cfg.spawn} age={spawnSmokeAge} />
        ))}

      {/* 4 Animated Shadow Clones rushing & slapping */}
      {clonesVisible &&
        cloneConfigs.map((cfg, idx) => {
          const x = THREE.MathUtils.lerp(cfg.spawn[0], cfg.target[0], easedRush);
          const z = THREE.MathUtils.lerp(cfg.spawn[2], cfg.target[2], easedRush);
          const hop =
            rushT > 0 && rushT < 1 ? Math.abs(Math.sin(rushT * Math.PI * 2)) * 0.35 : 0;
          const yaw = Math.atan2(defenderPos[0] - x, defenderPos[2] - z);

          const slapStart = 0.48 + idx * 0.04;
          const isSlapping = progress >= slapStart;
          const slapProg = isSlapping
            ? THREE.MathUtils.clamp((progress - slapStart) / 0.2, 0, 1)
            : 0;

          return (
            <group
              key={`clone-${idx}`}
              position={[x, cfg.spawn[1] + hop, z]}
              rotation={[0, yaw, 0]}
            >
              {isStylized ? (
                <SixStylizedFighter
                  id={attackerId as StylizedCharacterId}
                  animState={isSlapping ? 'attackMove' : 'idle'}
                  animProgress={slapProg}
                  moveType="dragonSneeze"
                />
              ) : (
                <MixamoFighter
                  fighterId={attackerId as MixamoFighterId}
                  animState={isSlapping ? 'attackMove' : 'idle'}
                  animProgress={slapProg}
                  moveType="timeSnap"
                />
              )}
            </group>
          );
        })}

      {/* Despawn POOF smoke clouds */}
      {despawnSmokeAge > 0 &&
        cloneConfigs.map((cfg, idx) => (
          <NarutoSmokeCloud
            key={`despawn-${idx}`}
            position={cfg.target}
            age={despawnSmokeAge}
          />
        ))}
    </group>
  );
}
