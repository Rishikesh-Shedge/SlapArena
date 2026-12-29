import { useState } from 'react';
import { AnimDebug } from './dev/AnimDebug';
import { RigDebug } from './dev/RigDebug';
import { MatchHUD } from './gameplay/MatchHUD';
import { StadiumScene } from './scenes/StadiumScene';
import { useMatchStore } from './store/useMatchStore';
import { MainMenu } from './ui/MainMenu';

export function App() {
  if (import.meta.env.DEV && window.location.pathname === '/dev/rig') {
    return <RigDebug />;
  }
  if (import.meta.env.DEV && window.location.pathname === '/dev/anim') {
    return <AnimDebug />;
  }

  return <AppMain />;
}

function AppMain() {
  const [screenFlash, setScreenFlash] = useState(false);
  const [shatterAmount, setShatterAmount] = useState(0);
  const [timeFrozen, setTimeFrozen] = useState(false);
  const isInMatch = useMatchStore((s) => s.isInMatch);

  return (
    <div
      className="app-container"
      style={{
        filter: timeFrozen ? 'grayscale(0.92) contrast(1.08)' : undefined,
        transition: 'filter 0.18s ease',
      }}
    >
      <StadiumScene
        shatterAmount={shatterAmount}
        onScreenFlash={setScreenFlash}
        onPlatformShatter={setShatterAmount}
        onTimeFreeze={setTimeFrozen}
      />
      {screenFlash && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 15,
            background: 'rgba(255, 255, 255, 0.55)',
            pointerEvents: 'none',
          }}
        />
      )}
      {isInMatch ? <MatchHUD /> : <MainMenu />}
    </div>
  );
}

export default App;
