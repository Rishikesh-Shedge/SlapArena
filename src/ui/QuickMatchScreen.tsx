import { useState } from 'react';
import { GameButton } from './GameButton';

interface QuickMatchScreenProps {
  onClose: () => void;
}

/**
 * Online matchmaking queue UI prepared for Socket.IO integration.
 */
export function QuickMatchScreen({ onClose }: QuickMatchScreenProps) {
  const [isSearching, setIsSearching] = useState(true);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 16,
        padding: '12px 0',
      }}
    >
      {isSearching ? (
        <div className="sa-radar" aria-hidden="true" />
      ) : (
        <div style={{ fontSize: 42 }} aria-hidden="true">
          ⏸️
        </div>
      )}

      <div>
        <h3 style={{ margin: '0 0 6px', fontSize: 20, fontWeight: 900 }}>
          {isSearching ? 'Finding Opponent...' : 'Matchmaking Paused'}
        </h3>
        <p className="sa-card-sub">
          Status:{' '}
          <strong style={{ color: '#38bdf8' }}>
            {isSearching
              ? 'Waiting for Socket.IO matchmaking server connection'
              : 'Search cancelled'}
          </strong>
        </p>
      </div>

      <div className="sa-notice-banner" style={{ maxWidth: 460 }}>
        Online matchmaking requires the authoritative Socket.IO server (to be connected in the multiplayer milestone). No fake opponents are simulated.
      </div>

      <div style={{ display: 'flex', gap: 12 }}>
        {isSearching ? (
          <GameButton
            variant="secondary"
            onClick={() => setIsSearching(false)}
          >
            Cancel Search
          </GameButton>
        ) : (
          <GameButton variant="primary" onClick={() => setIsSearching(true)}>
            Resume Search
          </GameButton>
        )}
        <GameButton variant="ghost" onClick={onClose}>
          Close
        </GameButton>
      </div>
    </div>
  );
}
