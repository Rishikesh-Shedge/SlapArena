import { useEffect, useState } from 'react';
import { useGameStore, type BotDifficulty } from '../store/useGameStore';
import { useMatchStore } from '../store/useMatchStore';
import { GameButton } from '../ui/GameButton';
import { SlapPowerMeter } from './SlapPowerMeter';

function pickBotPower(difficulty: BotDifficulty): number {
  const rand = (min: number, max: number) => min + Math.random() * (max - min);
  switch (difficulty) {
    case 'easy':
      return rand(10, 62);
    case 'medium':
      return rand(35, 84);
    case 'hard':
      return rand(58, 95);
    case 'expert':
      return rand(76, 99);
  }
}

/**
 * Clean Match HUD: HP bars, round/turn/mute bar, wide bottom-center Power Bar,
 * comic word popups, and Victory coin count-up.
 */
export function MatchHUD() {
  const {
    mode,
    botDifficulty,
    phase,
    round,
    currentTurn,
    fighters,
    feedbackBanner,
    winner,
    coinsAwarded,
    submitPower,
    skipSlapAnimation,
    startMatch,
    exitMatch,
  } = useMatchStore();

  const selectedFighterId = useGameStore((s) => s.selectedFighterId);
  const totalWalletCoins = useGameStore((s) => s.player.coins);
  const muted = useGameStore((s) => s.settings.muted);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const [displayedAward, setDisplayedAward] = useState(0);

  const isBotTurn = mode === 'bot' && currentTurn === 2;

  useEffect(() => {
    if (phase !== 'power' || !isBotTurn) return;
    const timer = window.setTimeout(() => {
      submitPower(pickBotPower(botDifficulty));
    }, 950 + Math.random() * 450);
    return () => window.clearTimeout(timer);
  }, [phase, isBotTurn, botDifficulty, submitPower]);

  useEffect(() => {
    if (phase !== 'gameover' || coinsAwarded <= 0) return;
    let current = 0;
    const step = Math.max(1, Math.ceil(coinsAwarded / 24));
    const timer = window.setInterval(() => {
      current = Math.min(coinsAwarded, current + step);
      setDisplayedAward(current);
      if (current >= coinsAwarded) window.clearInterval(timer);
    }, 30);
    return () => window.clearInterval(timer);
  }, [phase, coinsAwarded]);

  const renderHealthCard = (playerNum: 1 | 2) => {
    const f = fighters[playerNum];
    const pct = Math.max(0, Math.min(100, (f.hp / f.maxHp) * 100));
    const isActive = phase === 'power' && currentTurn === playerNum;

    return (
      <div
        className="sa-panel"
        style={{
          flex: 1,
          maxWidth: 320,
          padding: '10px 14px',
          borderColor: isActive ? '#facc15' : 'rgba(148, 163, 184, 0.25)',
          boxShadow: isActive ? '0 0 20px rgba(250, 204, 21, 0.35)' : undefined,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 6,
          }}
        >
          <span style={{ fontSize: 14, fontWeight: 900, color: '#ffffff' }}>
            {f.name}
          </span>
          <span
            style={{
              fontSize: 13,
              fontWeight: 900,
              color: pct > 35 ? '#4ade80' : '#fb7185',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {f.hp} / {f.maxHp}
          </span>
        </div>

        <div
          style={{
            width: '100%',
            height: 14,
            borderRadius: 999,
            background: 'rgba(15, 23, 42, 0.9)',
            overflow: 'hidden',
            border: '1px solid rgba(255, 255, 255, 0.18)',
          }}
        >
          <div
            style={{
              width: `${pct}%`,
              height: '100%',
              borderRadius: 999,
              background:
                pct > 50
                  ? 'linear-gradient(90deg, #22c55e, #38bdf8)'
                  : pct > 25
                    ? 'linear-gradient(90deg, #facc15, #f97316)'
                    : 'linear-gradient(90deg, #ef4444, #ec4899)',
              transition: 'width 0.35s ease-out',
            }}
          />
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 25,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '16px 20px',
        pointerEvents: 'none',
      }}
    >
      {/* Top HP Bars */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 14,
        }}
      >
        {renderHealthCard(1)}

        <div
          className="sa-panel"
          style={{
            padding: '6px 14px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
            pointerEvents: 'auto',
          }}
        >
          <span style={{ fontSize: 11, fontWeight: 900, color: '#38bdf8' }}>
            ROUND {round}
          </span>
          <span style={{ fontSize: 13, fontWeight: 900, color: '#facc15' }}>
            {phase === 'knockout'
              ? 'KNOCKOUT!'
              : phase === 'gameover'
                ? 'VICTORY'
                : isBotTurn
                  ? "BOT'S TURN"
                  : 'YOUR TURN'}
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <GameButton
              variant="ghost"
              size="sm"
              onClick={() => updateSettings({ muted: !muted })}
              aria-label="Toggle Mute"
            >
              {muted ? '🔇' : '🔊'}
            </GameButton>
            <GameButton variant="ghost" size="sm" onClick={exitMatch}>
              Home
            </GameButton>
          </div>
        </div>

        {renderHealthCard(2)}
      </div>

      {/* Comic Word Impact Popup */}
      {phase === 'animating' && feedbackBanner && (
        <div
          style={{
            alignSelf: 'center',
            textAlign: 'center',
            padding: '10px 26px',
            borderRadius: 18,
            background: 'rgba(9, 14, 26, 0.9)',
            border: '2px solid #facc15',
            boxShadow: '0 0 28px rgba(250, 204, 21, 0.45)',
            animation: 'saFadeSlideUp 0.18s ease-out',
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 900, color: '#facc15' }}>
            {feedbackBanner.comicWord}
          </div>
          <div style={{ fontSize: 14, fontWeight: 800, color: '#ec4899' }}>
            {feedbackBanner.text} · {feedbackBanner.subtext}
          </div>
        </div>
      )}

      {/* Dedicated KNOCKOUT! Banner */}
      {phase === 'knockout' && (
        <div
          style={{
            alignSelf: 'center',
            textAlign: 'center',
            padding: '16px 36px',
            borderRadius: 20,
            background:
              'linear-gradient(135deg, rgba(236, 72, 153, 0.92), rgba(168, 85, 247, 0.92))',
            border: '3px solid #facc15',
            boxShadow: '0 0 40px rgba(236, 72, 153, 0.8)',
          }}
        >
          <div style={{ fontSize: 42, fontWeight: 900, color: '#facc15' }}>
            💥 KNOCKOUT! 💥
          </div>
        </div>
      )}

      {/* Wide Horizontal Power Bar at Bottom Center */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-end',
        }}
      >
        {phase === 'power' && !isBotTurn && (
          <SlapPowerMeter
            round={round}
            disabled={phase !== 'power'}
            onLockPower={submitPower}
          />
        )}

        {phase === 'power' && isBotTurn && (
          <div
            className="sa-panel"
            style={{
              padding: '12px 20px',
              fontSize: 14,
              fontWeight: 800,
              color: '#38bdf8',
            }}
          >
            🤖 Bot is lining up a slap...
          </div>
        )}

        {phase === 'animating' && (
          <GameButton
            variant="ghost"
            size="sm"
            onClick={skipSlapAnimation}
            style={{ pointerEvents: 'auto' }}
          >
            Skip Move ⏭️
          </GameButton>
        )}
      </div>

      {/* Victory & Coin Count-Up */}
      {phase === 'gameover' && winner && (
        <div className="sa-modal-backdrop" style={{ pointerEvents: 'auto' }}>
          <div
            className="sa-panel sa-modal-box"
            style={{
              maxWidth: 440,
              padding: 28,
              textAlign: 'center',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <div style={{ fontSize: 48 }} aria-hidden="true">
              🏆
            </div>
            <h2 className="sa-modal-title" style={{ fontSize: 24, color: '#facc15' }}>
              {fighters[winner].name} WINS!
            </h2>

            <div
              className="sa-item-card"
              style={{
                width: '100%',
                padding: 14,
                borderColor: '#facc15',
                background: 'rgba(250, 204, 21, 0.1)',
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 800, color: '#facc15' }}>
                MATCH REWARD
              </div>
              <div style={{ fontSize: 26, fontWeight: 900, color: '#ffffff' }}>
                +{displayedAward} 🪙
              </div>
              <div style={{ fontSize: 12, color: '#cbd5e1' }}>
                Wallet Balance: <strong>{totalWalletCoins.toLocaleString()} 🪙</strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
              <GameButton
                variant="primary"
                size="lg"
                onClick={() => startMatch(selectedFighterId, mode, botDifficulty)}
              >
                Rematch
              </GameButton>
              <GameButton variant="secondary" size="lg" onClick={exitMatch}>
                Home
              </GameButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
