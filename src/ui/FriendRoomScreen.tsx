import { useState } from 'react';
import { GameButton } from './GameButton';

interface FriendRoomScreenProps {
  onClose: () => void;
}

/**
 * Private room UI (Create Room & Join Room) using INVITE CODE terminology,
 * prepared for real Socket.IO server confirmation.
 */
export function FriendRoomScreen({ onClose }: FriendRoomScreenProps) {
  const [tab, setTab] = useState<'create' | 'join'>('create');
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  const [createStatus, setCreateStatus] = useState<string | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  const serverRoomCode: string | null = null;

  const handleGenerateClick = () => {
    setCreateStatus(
      'Room creation requires a connected Socket.IO multiplayer server. No local fake room was created.',
    );
  };

  const handleCopyCode = async () => {
    if (!serverRoomCode) {
      setCopyFeedback('No active server INVITE CODE to copy yet.');
      return;
    }
    try {
      await navigator.clipboard.writeText(serverRoomCode);
      setCopyFeedback('INVITE CODE copied!');
    } catch {
      setCopyFeedback('Clipboard unavailable.');
    }
  };

  const handleShareInvite = async () => {
    if (!serverRoomCode) {
      setCopyFeedback('Generate a live room on the multiplayer server before sharing.');
      return;
    }
    if (navigator.share) {
      await navigator.share({
        title: 'SLAP ARENA — Invite',
        text: `Join my SLAP ARENA match with INVITE CODE: ${serverRoomCode}`,
      });
    }
  };

  const handleJoinRoom = () => {
    const cleaned = inviteCodeInput.trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(cleaned)) {
      setJoinError('Invalid INVITE CODE. Enter a 6-character alphanumeric code.');
      return;
    }
    setJoinError(
      `INVITE CODE "${cleaned}" format is valid, but the Socket.IO room server is not connected yet.`,
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 10 }}>
        <GameButton
          variant={tab === 'create' ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => setTab('create')}
        >
          Create Room
        </GameButton>
        <GameButton
          variant={tab === 'join' ? 'blue' : 'secondary'}
          size="sm"
          onClick={() => setTab('join')}
        >
          Join Room
        </GameButton>
      </div>

      {tab === 'create' ? (
        <div className="sa-item-card" style={{ gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div style={{ fontSize: 12, color: '#94a3b8', fontWeight: 800 }}>
                INVITE CODE
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, letterSpacing: '0.18em', color: '#facc15' }}>
                {serverRoomCode ?? '------'}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <GameButton variant="secondary" size="sm" onClick={handleCopyCode}>
                Copy Code
              </GameButton>
              <GameButton variant="blue" size="sm" onClick={handleShareInvite}>
                Share Invitation
              </GameButton>
            </div>
          </div>

          <div className="sa-notice-banner">
            Lobby Status: <strong>{serverRoomCode ? 'Waiting for opponent...' : 'Awaiting server room generation'}</strong>
          </div>

          {copyFeedback && <div className="sa-notice-banner warn">{copyFeedback}</div>}
          {createStatus && <div className="sa-notice-banner warn">{createStatus}</div>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <GameButton variant="ghost" onClick={onClose}>
              Close
            </GameButton>
            <GameButton variant="yellow" onClick={handleGenerateClick}>
              Generate Invite Code
            </GameButton>
          </div>
        </div>
      ) : (
        <div className="sa-item-card" style={{ gap: 12 }}>
          <label htmlFor="invite-code-input" style={{ fontSize: 13, fontWeight: 800 }}>
            Enter Friend&apos;s INVITE CODE
          </label>
          <input
            id="invite-code-input"
            className="sa-input"
            maxLength={6}
            placeholder="E.G. SLAP99"
            value={inviteCodeInput}
            onChange={(e) => {
              setInviteCodeInput(e.target.value.toUpperCase());
              setJoinError(null);
            }}
          />

          {joinError && <div className="sa-notice-banner error">{joinError}</div>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <GameButton variant="ghost" onClick={onClose}>
              Close
            </GameButton>
            <GameButton variant="blue" onClick={handleJoinRoom}>
              Join Room
            </GameButton>
          </div>
        </div>
      )}
    </div>
  );
}
