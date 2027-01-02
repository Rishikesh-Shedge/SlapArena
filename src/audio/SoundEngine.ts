import type { FighterPersonality } from '../animations/CharacterAnimationController';
import type { PowerZone } from '../gameplay/powerMeterConfig';
import { useGameStore } from '../store/useGameStore';

export type MusicMode = 'menu' | 'match';

type WavKey =
  | 'boing'
  | 'boom'
  | 'dragon-sneeze'
  | 'falling-whistle'
  | 'rocket-up'
  | 'slap'
  | 'whoosh'
  | 'winner-fanfare';

const WAV_FILES: Record<WavKey, string> = {
  boing: '/sounds/boing.wav',
  boom: '/sounds/boom.wav',
  'dragon-sneeze': '/sounds/dragon_sneeze.mp3',
  'falling-whistle': '/sounds/falling-whistle.wav',
  'rocket-up': '/sounds/rocket-up.wav',
  slap: '/sounds/slap.wav',
  whoosh: '/sounds/whoosh.wav',
  'winner-fanfare': '/sounds/winner-fanfare.wav',
};

/**
 * Centralized audio manager using the supplied WAV sound effects
 * plus procedural music/ambience/crowd reactions.
 * Unlocks cleanly on the first user click and respects mute/volume settings.
 */
class SoundEngineImpl {
  private ctx: AudioContext | null = null;
  private buffers = new Map<WavKey, AudioBuffer>();
  private loadingStarted = false;
  private musicInterval: number | null = null;
  private musicMode: MusicMode = 'menu';
  private musicStep = 0;
  private ambienceGain: GainNode | null = null;
  private ambienceStarted = false;

  constructor() {
    if (typeof window !== 'undefined') {
      useGameStore.subscribe(() => {
        this.syncAmbienceVolume();
      });
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.preloadWavs();
    this.ensureAmbienceLoop();
    this.ensureMusicLoop();
    return this.ctx;
  }

  private preloadWavs() {
    if (this.loadingStarted || !this.ctx) return;
    this.loadingStarted = true;
    const ctx = this.ctx;

    (Object.keys(WAV_FILES) as WavKey[]).forEach(async (key) => {
      try {
        const res = await fetch(WAV_FILES[key]);
        if (!res.ok) return;
        const arr = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arr);
        this.buffers.set(key, decoded);
      } catch {
        // Ignore if offline or unsupported
      }
    });
  }

  private playWav(key: WavKey, volumeScale = 1, playbackRate = 1) {
    const ctx = this.ensureContext();
    const vol = this.getGain('sfx');
    if (!ctx || vol <= 0.01) return;

    const buf = this.buffers.get(key);
    if (!buf) return;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = playbackRate;
    const gain = ctx.createGain();
    gain.gain.value = Math.min(1, vol * volumeScale);
    src.connect(gain).connect(ctx.destination);
    src.start();
  }

  getGain(channel: 'sfx' | 'crowd' | 'music'): number {
    const s = useGameStore.getState().settings;
    if (s.muted) return 0;
    const master = s.masterVolume / 100;
    if (channel === 'sfx' && s.sfxMuted) return 0;
    if (channel === 'crowd' && s.crowdMuted) return 0;
    if (channel === 'music' && s.musicMuted) return 0;

    const ch =
      channel === 'sfx'
        ? s.sfxVolume / 100
        : channel === 'crowd'
          ? s.crowdVolume / 100
          : s.musicVolume / 100;
    return Math.max(0, Math.min(1, master * ch));
  }

  private pitchJitter(range = 0.12): number {
    return 1 + (Math.random() * 2 - 1) * range;
  }

  private ensureAmbienceLoop() {
    if (!this.ctx || this.ambienceStarted) return;
    this.ambienceStarted = true;
    const ctx = this.ctx;
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.45;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 500;

    const gain = ctx.createGain();
    gain.gain.value = 0.04 * this.getGain('crowd');
    this.ambienceGain = gain;

    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
  }

  private syncAmbienceVolume() {
    if (!this.ctx || !this.ambienceGain) return;
    this.ambienceGain.gain.setTargetAtTime(
      0.04 * this.getGain('crowd'),
      this.ctx.currentTime,
      0.08,
    );
  }

  setMusicMode(mode: MusicMode) {
    this.musicMode = mode;
    this.musicStep = 0;
  }

  private ensureMusicLoop() {
    if (this.musicInterval !== null || typeof window === 'undefined') return;
    const menuNotes = [261.63, 329.63, 392.0, 329.63, 293.66, 349.23, 440.0, 392.0];
    const matchNotes = [196.0, 261.63, 293.66, 329.63, 392.0, 329.63, 293.66, 246.94];

    this.musicInterval = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const vol = this.getGain('music');
      if (vol <= 0.01) return;

      const ctx = this.ctx;
      const now = ctx.currentTime;
      const notes = this.musicMode === 'menu' ? menuNotes : matchNotes;
      const freq = notes[this.musicStep % notes.length];
      this.musicStep++;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = this.musicMode === 'menu' ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = this.musicMode === 'menu' ? 950 : 1200;

      const peak = (this.musicMode === 'menu' ? 0.05 : 0.04) * vol;
      gain.gain.setValueAtTime(peak, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    }, 260);
  }

  playUIClick() {
    const ctx = this.ensureContext();
    const vol = this.getGain('sfx');
    if (!ctx || vol <= 0.01) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const base = 520 * this.pitchJitter(0.08);
    osc.frequency.setValueAtTime(base, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(base * 1.4, ctx.currentTime + 0.06);
    gain.gain.setValueAtTime(0.18 * vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.075);
  }

  playUIHover() {
    const ctx = this.ensureContext();
    const vol = this.getGain('sfx');
    if (!ctx || vol <= 0.01) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(680 * this.pitchJitter(0.05), ctx.currentTime);
    gain.gain.setValueAtTime(0.06 * vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.045);
  }

  playSlapByZone(zone: PowerZone, isSpecial = false) {
    if (zone === 'weak') {
      this.playWav('slap', 0.55, 1.28);
      return;
    }
    this.playWav('slap', 1.0, this.pitchJitter(0.08));
    if (zone === 'huge' || zone === 'max' || isSpecial) {
      this.playWav('boom', 0.85, this.pitchJitter(0.06));
    }
  }

  playSlapImpact(power = 75) {
    this.playWav('slap', 0.7 + (power / 100) * 0.3, this.pitchJitter(0.08));
    if (power >= 80) {
      this.playWav('boom', 0.85);
    }
  }

  playWhoosh() {
    this.playWav('whoosh', 0.9, this.pitchJitter(0.1));
  }

  playBoing() {
    this.playWav('boing', 0.9, this.pitchJitter(0.08));
  }

  playSpaceLaunch() {
    this.playWav('rocket-up', 0.95);
  }

  playFallWhistle() {
    this.playWav('falling-whistle', 0.9);
  }

  playBodyLand() {
    this.playWav('boom', 0.75, 0.85);
  }

  playDragonSneeze() {
    this.playWav('dragon-sneeze', 1.0, 1.0);
  }

  playFloorThud() {
    this.playWav('boom', 0.95, 0.72);
    window.setTimeout(() => {
      this.playWav('boing', 0.45, 1.15);
    }, 180);
  }

  playTargetLock() {
    const ctx = this.ensureContext();
    const vol = this.getGain('sfx');
    if (!ctx || vol <= 0.01) return;

    const now = ctx.currentTime;
    [0, 0.28, 0.56, 0.84].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 3 ? 1760 : 1320, now + offset);
      gain.gain.setValueAtTime(0.16 * vol, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + (idx === 3 ? 0.28 : 0.12));
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + (idx === 3 ? 0.3 : 0.14));
    });
  }

  playMissileIncoming() {
    this.playWav('rocket-up', 0.95, 0.82);
    this.playWav('falling-whistle', 0.85, 0.88);
  }

  playMissileBoom() {
    this.playWav('boom', 1.0, 0.82);
    window.setTimeout(() => {
      this.playWav('boom', 0.95, 0.68);
    }, 280);
    window.setTimeout(() => {
      this.playWav('boom', 0.85, 0.95);
    }, 520);
  }

  playKnockoutBell() {
    this.playWav('boom', 1.0);
  }

  playWinnerFanfare() {
    this.playWav('winner-fanfare', 1.0);
  }

  playCharacterReaction(
    personality: FighterPersonality,
    mood: 'pain' | 'victory' | 'nervous',
  ) {
    const ctx = this.ensureContext();
    const vol = this.getGain('sfx');
    if (!ctx || vol <= 0.01) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const isBeast = personality === 'beast';

    osc.type = isBeast ? 'sawtooth' : 'triangle';
    if (mood === 'pain') {
      const start = isBeast ? 190 : 520;
      const end = isBeast ? 95 : 290;
      osc.frequency.setValueAtTime(start * this.pitchJitter(0.1), now);
      osc.frequency.exponentialRampToValueAtTime(end, now + 0.24);
    } else if (mood === 'victory') {
      const start = isBeast ? 160 : 380;
      osc.frequency.setValueAtTime(start, now);
      osc.frequency.exponentialRampToValueAtTime(start * 1.45, now + 0.25);
    } else {
      osc.frequency.setValueAtTime(isBeast ? 210 : 480, now);
      osc.frequency.exponentialRampToValueAtTime(isBeast ? 240 : 560, now + 0.14);
    }

    gain.gain.setValueAtTime(0.15 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  playCrowdCheer(intensity = 1) {
    const ctx = this.ensureContext();
    const vol = this.getGain('crowd');
    if (!ctx || vol <= 0.01) return;

    const now = ctx.currentTime;
    const duration = 0.75 + intensity * 0.45;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 920 * this.pitchJitter(0.12);
    filter.Q.value = 0.7;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.28 * vol * Math.min(1.3, intensity), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(now);
  }

  playCrowdLaugh() {
    const ctx = this.ensureContext();
    const vol = this.getGain('crowd');
    if (!ctx || vol <= 0.01) return;

    const now = ctx.currentTime;
    [0, 0.14, 0.28, 0.42].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const freq = (340 - idx * 25) * this.pitchJitter(0.06);
      osc.frequency.setValueAtTime(freq, now + offset);
      gain.gain.setValueAtTime(0.14 * vol, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.1);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.11);
    });
  }

  playAnnouncerStinger() {
    this.playWav('winner-fanfare', 0.55);
  }

  playDizzyReaction() {
    this.playBoing();
  }

  playRasenganCharge() {
    const ctx = this.ensureContext();
    const vol = this.getGain('sfx');
    if (!ctx || vol <= 0.01) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.55);
    osc2.frequency.setValueAtTime(360, now);
    osc2.frequency.exponentialRampToValueAtTime(1280, now + 0.55);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(500, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.55);

    gain.gain.setValueAtTime(0.18 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.6);
    osc2.stop(now + 0.6);
  }

  playFart() {
    const ctx = this.ensureContext();
    const vol = this.getGain('sfx');
    if (!ctx || vol <= 0.01) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(115 * this.pitchJitter(0.12), now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.42);

    // Fluttering raspberry modulation
    lfo.type = 'square';
    lfo.frequency.value = 26;
    lfoGain.gain.value = 35;
    lfo.connect(lfoGain).connect(osc.frequency);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 380;

    gain.gain.setValueAtTime(0.45 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.46);
    lfo.stop(now + 0.46);
  }

  playToing() {
    const ctx = this.ensureContext();
    const vol = this.getGain('sfx');
    if (!ctx || vol <= 0.01) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    // Classic cartoon spring "TOING-oing-oing!"
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(290, now + 0.55);

    lfo.type = 'sine';
    lfo.frequency.value = 24;
    lfoGain.gain.setValueAtTime(85, now);
    lfoGain.gain.exponentialRampToValueAtTime(12, now + 0.55);
    lfo.connect(lfoGain).connect(osc.frequency);

    gain.gain.setValueAtTime(0.42 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.6);
    lfo.stop(now + 0.6);
  }

  playPortalOpen() {
    const ctx = this.ensureContext();
    const vol = this.getGain('sfx');
    if (!ctx || vol <= 0.01) return;

    const now = ctx.currentTime;
    [440, 660, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.04);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + idx * 0.04 + 0.25);
      gain.gain.setValueAtTime(0.14 * vol, now + idx * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.28);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + idx * 0.04);
      osc.stop(now + idx * 0.04 + 0.3);
    });
  }
}

export const soundEngine = new SoundEngineImpl();
