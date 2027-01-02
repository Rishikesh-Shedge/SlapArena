import { useEffect } from 'react';
import { FIGHTER_CATALOG } from '../characters/fighterCatalog';
import { useGameStore } from '../store/useGameStore';
import { useShowcaseStore, type ShowcaseAction } from '../store/useShowcaseStore';
import { BotSelection } from './BotSelection';
import { CharacterSelection } from './CharacterSelection';
import { FriendRoomScreen } from './FriendRoomScreen';
import { GameButton } from './GameButton';
import { LeaderboardScreen } from './LeaderboardScreen';
import { Modal } from './Modal';
import { PlayModeSelector } from './PlayModeSelector';
import { QuickMatchScreen } from './QuickMatchScreen';
import { RewardsScreen } from './RewardsScreen';
import { SettingsPanel } from './SettingsPanel';
import { ShopScreen } from './ShopScreen';
import { SideNavigation } from './SideNavigation';
import { TopBar } from './TopBar';

const MODAL_TITLES = {
  none: '',
  bot: 'Play vs Bot',
  quickMatch: 'Quick Match',
  friendRoom: 'Play with Friend',
  settings: 'Settings',
} as const;

/**
 * Main arcade HUD overlay layered over the live 3D stadium and fighters.
 */
export function MainMenu() {
  const activeScreen = useGameStore((s) => s.activeScreen);
  const setActiveScreen = useGameStore((s) => s.setActiveScreen);
  const activeModal = useGameStore((s) => s.activeModal);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const selectedFighterId = useGameStore((s) => s.selectedFighterId);
  const player = useGameStore((s) => s.player);
  const activeAction = useShowcaseStore((s) => s.activeAction);
  const triggerAction = useShowcaseStore((s) => s.triggerAction);

  // Press 'N' anywhere on the home screen to test Dragon Sneeze
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyN' && !e.repeat) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        triggerAction('dragonSneeze');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerAction]);

  const showcaseButtons: { id: ShowcaseAction; label: string }[] = [
    { id: 'spaceMeteor', label: '☄️ Space Meteor' },
    { id: 'timeSnap', label: '🫰 Time Snap' },
    { id: 'magicPortal', label: '🌀 Magic Portal' },
    { id: 'shadowClones', label: '🥷 Shadow Clones' },
    { id: 'tornadoDrill', label: '🌪️ Tornado Drill' },
    { id: 'missileStrike', label: '🚀 Missile Strike' },
    { id: 'smoothDancer', label: '🕺 Smooth Dancer' },
    { id: 'dragonSneeze', label: '🐉 Dragon Sneeze' },
    { id: 'knockout', label: '👻 KO + Ghost' },
  ];

  const fighterName = FIGHTER_CATALOG[selectedFighterId].name;
  const fighterRole = FIGHTER_CATALOG[selectedFighterId].tagline;

  return (
    <div className="sa-hud-layer">
      <TopBar />
      <SideNavigation />

      <main className="sa-center-area">
        {activeScreen === 'home' ? (
          <div
            className="sa-panel"
            style={{
              alignSelf: 'flex-end',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 10px',
              flexWrap: 'wrap',
              justifyContent: 'center',
              pointerEvents: 'auto',
            }}
          >
            <span style={{ fontSize: 11, fontWeight: 800, color: '#38bdf8', marginRight: 4 }}>
              FX PREVIEW:
            </span>
            {showcaseButtons.map((btn) => (
              <GameButton
                key={btn.id}
                variant={activeAction === btn.id ? 'primary' : 'ghost'}
                size="sm"
                disabled={Boolean(activeAction)}
                onClick={() => triggerAction(btn.id)}
              >
                {btn.label}
              </GameButton>
            ))}
          </div>
        ) : (
          <div className="sa-panel sa-subscreen-panel">
            {activeScreen === 'characters' && <CharacterSelection />}
            {activeScreen === 'shop' && <ShopScreen />}
            {activeScreen === 'leaderboard' && <LeaderboardScreen />}
            {activeScreen === 'rewards' && (
              <RewardsScreen key="rewards" initialTab="rewards" />
            )}
            {activeScreen === 'missions' && (
              <RewardsScreen key="missions" initialTab="missions" />
            )}
          </div>
        )}
      </main>

      {activeScreen === 'home' && (
        <>
          <aside className="sa-right-col" aria-label="Events and Progress">
            <div className="sa-panel sa-side-card">
              <div className="sa-card-header">
                <h3 className="sa-card-title">Daily Reward</h3>
                <span style={{ fontSize: 12, color: '#4ade80', fontWeight: 800 }}>
                  READY
                </span>
              </div>
              <p className="sa-card-sub">Day 2 Bonus: 250 Coins waiting!</p>
              <div style={{ marginTop: 10 }}>
                <GameButton
                  variant="yellow"
                  size="sm"
                  onClick={() => setActiveScreen('rewards')}
                >
                  View Rewards
                </GameButton>
              </div>
            </div>

            <div className="sa-panel sa-side-card">
              <div className="sa-card-header">
                <h3 className="sa-card-title">Missions</h3>
                <span style={{ fontSize: 12, color: '#38bdf8', fontWeight: 800 }}>
                  2/4
                </span>
              </div>
              <p className="sa-card-sub">Land 5 Power Slaps (3/5)</p>
              <div style={{ marginTop: 10 }}>
                <GameButton
                  variant="secondary"
                  size="sm"
                  onClick={() => setActiveScreen('missions')}
                >
                  Open Missions
                </GameButton>
              </div>
            </div>

            <div className="sa-panel sa-side-card">
              <div className="sa-card-header">
                <h3 className="sa-card-title">Season 1 · Slap Pass</h3>
                <span style={{ fontSize: 12, color: '#ec4899', fontWeight: 900 }}>
                  TIER {player.slapPassTier}
                </span>
              </div>
              <p className="sa-card-sub">Championship Neon Tour</p>
              <div className="sa-progress-track">
                <div className="sa-progress-fill" style={{ width: '62%' }} />
              </div>
            </div>
          </aside>

          <section className="sa-bottom-bar" aria-label="Fighter Spotlight and Play Modes">
            <div className="sa-panel sa-spotlight-card">
              <div>
                <div className="sa-spotlight-badge">Active Fighter</div>
                <div className="sa-spotlight-name">{fighterName}</div>
                <div style={{ fontSize: 12, color: '#cbd5e1' }}>
                  {fighterRole}
                </div>
              </div>
              <GameButton
                variant="secondary"
                size="sm"
                onClick={() => setActiveScreen('characters')}
              >
                Change
              </GameButton>
            </div>

            <PlayModeSelector />
          </section>
        </>
      )}

      <Modal
        isOpen={activeModal !== 'none'}
        title={MODAL_TITLES[activeModal]}
        onClose={() => setActiveModal('none')}
      >
        {activeModal === 'bot' && (
          <BotSelection onClose={() => setActiveModal('none')} />
        )}
        {activeModal === 'quickMatch' && (
          <QuickMatchScreen onClose={() => setActiveModal('none')} />
        )}
        {activeModal === 'friendRoom' && (
          <FriendRoomScreen onClose={() => setActiveModal('none')} />
        )}
        {activeModal === 'settings' && (
          <SettingsPanel onClose={() => setActiveModal('none')} />
        )}
      </Modal>
    </div>
  );
}
