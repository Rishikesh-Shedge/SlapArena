import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  type MoveType,
  SIGNATURE_MOVES,
} from '../animations/SignatureMoves';
import { announcer } from '../audio/Announcer';
import { soundEngine } from '../audio/SoundEngine';
import type { CartoonMood } from '../characters/CartoonFace';
import {
  FIGHTER_CATALOG,
  type FighterId,
  type MixamoFighterId,
} from '../characters/fighterCatalog';
import { MixamoFighter, type MixamoAnimState } from '../characters/MixamoFighter';
import {
  SixStylizedFighter,
  type StylizedCharacterId,
} from '../characters/stylized/SixStylizedFighters';
import { PLATFORM_TOP } from '../components/stadium/FightingPlatform';
import { StadiumCamera } from '../components/stadium/StadiumCamera';
import { AnimeSlapVFX } from '../components/vfx/AnimeSlapVFX';
import { KoEffects } from '../components/vfx/KoEffects';
import { MissileStrikeVFX } from '../components/vfx/MissileStrikeVFX';
import { ShadowClonesVFX } from '../components/vfx/ShadowClonesVFX';
import { SlapVFX } from '../components/vfx/SlapVFX';
import { SpaceBackdrop } from '../components/vfx/SpaceBackdrop';
import { useCrowdStore } from '../store/useCrowdStore';
import { useMatchStore } from '../store/useMatchStore';
import { useShowcaseStore } from '../store/useShowcaseStore';

interface ArenaFightersControllerProps {
  onScreenFlash?: (active: boolean) => void;
  onPlatformShatter?: (amount: number) => void;
  onTimeFreeze?: (frozen: boolean) => void;
}

function FighterActor({
  id,
  position,
  rotation,
  mood,
  animState,
  animProgress,
  moveType,
  powerScale,
  facingDir,
}: {
  id: FighterId;
  position: [number, number, number];
  rotation: [number, number, number];
  mood: CartoonMood;
  animState: MixamoAnimState;
  animProgress: number;
  moveType: MoveType;
  powerScale: number;
  facingDir: 1 | -1;
}) {
  if (FIGHTER_CATALOG[id].kind === 'stylized') {
    return (
      <SixStylizedFighter
        id={id as StylizedCharacterId}
        position={position}
        rotation={rotation}
        mood={mood}
        animState={animState}
        animProgress={animProgress}
        moveType={moveType}
        powerScale={powerScale}
      />
    );
  }
  return (
    <MixamoFighter
      fighterId={id as MixamoFighterId}
      position={position}
      rotation={rotation}
      mood={mood}
      animState={animState}
      animProgress={animProgress}
      moveType={moveType}
      powerScale={powerScale}
      facingDir={facingDir}
    />
  );
}

/**
 * Orchestrates Granny Noodle vs Tiny Tank across all 8 signature moves,
 * Space Meteor platform shatter/rebuild, Time Snap freeze/grayscale, and KO.
 */
export function ArenaFightersController({
  onScreenFlash,
  onPlatformShatter,
  onTimeFreeze,
}: ArenaFightersControllerProps) {
  const isInMatch = useMatchStore((s) => s.isInMatch);
  const matchPhase = useMatchStore((s) => s.phase);
  const matchFighters = useMatchStore((s) => s.fighters);
  const activeSlap = useMatchStore((s) => s.activeSlap);
  const matchWinner = useMatchStore((s) => s.winner);

  const showcaseAction = useShowcaseStore((s) => s.activeAction);
  const showcaseTriggerId = useShowcaseStore((s) => s.triggerId);
  const clearShowcase = useShowcaseStore((s) => s.clearAction);

  const [progress, setProgress] = useState(0);
  const [fartActive, setFartActive] = useState(false);
  const elapsedRef = useRef(0);
  const hitStopRef = useRef(0);
  const startFiredRef = useRef(false);
  const diveFiredRef = useRef(false);
  const impactFiredRef = useRef(false);
  const koBounceFiredRef = useRef(false);
  const sneezeAudioFiredRef = useRef(false);
  const sneezeThudFiredRef = useRef(false);
  const sneezePoofFiredRef = useRef(false);
  const missileIncomingFiredRef = useRef(false);
  const missileBoomFiredRef = useRef(false);
  const flashTimeoutRef = useRef<number | null>(null);

  const activeKey = isInMatch
    ? activeSlap
      ? `match-${activeSlap.attacker}-${activeSlap.move}-${matchPhase}`
      : `match-phase-${matchPhase}`
    : `showcase-${showcaseTriggerId}-${showcaseAction ?? 'none'}`;

  useEffect(() => {
    elapsedRef.current = 0;
    hitStopRef.current = 0;
    startFiredRef.current = false;
    diveFiredRef.current = false;
    impactFiredRef.current = false;
    koBounceFiredRef.current = false;
    sneezeAudioFiredRef.current = false;
    sneezeThudFiredRef.current = false;
    sneezePoofFiredRef.current = false;
    missileIncomingFiredRef.current = false;
    missileBoomFiredRef.current = false;
    onPlatformShatter?.(0);
    onTimeFreeze?.(false);
    useCrowdStore.getState().setFrozen(false);
  }, [activeKey, onPlatformShatter, onTimeFreeze]);

  useEffect(() => {
    return () => {
      if (flashTimeoutRef.current) window.clearTimeout(flashTimeoutRef.current);
      onPlatformShatter?.(0);
      onTimeFreeze?.(false);
      useCrowdStore.getState().setFrozen(false);
    };
  }, [onPlatformShatter, onTimeFreeze]);

  useFrame((_, delta) => {
    if (hitStopRef.current > 0) {
      hitStopRef.current = Math.max(0, hitStopRef.current - delta);
      return;
    }

    // 1. Live Match Knockout Sequence
    if (isInMatch && matchPhase === 'knockout') {
      const duration = 2.6;
      if (!startFiredRef.current) {
        startFiredRef.current = true;
        setFartActive(false);
        soundEngine.playFallWhistle();
        soundEngine.playKnockoutBell();
        announcer.announce('knockout', true);
        useCrowdStore.getState().setMood('celebrate');
      }
      elapsedRef.current += delta;
      const nextP = Math.min(1, elapsedRef.current / duration);
      setProgress(nextP);

      if (!koBounceFiredRef.current && nextP >= 0.6) {
        koBounceFiredRef.current = true;
        soundEngine.playBoing();
        soundEngine.playBodyLand();
        if (Math.random() < 0.5) {
          setFartActive(true);
          soundEngine.playFart();
          soundEngine.playCrowdLaugh();
        } else {
          soundEngine.playCrowdCheer(1.3);
        }
        soundEngine.playWinnerFanfare();
        announcer.announce('winner', true);
      }

      if (nextP >= 1) {
        setProgress(0);
        useMatchStore.getState().completeKnockoutSequence();
      }
      return;
    }

    // 2. Live Match Signature Move Loop
    if (isInMatch && matchPhase === 'animating' && activeSlap) {
      const { move, evaluation } = activeSlap;
      const defenderId = matchFighters[activeSlap.attacker === 1 ? 2 : 1].id;
      const def = SIGNATURE_MOVES[move];
      const duration = def.durationSec;
      const impactAt = def.impactProgress;

      if (!startFiredRef.current) {
        startFiredRef.current = true;
        setFartActive(false);
        if (move === 'spaceMeteor') {
          soundEngine.playSpaceLaunch();
          soundEngine.playRasenganCharge();
        } else if (move === 'magicPortal') {
          soundEngine.playPortalOpen();
        } else if (move === 'missileStrike') {
          soundEngine.playTargetLock();
        } else if (move === 'shadowClones') {
          soundEngine.playRasenganCharge();
        } else {
          soundEngine.playWhoosh();
        }
      }

      if (move === 'spaceMeteor' && !diveFiredRef.current && progress >= 0.5) {
        diveFiredRef.current = true;
        soundEngine.playFallWhistle();
      }

      if (move === 'missileStrike') {
        if (!missileIncomingFiredRef.current && progress >= 0.28) {
          missileIncomingFiredRef.current = true;
          soundEngine.playMissileIncoming();
        }
        if (!missileBoomFiredRef.current && progress >= 0.56) {
          missileBoomFiredRef.current = true;
          soundEngine.playMissileBoom();
          onScreenFlash?.(true);
          flashTimeoutRef.current = window.setTimeout(() => onScreenFlash?.(false), 140);
        }
      }

      if (move === 'dragonSneeze') {
        if (!sneezeAudioFiredRef.current && progress >= 0.135) {
          sneezeAudioFiredRef.current = true;
          soundEngine.playDragonSneeze();
        }
        if (!sneezeThudFiredRef.current && progress >= 0.47) {
          sneezeThudFiredRef.current = true;
          soundEngine.playFloorThud();
          soundEngine.playCrowdLaugh();
        }
        if (!sneezePoofFiredRef.current && progress >= 0.62) {
          sneezePoofFiredRef.current = true;
          soundEngine.playBoing();
        }
      }

      // Time Snap freeze window
      if (move === 'timeSnap') {
        const frozenNow = progress >= 0.14 && progress <= 0.76;
        useCrowdStore.getState().setFrozen(frozenNow);
        onTimeFreeze?.(frozenNow);
      }

      // Space Meteor platform shatter & piece-by-piece rebuild
      if (move === 'spaceMeteor' && onPlatformShatter) {
        if (progress >= impactAt && progress < 0.88) {
          onPlatformShatter((progress - impactAt) / (0.88 - impactAt));
        } else if (progress >= 0.88) {
          onPlatformShatter(Math.max(0, 1 - (progress - 0.88) / 0.12));
        }
      }

      const rawP = elapsedRef.current / duration;
      const inSlowMo = Math.abs(rawP - impactAt) < 0.04;
      elapsedRef.current += delta * (inSlowMo ? 0.25 : 1.0);
      const nextP = Math.min(1, elapsedRef.current / duration);
      setProgress(nextP);

      if (!impactFiredRef.current && nextP >= impactAt) {
        impactFiredRef.current = true;
        useMatchStore.getState().applySlapImpact();

        if (evaluation.zone === 'good') hitStopRef.current = 0.05;
        else if (evaluation.zone === 'huge' || evaluation.zone === 'max') {
          hitStopRef.current = 0.095;
        }

        soundEngine.playSlapByZone(evaluation.zone, move === 'spaceMeteor');
        if (move === 'magicPortal') soundEngine.playToing();
        soundEngine.playCharacterReaction(
          FIGHTER_CATALOG[defenderId].voiceType,
          'pain',
        );

        useCrowdStore.getState().setMood('gasp', 550);
        window.setTimeout(() => {
          if (evaluation.zone === 'weak') {
            soundEngine.playCrowdLaugh();
            useCrowdStore.getState().setMood('laugh', 2200);
          } else {
            soundEngine.playCrowdCheer(1.25);
            useCrowdStore.getState().setMood('hype', 2600);
          }
        }, 420);

        if (evaluation.zone === 'huge' || evaluation.zone === 'max') {
          if (Math.random() < 0.35) {
            setFartActive(true);
            soundEngine.playFart();
          }
          announcer.announce('perfectHit');
          if (onScreenFlash) {
            onScreenFlash(true);
            if (flashTimeoutRef.current) window.clearTimeout(flashTimeoutRef.current);
            flashTimeoutRef.current = window.setTimeout(
              () => onScreenFlash(false),
              140,
            );
          }
        }
      }

      if (nextP >= 1) {
        setProgress(0);
        onPlatformShatter?.(0);
        onTimeFreeze?.(false);
        useCrowdStore.getState().setFrozen(false);
        useMatchStore.getState().completeSlapAnimation();
      }
      return;
    }

    // 3. Home FX Preview Showcase
    if (!isInMatch && showcaseAction) {
      const isKO = showcaseAction === 'knockout';
      const move = isKO ? null : (showcaseAction as MoveType);
      const def = move ? SIGNATURE_MOVES[move] : null;
      const duration = def ? def.durationSec : 2.4;
      const impactAt = def ? def.impactProgress : 0.6;

      if (!startFiredRef.current) {
        startFiredRef.current = true;
        setFartActive(false);
        if (move === 'spaceMeteor') {
          soundEngine.playSpaceLaunch();
          soundEngine.playRasenganCharge();
        } else if (move === 'magicPortal') {
          soundEngine.playPortalOpen();
        } else if (move === 'missileStrike') {
          soundEngine.playTargetLock();
        } else if (isKO) {
          soundEngine.playFallWhistle();
        } else {
          soundEngine.playWhoosh();
        }
      }

      if (move === 'spaceMeteor' && !diveFiredRef.current && progress >= 0.5) {
        diveFiredRef.current = true;
        soundEngine.playFallWhistle();
      }

      if (move === 'missileStrike') {
        if (!missileIncomingFiredRef.current && progress >= 0.28) {
          missileIncomingFiredRef.current = true;
          soundEngine.playMissileIncoming();
        }
        if (!missileBoomFiredRef.current && progress >= 0.56) {
          missileBoomFiredRef.current = true;
          soundEngine.playMissileBoom();
          onScreenFlash?.(true);
          flashTimeoutRef.current = window.setTimeout(() => onScreenFlash?.(false), 140);
        }
      }

      if (move === 'dragonSneeze') {
        if (!sneezeAudioFiredRef.current && progress >= 0.135) {
          sneezeAudioFiredRef.current = true;
          soundEngine.playDragonSneeze();
        }
        if (!sneezeThudFiredRef.current && progress >= 0.47) {
          sneezeThudFiredRef.current = true;
          soundEngine.playFloorThud();
          soundEngine.playCrowdLaugh();
        }
        if (!sneezePoofFiredRef.current && progress >= 0.62) {
          sneezePoofFiredRef.current = true;
          soundEngine.playBoing();
        }
      }

      if (move === 'timeSnap') {
        const frozenNow = progress >= 0.14 && progress <= 0.76;
        useCrowdStore.getState().setFrozen(frozenNow);
        onTimeFreeze?.(frozenNow);
      }

      if (move === 'spaceMeteor' && onPlatformShatter) {
        if (progress >= impactAt && progress < 0.88) {
          onPlatformShatter((progress - impactAt) / (0.88 - impactAt));
        } else if (progress >= 0.88) {
          onPlatformShatter(Math.max(0, 1 - (progress - 0.88) / 0.12));
        }
      }

      const rawP = elapsedRef.current / duration;
      const inSlowMo = !isKO && Math.abs(rawP - impactAt) < 0.04;
      elapsedRef.current += delta * (inSlowMo ? 0.25 : 1.0);
      const nextP = Math.min(1, elapsedRef.current / duration);
      setProgress(nextP);

      if (move && !impactFiredRef.current && nextP >= impactAt) {
        impactFiredRef.current = true;
        hitStopRef.current = 0.085;
        soundEngine.playSlapByZone('max', move === 'spaceMeteor');
        if (move === 'magicPortal') soundEngine.playToing();
        soundEngine.playCrowdCheer(1.2);
        useCrowdStore.getState().setMood('hype', 2200);
        if (onScreenFlash) {
          onScreenFlash(true);
          if (flashTimeoutRef.current) window.clearTimeout(flashTimeoutRef.current);
          flashTimeoutRef.current = window.setTimeout(() => onScreenFlash(false), 140);
        }
      }

      if (isKO && !koBounceFiredRef.current && nextP >= 0.6) {
        koBounceFiredRef.current = true;
        soundEngine.playBoing();
        soundEngine.playBodyLand();
        soundEngine.playCrowdCheer(1.2);
      }

      if (nextP >= 1) {
        onPlatformShatter?.(0);
        onTimeFreeze?.(false);
        useCrowdStore.getState().setFrozen(false);
        clearShowcase();
        setProgress(0);
      }
    }
  });

  const leftId: FighterId = isInMatch ? matchFighters[1].id : 'aj';
  const rightId: FighterId = isInMatch ? matchFighters[2].id : 'ch43';

  let leftAnim: MixamoAnimState = 'idle';
  let leftMood: CartoonMood = 'cocky';
  let leftProg = progress;
  let leftMove: MoveType = 'spaceMeteor';
  let leftPow = 1;

  let rightAnim: MixamoAnimState = 'idle';
  let rightMood: CartoonMood = 'cocky';
  let rightProg = progress;
  let rightMove: MoveType = 'spaceMeteor';
  let rightPow = 1;

  let showImpact = false;
  let impactProgress = 0;
  let impactIntensity = 1;
  let impactPos: [number, number, number] = [1.3, PLATFORM_TOP + 1.5, 0.2];
  let trackTarget: [number, number, number] | null = null;
  let shakeIntensity = 0;
  let zoomAmount = 0;

  let showGhost = false;
  let ghostPos: [number, number, number] = [1.45, PLATFORM_TOP + 0.8, 0];
  let showFireworks = false;
  let showSolarSystem = false;
  let showTornado = false;
  let tornadoPos: [number, number, number] = [-1.45, PLATFORM_TOP, 0];
  let showClones = false;
  let cloneAttackerId: FighterId = leftId;
  let cloneAttackerPos: [number, number, number] = [-1.45, PLATFORM_TOP, 0];
  let cloneTargetPos: [number, number, number] = [1.45, PLATFORM_TOP, 0];
  let showMissileStrike = false;
  let missileAttackerPos: [number, number, number] = [-1.45, PLATFORM_TOP, 0];
  let missileTargetPos: [number, number, number] = [1.45, PLATFORM_TOP, 0];
  let showDragon = false;
  let dragonPos: [number, number, number] = [-2.35, PLATFORM_TOP + 2.35, -0.55];
  let dragonTargetPos: [number, number, number] = [-1.45, PLATFORM_TOP + 1.0, 0];
  let dragonSneezeProgress: number | null = null;

  let showRasengan = false;
  let rasenganPos: [number, number, number] = [-1.45, PLATFORM_TOP + 1.5, 0.2];
  let showFireDive = false;
  let firePos: [number, number, number] = [0, 10, 0];
  let showFart = false;
  let fartProgress = 0;
  let fartPos: [number, number, number] = [1.65, PLATFORM_TOP + 0.8, 0];
  let showEntryPortal = false;
  let entryPortalPos: [number, number, number] = [-0.5, PLATFORM_TOP + 1.3, 0];
  let showExitPortal = false;
  let exitPortalPos: [number, number, number] = [2.35, PLATFORM_TOP + 1.3, 0];

  const applyMoveVisuals = (
    move: MoveType,
    isLeftAttacker: boolean,
    powScale: number,
    impactAt: number,
    reactionAnim: MixamoAnimState,
    reactionMood: CartoonMood,
  ) => {
    const dir = isLeftAttacker ? 1 : -1;

    if (isLeftAttacker) {
      leftAnim = 'attackMove';
      leftMove = move;
      leftPow = powScale;
      leftMood = 'cocky';
      rightMood = progress < impactAt ? 'scared' : 'hit';
    } else {
      rightAnim = 'attackMove';
      rightMove = move;
      rightPow = powScale;
      rightMood = 'cocky';
      leftMood = progress < impactAt ? 'scared' : 'hit';
    }

    if (move === 'spaceMeteor') {
      const peakY = 8.0 + 36.0 * powScale;
      if (progress > 0.08 && progress < 0.72) {
        let curY = PLATFORM_TOP + 1.5;
        if (progress < 0.28) {
          curY += (1 - Math.pow(1 - (progress - 0.08) / 0.2, 3)) * peakY;
        } else if (progress < 0.5) {
          curY += peakY;
        } else {
          const k = Math.pow((progress - 0.5) / 0.22, 2.2);
          curY += (1 - k) * peakY;
          showFireDive = true;
          firePos = [dir * (-1.45 + k * 2.0), curY, 0];
        }
        trackTarget = [0, curY, 0];
      }
      if (progress >= 0.22 && progress <= 0.58) {
        showSolarSystem = true;
      }
      if (progress >= 0.5 && progress <= 0.85) {
        showRasengan = true;
        const k = progress < 0.72 ? Math.pow((progress - 0.5) / 0.22, 2.2) : 1;
        const curY =
          progress < 0.72
            ? PLATFORM_TOP + 1.5 + (1 - k) * peakY
            : PLATFORM_TOP + 1.65;
        rasenganPos = [dir * (-1.45 + k * 2.65), curY, 0.25];
      }
    } else if (move === 'magicPortal') {
      if (progress > 0.05 && progress < 0.48) {
        showEntryPortal = true;
        entryPortalPos = [isLeftAttacker ? -0.55 : 0.55, PLATFORM_TOP + 1.35, 0];
      }
      if (progress > 0.4 && progress < 0.85) {
        showExitPortal = true;
        exitPortalPos = [isLeftAttacker ? 2.4 : -2.4, PLATFORM_TOP + 1.35, 0];
      }
    } else if (move === 'tornadoDrill' && progress < 0.65) {
      showTornado = true;
      tornadoPos = [progress < 0.35 ? -1.45 * dir : 2.1 * dir, PLATFORM_TOP, 0];
    } else if (move === 'missileStrike') {
      showMissileStrike = true;
      missileAttackerPos = [-1.45 * dir, PLATFORM_TOP, 0];
      missileTargetPos = [1.45 * dir, PLATFORM_TOP, 0];
      if (progress >= 0.56 && progress < 0.8) {
        shakeIntensity = 0.24;
      }
      if (progress >= 0.28 && progress < 0.62) {
        zoomAmount = 0.35;
      }
    } else if (move === 'shadowClones') {
      showClones = true;
      cloneAttackerId = isLeftAttacker ? leftId : rightId;
      cloneAttackerPos = [-1.45 * dir, PLATFORM_TOP, 0];
      cloneTargetPos = [1.45 * dir, PLATFORM_TOP, 0];
    } else if (move === 'dragonSneeze') {
      showDragon = true;
      // Fly from attacker side over to the opposite player
      dragonPos = [-2.0 * dir, PLATFORM_TOP + 2.4, -0.45];
      dragonTargetPos = [1.45 * dir, PLATFORM_TOP + 1.0, 0];
      dragonSneezeProgress = progress;
    }

    if (move === 'dragonSneeze') {
      // Attacker stays idle; opposite player stays still during build-up, falls on cloud hit, then gets up.
      if (progress < impactAt) {
        if (isLeftAttacker) {
          rightAnim = 'idle';
          rightMood = progress > 0.18 ? 'scared' : 'cocky';
        } else {
          leftAnim = 'idle';
          leftMood = progress > 0.18 ? 'scared' : 'cocky';
        }
      } else {
        const post = (progress - impactAt) / (1 - impactAt);
        if (isLeftAttacker) {
          rightAnim = 'sneezeFall';
          rightProg = post;
          rightMood = post < 0.35 ? 'hit' : 'dizzy';
        } else {
          leftAnim = 'sneezeFall';
          leftProg = post;
          leftMood = post < 0.35 ? 'hit' : 'dizzy';
        }
        showImpact = post < 0.22;
        impactProgress = Math.min(1, post / 0.22);
        impactIntensity = 1.0;
        impactPos = [1.45 * dir, PLATFORM_TOP + 1.3, 0.2];
      }
      if (progress >= 0.3125 && progress <= 0.42) {
        shakeIntensity = 0.09;
      }
    } else if (progress >= impactAt) {
      const post = (progress - impactAt) / (1 - impactAt);
      showImpact = post < 0.55;
      impactProgress = Math.min(1, post / 0.55);
      impactIntensity = 1.25;
      impactPos = [isLeftAttacker ? 1.35 : -1.35, PLATFORM_TOP + 1.5, 0.2];

      if (isLeftAttacker) {
        rightAnim = reactionAnim;
        rightProg = post;
        rightMood = reactionMood;
      } else {
        leftAnim = reactionAnim;
        leftProg = post;
        leftMood = reactionMood;
      }

      if (fartActive) {
        showFart = true;
        fartProgress = post;
        fartPos = [isLeftAttacker ? 1.85 : -1.85, PLATFORM_TOP + 0.9, 0];
      }

      shakeIntensity = post < 0.32 ? (1 - post / 0.32) * 0.22 : 0;
      zoomAmount = Math.sin(post * Math.PI) * 0.42;
    }
  };

  if (isInMatch) {
    if (matchPhase === 'knockout' && matchWinner) {
      showGhost = true;
      if (matchWinner === 1) {
        leftAnim = 'victory';
        leftMood = 'victory';
        rightAnim = 'koFall';
        rightMood = 'ko';
        ghostPos = [1.45, PLATFORM_TOP + 0.8, -0.8];
      } else {
        rightAnim = 'victory';
        rightMood = 'victory';
        leftAnim = 'koFall';
        leftMood = 'ko';
        ghostPos = [-1.45, PLATFORM_TOP + 0.8, -0.8];
      }
      if (progress >= 0.6 && fartActive) {
        showFart = true;
        fartProgress = (progress - 0.6) / 0.4;
        fartPos = [matchWinner === 1 ? 1.55 : -1.55, PLATFORM_TOP + 0.6, -1.0];
      }
      zoomAmount = Math.sin(progress * Math.PI) * 0.4;
      if (progress >= 0.6 && progress < 0.78) shakeIntensity = 0.18;
    } else if (matchPhase === 'gameover' && matchWinner) {
      showGhost = true;
      showFireworks = true;
      if (matchWinner === 1) {
        leftAnim = 'victory';
        leftMood = 'victory';
        rightAnim = 'koDown';
        rightMood = 'ko';
        ghostPos = [1.45, PLATFORM_TOP + 0.8, -0.8];
      } else {
        rightAnim = 'victory';
        rightMood = 'victory';
        leftAnim = 'koDown';
        leftMood = 'ko';
        ghostPos = [-1.45, PLATFORM_TOP + 0.8, -0.8];
      }
    } else if (matchPhase === 'animating' && activeSlap) {
      const { attacker, move, evaluation, reactionTier } = activeSlap;
      const impactAt = SIGNATURE_MOVES[move].impactProgress;
      const powScale =
        evaluation.zone === 'weak'
          ? 0.2
          : evaluation.zone === 'good'
            ? 0.55
            : evaluation.zone === 'huge'
              ? 0.8
              : 1.0;

      const reactAnim: MixamoAnimState =
        move === 'magicPortal'
          ? 'hitToing'
          : move === 'shadowClones'
            ? 'hitHeavy'
            : reactionTier === 'light'
              ? 'hitLight'
              : reactionTier === 'medium'
                ? 'hitMedium'
                : 'hitHeavy';
      const reactMood: CartoonMood =
        progress - impactAt < 0.15
          ? 'hit'
          : reactionTier === 'heavy'
            ? 'dizzy'
            : 'scared';

      applyMoveVisuals(move, attacker === 1, powScale, impactAt, reactAnim, reactMood);
    }
  } else if (showcaseAction) {
    if (showcaseAction === 'knockout') {
      leftAnim = 'victory';
      leftMood = 'victory';
      rightAnim = 'koFall';
      rightMood = 'ko';
      showGhost = true;
      ghostPos = [1.45, PLATFORM_TOP + 0.8, -0.8];
    } else {
      const move = showcaseAction as MoveType;
      const impactAt = SIGNATURE_MOVES[move].impactProgress;
      const reactAnim: MixamoAnimState =
        move === 'magicPortal' ? 'hitToing' : 'hitHeavy';
      applyMoveVisuals(move, true, 1, impactAt, reactAnim, 'dizzy');
    }
  }

  return (
    <>
      <StadiumCamera
        isInMatch={isInMatch}
        trackTarget={trackTarget}
        zoomAmount={zoomAmount}
        shakeIntensity={shakeIntensity}
      />

      <SpaceBackdrop
        showSolarSystem={showSolarSystem}
        showTornado={showTornado}
        tornadoPos={tornadoPos}
        showDragon={showDragon}
        dragonPos={dragonPos}
        dragonTargetPos={dragonTargetPos}
        dragonSneezeProgress={dragonSneezeProgress}
      />

      <MissileStrikeVFX
        active={showMissileStrike}
        attackerPos={missileAttackerPos}
        targetPos={missileTargetPos}
        progress={progress}
      />

      <ShadowClonesVFX
        active={showClones}
        attackerId={cloneAttackerId}
        attackerPos={cloneAttackerPos}
        defenderPos={cloneTargetPos}
        progress={progress}
      />

      <FighterActor
        id={leftId}
        position={[-1.45, PLATFORM_TOP, 0]}
        rotation={[0, Math.PI / 2, 0]}
        mood={leftMood}
        animState={leftAnim}
        animProgress={leftProg}
        moveType={leftMove}
        powerScale={leftPow}
        facingDir={1}
      />

      <FighterActor
        id={rightId}
        position={[1.45, PLATFORM_TOP, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        mood={rightMood}
        animState={rightAnim}
        animProgress={rightProg}
        moveType={rightMove}
        powerScale={rightPow}
        facingDir={-1}
      />

      <SlapVFX
        showSmoke={false}
        smokeProgress={0}
        showImpact={showImpact}
        impactProgress={impactProgress}
        impactIntensity={impactIntensity}
        impactPosition={impactPos}
      />

      <KoEffects
        showGhost={showGhost}
        ghostPosition={ghostPos}
        showFireworks={showFireworks}
      />

      <AnimeSlapVFX
        showRasengan={showRasengan}
        rasenganPos={rasenganPos}
        showFireDive={showFireDive}
        firePos={firePos}
        showFart={showFart}
        fartProgress={fartProgress}
        fartPos={fartPos}
        showGenjutsu={false}
        genjutsuPos={[0, 0, 0]}
        showEntryPortal={showEntryPortal}
        entryPortalPos={entryPortalPos}
        showExitPortal={showExitPortal}
        exitPortalPos={exitPortalPos}
      />
    </>
  );
}
