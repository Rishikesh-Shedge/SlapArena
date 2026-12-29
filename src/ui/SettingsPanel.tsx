import { useState } from 'react';
import { useGameStore, type GraphicsQuality } from '../store/useGameStore';
import { GameButton } from './GameButton';

interface SettingsPanelProps {
  onClose: () => void;
}

/**
 * Persisted audio (with per-channel mute), graphics, camera sensitivity, and fullscreen settings panel.
 */
export function SettingsPanel({ onClose }: SettingsPanelProps) {
  const settings = useGameStore((s) => s.settings);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const resetSettings = useGameStore((s) => s.resetSettings);
  const [isFullscreen, setIsFullscreen] = useState(
    () => typeof document !== 'undefined' && Boolean(document.fullscreenElement),
  );

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Ignore if browser blocks fullscreen without user gesture
    }
  };

  const renderAudioSlider = (
    label: string,
    value: number,
    isMuted: boolean,
    onChange: (val: number) => void,
    onToggleMute: () => void,
  ) => (
    <div className="sa-item-card" style={{ padding: 10, gap: 6 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, fontWeight: 700 }}>
        <span>{label}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: isMuted ? '#64748b' : '#38bdf8' }}>
            {isMuted ? 'MUTED' : `${value}%`}
          </span>
          <GameButton
            variant={isMuted ? 'primary' : 'ghost'}
            size="sm"
            onClick={onToggleMute}
            aria-label={`Toggle mute for ${label}`}
          >
            {isMuted ? '🔇' : '🔊'}
          </GameButton>
        </div>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        disabled={isMuted}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="sa-grid-2">
        {renderAudioSlider(
          'Master Volume',
          settings.masterVolume,
          settings.muted,
          (v) => updateSettings({ masterVolume: v }),
          () => updateSettings({ muted: !settings.muted }),
        )}
        {renderAudioSlider(
          'Music Volume',
          settings.musicVolume,
          settings.musicMuted,
          (v) => updateSettings({ musicVolume: v }),
          () => updateSettings({ musicMuted: !settings.musicMuted }),
        )}
        {renderAudioSlider(
          'Sound Effects',
          settings.sfxVolume,
          settings.sfxMuted,
          (v) => updateSettings({ sfxVolume: v }),
          () => updateSettings({ sfxMuted: !settings.sfxMuted }),
        )}
        {renderAudioSlider(
          'Crowd & Announcer',
          settings.crowdVolume,
          settings.crowdMuted,
          (v) => updateSettings({ crowdVolume: v }),
          () => updateSettings({ crowdMuted: !settings.crowdMuted }),
        )}
      </div>

      <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700 }}>
          <span>Camera Sensitivity</span>
          <span style={{ color: '#38bdf8' }}>{settings.cameraSensitivity}x</span>
        </div>
        <input
          type="range"
          min={0.5}
          max={2.0}
          step={0.1}
          value={settings.cameraSensitivity}
          onChange={(e) => updateSettings({ cameraSensitivity: Number(e.target.value) })}
        />
      </label>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>Graphics Quality (Live)</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {(['low', 'medium', 'high'] as GraphicsQuality[]).map((q) => (
            <GameButton
              key={q}
              variant={settings.graphicsQuality === q ? 'blue' : 'secondary'}
              size="sm"
              onClick={() => updateSettings({ graphicsQuality: q })}
            >
              {q.toUpperCase()}
            </GameButton>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <GameButton variant="secondary" size="sm" onClick={toggleFullscreen}>
          {isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
        </GameButton>

        <div style={{ display: 'flex', gap: 10 }}>
          <GameButton variant="ghost" size="sm" onClick={resetSettings}>
            Reset Defaults
          </GameButton>
          <GameButton variant="primary" size="sm" onClick={onClose}>
            Done
          </GameButton>
        </div>
      </div>
    </div>
  );
}
