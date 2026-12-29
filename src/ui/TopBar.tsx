import { useGameStore } from '../store/useGameStore';
import { GameButton } from './GameButton';

/**
 * Top bar displaying the SLAP ARENA logo, player profile & XP bar,
 * coin/gem balances, and settings button.
 */
export function TopBar() {
  const player = useGameStore((s) => s.player);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const muted = useGameStore((s) => s.settings.muted);
  const updateSettings = useGameStore((s) => s.updateSettings);

  const xpPercent = Math.min(100, Math.round((player.xp / player.xpMax) * 100));

  return (
    <header className="sa-panel sa-topbar">
      <div className="sa-logo-wrap">
        <div className="sa-logo-badge" aria-hidden="true">
          👋
        </div>
        <h1 className="sa-logo-text">SLAP ARENA</h1>
      </div>

      <div className="sa-player-pill">
        <div className="sa-avatar" aria-hidden="true">
          {player.avatar}
        </div>
        <div className="sa-player-meta">
          <div className="sa-player-name-row">
            <span>{player.username}</span>
            <span className="sa-level-tag">LVL {player.level}</span>
          </div>
          <div className="sa-xp-bar" title={`XP: ${player.xp} / ${player.xpMax}`}>
            <div className="sa-xp-fill" style={{ width: `${xpPercent}%` }} />
          </div>
        </div>
      </div>

      <div className="sa-topbar-right">
        <div className="sa-currency-pill" title="Coins">
          <span aria-hidden="true">🪙</span>
          <span>{player.coins.toLocaleString()}</span>
        </div>
        <div className="sa-currency-pill gems" title="Slap Gems">
          <span aria-hidden="true">💎</span>
          <span>{player.gems.toLocaleString()}</span>
        </div>
        <GameButton
          variant="ghost"
          size="sm"
          onClick={() => updateSettings({ muted: !muted })}
          aria-label="Toggle Mute"
        >
          {muted ? '🔇' : '🔊'}
        </GameButton>
        <GameButton
          variant="secondary"
          size="sm"
          icon="⚙️"
          onClick={() => setActiveModal('settings')}
          aria-label="Open Settings"
        >
          Settings
        </GameButton>
      </div>
    </header>
  );
}
