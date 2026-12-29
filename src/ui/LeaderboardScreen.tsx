const DEMO_LEADERBOARD = [
  { rank: 1, name: 'SlapKing_Alex', avatar: '👑', wins: 84, losses: 11, slaps: 612, streak: 14 },
  { rank: 2, name: 'NeonKnuckles', avatar: '⚡', wins: 71, losses: 19, slaps: 540, streak: 9 },
  { rank: 3, name: 'ProfPanicPro', avatar: '🤓', wins: 65, losses: 22, slaps: 498, streak: 6 },
  { rank: 4, name: 'BeastMode99', avatar: '🦁', wins: 58, losses: 24, slaps: 455, streak: 4 },
  { rank: 5, name: 'TurboPalm', avatar: '🖐️', wins: 49, losses: 27, slaps: 390, streak: 3 },
];

/**
 * Global leaderboard screen clearly labeled as demonstration data.
 */
export function LeaderboardScreen() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <h2 className="sa-modal-title">Global Leaderboard</h2>
        <span className="sa-level-tag">DEMONSTRATION DATA</span>
      </div>

      <div className="sa-notice-banner">
        Sample rankings shown below are demonstration data for UI layout verification. Live rankings will sync from the multiplayer backend.
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="sa-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Player</th>
              <th>Wins</th>
              <th>Losses</th>
              <th>Total Slaps</th>
              <th>Win Streak</th>
            </tr>
          </thead>
          <tbody>
            {DEMO_LEADERBOARD.map((row) => (
              <tr key={row.rank}>
                <td style={{ fontWeight: 900, color: row.rank <= 3 ? '#facc15' : '#cbd5e1' }}>
                  #{row.rank}
                </td>
                <td style={{ fontWeight: 800 }}>
                  <span style={{ marginRight: 8 }}>{row.avatar}</span>
                  {row.name}
                </td>
                <td style={{ color: '#4ade80', fontWeight: 700 }}>{row.wins}</td>
                <td style={{ color: '#fb7185', fontWeight: 700 }}>{row.losses}</td>
                <td>{row.slaps}</td>
                <td style={{ color: '#38bdf8', fontWeight: 800 }}>🔥 {row.streak}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
