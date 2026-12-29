import { useState } from 'react';
import { GameButton } from './GameButton';

const DAILY_REWARDS = [
  { day: 'Day 1', reward: '150 🪙', status: 'claimed' },
  { day: 'Day 2', reward: '250 🪙', status: 'ready' },
  { day: 'Day 3', reward: '25 💎', status: 'locked' },
  { day: 'Day 4', reward: '500 🪙', status: 'locked' },
];

const MISSIONS = [
  { title: 'Land 5 Power Slaps', type: 'Daily', progress: 3, target: 5, reward: '200 🪙' },
  { title: 'Win 2 Matches vs Bot', type: 'Daily', progress: 1, target: 2, reward: '250 🪙' },
  { title: 'Deliver 25 Total Slaps', type: 'Weekly', progress: 18, target: 25, reward: '40 💎' },
  { title: 'Win 5 Online Matches', type: 'Weekly', progress: 0, target: 5, reward: '100 💎' },
];

interface RewardsScreenProps {
  initialTab?: 'rewards' | 'missions';
}

/**
 * Daily login rewards and daily/weekly missions UI.
 */
export function RewardsScreen({ initialTab = 'rewards' }: RewardsScreenProps) {
  const [tab, setTab] = useState<'rewards' | 'missions'>(initialTab);
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <h2 className="sa-modal-title">
          {tab === 'rewards' ? 'Daily Login Rewards' : 'Missions'}
        </h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <GameButton
            variant={tab === 'rewards' ? 'yellow' : 'secondary'}
            size="sm"
            onClick={() => setTab('rewards')}
          >
            Daily Rewards
          </GameButton>
          <GameButton
            variant={tab === 'missions' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setTab('missions')}
          >
            Missions
          </GameButton>
        </div>
      </div>

      {tab === 'rewards' ? (
        <div className="sa-grid-4">
          {DAILY_REWARDS.map((item) => (
            <div
              key={item.day}
              className={`sa-item-card ${item.status === 'ready' ? 'selected' : ''}`}
            >
              <div style={{ fontSize: 12, fontWeight: 800, color: '#38bdf8' }}>
                {item.day}
              </div>
              <div style={{ fontSize: 20, fontWeight: 900, color: '#facc15' }}>
                {item.reward}
              </div>
              <GameButton
                variant={item.status === 'ready' ? 'yellow' : 'secondary'}
                size="sm"
                disabled={item.status !== 'ready'}
                onClick={() =>
                  setNotice(
                    `${item.day} reward (${item.reward}) preview clicked. Economy persistence will be wired to backend/profile later.`,
                  )
                }
              >
                {item.status === 'claimed'
                  ? 'Claimed'
                  : item.status === 'ready'
                    ? 'Claim'
                    : 'Locked'}
              </GameButton>
            </div>
          ))}
        </div>
      ) : (
        <div className="sa-grid-2">
          {MISSIONS.map((m) => {
            const pct = Math.round((m.progress / m.target) * 100);
            return (
              <div key={m.title} className="sa-item-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: '#ec4899' }}>
                    {m.type.toUpperCase()}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 800, color: '#facc15' }}>
                    {m.reward}
                  </span>
                </div>
                <div style={{ fontSize: 15, fontWeight: 800 }}>{m.title}</div>
                <div style={{ fontSize: 12, color: '#94a3b8' }}>
                  Progress: {m.progress} / {m.target}
                </div>
                <div className="sa-progress-track">
                  <div className="sa-progress-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {notice && <div className="sa-notice-banner warn">{notice}</div>}
    </div>
  );
}
