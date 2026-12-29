import { soundEngine } from './SoundEngine';

export type AnnouncerEvent =
  | 'matchStart'
  | 'goodHit'
  | 'perfectHit'
  | 'specialHit'
  | 'knockout'
  | 'winner';

const LINES_BY_EVENT: Record<AnnouncerEvent, string[]> = {
  matchStart: ['Ladies and gentlemen, here we go!'],
  goodHit: ['What a slap!', 'That one had some serious power!'],
  perfectHit: ['PERFECT HIT!', 'Did you see that?'],
  specialHit: ["He's flying!", 'What an unbelievable move!'],
  knockout: ["It's a knockout!"],
  winner: ['We have a winner!'],
};

/**
 * Placeholder registry for future pre-recorded announcer audio clips.
 * When populated with URLs in public/sounds/, clips play instead of TTS.
 */
export const ANNOUNCER_CLIP_PLACEHOLDERS: Record<AnnouncerEvent, string | null> = {
  matchStart: null,
  goodHit: null,
  perfectHit: null,
  specialHit: null,
  knockout: null,
  winner: null,
};

class AnnouncerSystem {
  private lastSpokenAt = 0;
  private readonly cooldownMs = 4500;

  announce(event: AnnouncerEvent, priority = false) {
    const vol = soundEngine.getGain('crowd');
    if (vol <= 0.01) return;

    const now = Date.now();
    if (!priority && now - this.lastSpokenAt < this.cooldownMs) {
      return;
    }
    this.lastSpokenAt = now;

    const options = LINES_BY_EVENT[event];
    const line = options[Math.floor(Math.random() * options.length)];

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(line);
        utter.volume = Math.min(1, vol);
        utter.rate = 1.12;
        utter.pitch = 1.08;
        window.speechSynthesis.speak(utter);
        return;
      } catch {
        // Fallback to stinger below
      }
    }

    soundEngine.playAnnouncerStinger();
  }
}

export const announcer = new AnnouncerSystem();
