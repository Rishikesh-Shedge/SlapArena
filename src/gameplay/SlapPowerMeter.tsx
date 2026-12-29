import { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/SoundEngine';
import { GameButton } from '../ui/GameButton';
import { getMeterSpeed, POWER_ZONES } from './powerMeterConfig';

interface SlapPowerMeterProps {
  round: number;
  disabled: boolean;
  onLockPower: (meterValue: number) => void;
}

/**
 * Wide horizontal power bar at the bottom center.
 * Marker sweeps left-right-left and accelerates near the thin MAX zone.
 */
export function SlapPowerMeter({
  round,
  disabled,
  onLockPower,
}: SlapPowerMeterProps) {
  const [markerPos, setMarkerPos] = useState(0);
  const posRef = useRef(0);
  const lockedRef = useRef(false);

  useEffect(() => {
    lockedRef.current = disabled;
  }, [disabled]);

  useEffect(() => {
    if (disabled) return;
    let rafId = 0;
    const startTime = performance.now();
    const speed = getMeterSpeed(round);

    const tick = (now: number) => {
      const elapsedSec = (now - startTime) / 1000;
      const cycle = (elapsedSec * speed) % 2;
      const linear = cycle <= 1 ? cycle : 2 - cycle;
      // Accelerates near MAX so hitting the thin 6% MAX strip takes skill
      const curved = Math.pow(linear, 0.68) * 100;
      posRef.current = curved;
      setMarkerPos(curved);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [round, disabled]);

  const handleLock = useCallback(() => {
    if (disabled || lockedRef.current) return;
    lockedRef.current = true;
    soundEngine.playUIClick();
    onLockPower(posRef.current);
  }, [disabled, onLockPower]);

  useEffect(() => {
    if (disabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        handleLock();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [disabled, handleLock]);

  return (
    <div
      className="sa-panel"
      style={{
        width: '100%',
        maxWidth: 680,
        padding: '12px 18px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        pointerEvents: 'auto',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 12, fontWeight: 900, color: '#facc15', letterSpacing: '0.06em' }}>
          POWER BAR
        </span>
        <span style={{ fontSize: 12, color: '#cbd5e1', fontWeight: 700 }}>
          Press <strong>SPACE</strong> or tap <strong>SLAP!</strong>
        </span>
      </div>

      <div
        style={{
          position: 'relative',
          height: 28,
          borderRadius: 999,
          overflow: 'hidden',
          display: 'flex',
          border: '2px solid rgba(255,255,255,0.28)',
          background: '#090e1a',
        }}
      >
        {POWER_ZONES.map((z) => (
          <div
            key={z.id}
            style={{
              width: `${z.max - z.min}%`,
              height: '100%',
              background: z.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: z.id === 'max' ? 9 : 11,
              fontWeight: 900,
              color: z.id === 'max' ? '#090e1a' : '#ffffff',
              borderRight: '1px solid rgba(9,14,26,0.45)',
              userSelect: 'none',
            }}
          >
            {z.label}
          </div>
        ))}

        <div
          style={{
            position: 'absolute',
            top: -3,
            bottom: -3,
            left: `calc(${markerPos}% - 4px)`,
            width: 8,
            borderRadius: 4,
            background: '#ffffff',
            boxShadow: '0 0 12px #ffffff, 0 0 6px #facc15',
            pointerEvents: 'none',
          }}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <GameButton
          variant="primary"
          size="lg"
          disabled={disabled}
          onClick={handleLock}
          style={{ minWidth: 200 }}
        >
          👋 SLAP!
        </GameButton>
      </div>
    </div>
  );
}
