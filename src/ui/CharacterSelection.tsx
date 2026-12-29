import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { FIGHTER_LIST, type FighterId } from '../characters/fighterCatalog';
import { MixamoFighter } from '../characters/MixamoFighter';
import { useGameStore } from '../store/useGameStore';
import { GameButton } from './GameButton';

function FighterPreviewCanvas({ fighterId }: { fighterId: FighterId }) {
  return (
    <div
      style={{
        width: '100%',
        height: 200,
        borderRadius: 12,
        overflow: 'hidden',
        background: 'radial-gradient(circle at 50% 45%, #1e1b4b 0%, #090e1a 85%)',
        border: '1px solid rgba(56, 189, 248, 0.25)',
      }}
    >
      <Canvas dpr={[1, 1.25]} camera={{ position: [0, 1.2, 3.0], fov: 40 }}>
        <ambientLight intensity={1.0} />
        <directionalLight position={[2, 4, 4]} intensity={1.5} />
        <Suspense fallback={null}>
          <MixamoFighter
            fighterId={fighterId}
            position={[0, -0.1, 0]}
            rotation={[0, 0.25, 0]}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

/**
 * Character selection screen featuring all 4 uploaded Mixamo fighters in 3D.
 */
export function CharacterSelection() {
  const selectedFighterId = useGameStore((s) => s.selectedFighterId);
  const setSelectedFighterId = useGameStore((s) => s.setSelectedFighterId);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h2 className="sa-modal-title" style={{ marginBottom: 4 }}>
          Select Your Fighter
        </h2>
        <p className="sa-card-sub">
          Choose from your 4 Mixamo human fighters.
        </p>
      </div>

      <div className="sa-grid-2">
        {FIGHTER_LIST.map((fighter) => {
          const isSelected = selectedFighterId === fighter.id;
          return (
            <div
              key={fighter.id}
              className={`sa-item-card ${isSelected ? 'selected' : ''}`}
            >
              <FighterPreviewCanvas fighterId={fighter.id} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900 }}>
                    {fighter.name}
                  </h3>
                  <div style={{ fontSize: 12, fontWeight: 800, color: '#38bdf8' }}>
                    Signature: {fighter.tagline}
                  </div>
                </div>
                {isSelected && <span className="sa-level-tag">SELECTED</span>}
              </div>
              <p className="sa-card-sub">{fighter.personality}</p>
              <GameButton
                variant={isSelected ? 'yellow' : 'primary'}
                size="md"
                onClick={() => setSelectedFighterId(fighter.id)}
              >
                {isSelected ? 'Selected' : 'Select Fighter'}
              </GameButton>
            </div>
          );
        })}
      </div>
    </div>
  );
}
