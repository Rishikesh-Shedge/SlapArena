import { useGameStore, type BotDifficulty } from '../store/useGameStore';
import { useMatchStore } from '../store/useMatchStore';
import { GameButton } from './GameButton';

const DIFFICULTIES: {
  id: BotDifficulty;
  label: string;
  bars: number;
  personality: string;
  description: string;
}[] = [
  {
    id: 'easy',
    label: 'Easy',
    bars: 1,
    personality: 'Sleepy Rookie',
    description: 'Slow reactions and wide timing variance. Great for warming up your slap.',
  },
  {
    id: 'medium',
    label: 'Medium',
    bars: 2,
    personality: 'Showboat Contender',
    description: 'Balanced timing accuracy with playful taunts between turns.',
  },
  {
    id: 'hard',
    label: 'Hard',
    bars: 3,
    personality: 'Arena Veteran',
    description: 'Sharp meter timing and steady composure under pressure.',
  },
  {
    id: 'expert',
    label: 'Expert',
    bars: 4,
    personality: 'Grand Slap Master',
    description: 'Near-frame-perfect power meter stops and ruthless consistency.',
  },
];

interface BotSelectionProps {
  onClose: () => void;
}

/**
 * Play vs Bot difficulty selection screen launching a live 1v1 match.
 */
export function BotSelection({ onClose }: BotSelectionProps) {
  const botDifficulty = useGameStore((s) => s.botDifficulty);
  const setBotDifficulty = useGameStore((s) => s.setBotDifficulty);
  const selectedFighterId = useGameStore((s) => s.selectedFighterId);
  const startMatch = useMatchStore((s) => s.startMatch);

  const handleStartMatch = () => {
    onClose();
    startMatch(selectedFighterId, 'bot', botDifficulty);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="sa-grid-2">
        {DIFFICULTIES.map((diff) => {
          const selected = botDifficulty === diff.id;
          return (
            <button
              key={diff.id}
              type="button"
              className={`sa-item-card ${selected ? 'selected' : ''}`}
              style={{ textAlign: 'left', cursor: 'pointer', color: '#f8fafc' }}
              onClick={() => setBotDifficulty(diff.id)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <strong style={{ fontSize: 16, color: selected ? '#facc15' : '#ffffff' }}>
                  {diff.label}
                </strong>
                <span style={{ fontSize: 12, color: '#38bdf8', fontWeight: 800 }}>
                  {'▮'.repeat(diff.bars)}
                  <span style={{ opacity: 0.25 }}>{'▮'.repeat(4 - diff.bars)}</span>
                </span>
              </div>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#ec4899' }}>
                Personality: {diff.personality}
              </div>
              <p className="sa-card-sub">{diff.description}</p>
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
        <GameButton variant="secondary" onClick={onClose}>
          Back
        </GameButton>
        <GameButton variant="primary" size="lg" onClick={handleStartMatch}>
          Start Match
        </GameButton>
      </div>
    </div>
  );
}
