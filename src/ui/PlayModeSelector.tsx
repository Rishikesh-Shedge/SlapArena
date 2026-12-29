import { useGameStore } from '../store/useGameStore';
import { GameButton } from './GameButton';

/**
 * Three prominent play mode buttons with QUICK MATCH highlighted as primary CTA.
 */
export function PlayModeSelector() {
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  return (
    <div className="sa-play-modes">
      <GameButton
        variant="blue"
        size="lg"
        icon="🤖"
        onClick={() => setActiveModal('bot')}
      >
        Play vs Bot
      </GameButton>

      <GameButton
        variant="primary"
        size="lg"
        icon="⚡"
        className="sa-quick-match-cta"
        onClick={() => setActiveModal('quickMatch')}
      >
        Quick Match
      </GameButton>

      <GameButton
        variant="yellow"
        size="lg"
        icon="🤝"
        onClick={() => setActiveModal('friendRoom')}
      >
        Play with Friend
      </GameButton>
    </div>
  );
}
