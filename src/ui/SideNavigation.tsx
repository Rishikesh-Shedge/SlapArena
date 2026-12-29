import { useGameStore, type NavScreen } from '../store/useGameStore';

const NAV_ITEMS: { id: NavScreen; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: '🏟️' },
  { id: 'characters', label: 'Characters', icon: '🦸' },
  { id: 'shop', label: 'Shop', icon: '🛒' },
  { id: 'leaderboard', label: 'Leaderboard', icon: '🏆' },
  { id: 'rewards', label: 'Rewards', icon: '🎁' },
  { id: 'missions', label: 'Missions', icon: '🎯' },
];

/**
 * Left arcade navigation rail.
 */
export function SideNavigation() {
  const activeScreen = useGameStore((s) => s.activeScreen);
  const setActiveScreen = useGameStore((s) => s.setActiveScreen);

  return (
    <nav className="sa-panel sa-sidenav" aria-label="Main Navigation">
      {NAV_ITEMS.map((item) => {
        const isActive = activeScreen === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`sa-nav-item ${isActive ? 'active' : ''}`}
            onClick={() => setActiveScreen(item.id)}
          >
            <span aria-hidden="true">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
