# React + TypeScript + Vite
# SLAP ARENA

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.
A stylized 3D multiplayer-ready arcade slap championship game built with **React**, **TypeScript**, **Three.js / React Three Fiber**, **Rapier Physics**, **Zustand**, and **Web Audio**.

Currently, two official plugins are available:
## Tech Stack

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

- **Frontend**: React 19, TypeScript, Vite
- **3D & Physics**: Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/rapier`
- **State Management**: Zustand (`useGameStore`, `useMatchStore`, `useCrowdStore`, `useShowcaseStore`)
- **Multiplayer Client (Prepared)**: `socket.io-client`
- **Audio**: Preloaded WAV sound effects + procedural Web Audio API synthesizer & Web Speech API announcer.

## React Compiler
## Features Built So Far

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).
### 1. 3D Championship Arena (`src/components/stadium/`)
- **Fighting Platform** (`FightingPlatform.tsx`): Raised chamfered square platform (`1m` high) with a matte white floor, soft blue hexagon grid, large `"SLAP ARENA"` floor logo, and shatter/rebuild support for **Space Meteor**.
- **4-Sided Seating & Stands** (`layout.ts`, `Stands.tsx`): Instanced stadium chairs and raked stands on all four sides with central aisles.
- **Realistic Seated Audience** (`Audience.tsx`): Instanced adult spectators seated on the chairs with 12 clothing/appearance variations, randomized phases, and dynamic crowd reactions (`idle`, `clap`, `cheer`, `point`, `gasp`, `stand & celebrate`, plus `frozen` for Time Snap).
- **Screens & Lighting** (`StadiumScreens.tsx`, `StadiumEnvironment.tsx`, `StadiumLighting.tsx`, `StadiumCamera.tsx`): Three hanging overhead screens showing `"SLAP ARENA"` in the menu and live HP + round timer during matches; 360° OrbitControls with idle auto-rotate before a match, and a fixed wide gameplay camera with cinematic move tracking during a match.

## Expanding the Oxlint configuration
### 2. Stylized 3D Cartoon Fighters (`src/characters/`)
- **Granny Noodle** (`GrannyNoodle.tsx`): Pink polka-dot dress, lavender hair bun, golden round glasses, buck-tooth smile, and a dynamic `TubeGeometry` elastic noodle arm.
- **Tiny Tank** (`TinyTank.tsx`): Massive red muscular torso with chest/ab lines, yellow championship belt, giant fists, teal sneakers, and a tiny blonde head.
- **Facial Expressions** (`CartoonFace.tsx`): `cocky`, `scared`, `hit`, `dizzy` (with circling stars), `ko` (`X` eyes + tongue out), and `victory`, plus cheek ripple on impact.

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:
### 3. Signature Moves & Comedy VFX (`src/animations/SignatureMoves.ts`, `src/components/vfx/`)
Eight skippable signature moves (`5.2s–6.2s`) with slow-motion contact, hit-stop, camera zoom/shake, and random comedy fart reactions:
1. **Space Meteor**: Launches through the roof into a Solar System (Sun, orbiting Earth, Saturn with rings), dives back as a fireball with a Rasengan, and shatters the platform on impact before it rebuilds.
2. **Time Snap**: Snaps fingers, drains colour (`grayscale`), freezes the crowd/screens, walks over to slap the frozen target, and snaps again to resume time.
3. **Magic Portal**: Glowing orange sling-ring portals to slap from behind with a spring **TOING!** reaction.
4. **Shadow Clones**: Line of clones slapping in sequence with a tiny final clone landing the hit.
5. **Tornado Drill**: Spins into the floor and pops up behind the target.
6. **Human Slingshot**: Stretches back on elastic ropes and launches across the arena.
7. **Smooth Dancer**: Spin, moonwalk, and toe stand before gliding in for the slap.
8. **Dragon Sneeze**: Huge green cartoon dragon head sneezes before the final slap.

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
### 4. Power Bar, Match Flow & KO (`src/gameplay/`)
- **Horizontal Power Bar** (`SlapPowerMeter.tsx`, `powerMeterConfig.ts`): Wide bottom-center bar (`Weak`, `Good`, `Huge`, and thin 6% `MAX` strip) locked via **SPACE** or **SLAP!**.
- **Turn-Based 1v1 vs Bot** (`MatchHUD.tsx`, `useMatchStore.ts`): Player vs AI Bot (`Easy`, `Medium`, `Hard`, `Expert`), scaled hit reactions (`light`, `medium`, `heavy`), **Skip Move**, **KNOCKOUT!** sequence with a floating ghost, confetti, fireworks, and **`<winner> WINS!`** coin reward count-up.

### 5. Audio System (`src/audio/`, `public/sounds/`)
- **WAV Sound Effects**: `boing.wav`, `boom.wav`, `falling-whistle.wav`, `rocket-up.wav`, `slap.wav`, `whoosh.wav`, and `winner-fanfare.wav`.
- **Procedural Audio & Announcer** (`SoundEngine.ts`, `Announcer.ts`): Menu/match background music loops, stadium crowd ambience, cartoon fart & Rasengan charge SFX, character reaction voices, and cooldown-gated announcer commentary, all wired to Master/Music/SFX/Crowd volume sliders and mute toggles.

### 6. Main Menu & UI (`src/ui/`)
- **TopBar & SideNavigation**: Profile, level/XP bar, Coin/Gem balances, Mute toggle, and navigation across `Home`, `Characters`, `Shop`, `Leaderboard`, `Rewards`, and `Missions`.
- **Home FX Preview Bar**: Instant one-click previews for all 8 signature moves + `KO + Ghost`.
- **Modals**: `BotSelection`, `QuickMatchScreen` (Socket.IO UI), `FriendRoomScreen` (`INVITE CODE` UI), and `localStorage`-persisted `SettingsPanel`.

## Getting Started

```bash
npm install
npm run dev
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
Open **http://localhost:5173/** in your browser.

### Scripts

- `npm run dev` — Start the Vite development server
- `npm run build` — Run TypeScript check (`tsc -b`) and Vite production build
- `npm run lint` — Run `oxlint`

## Remaining / Planned Work

- Authoritative Node.js + Socket.IO multiplayer backend for **Quick Match** and **Play with Friend** (`INVITE CODE` rooms).
- Additional roster fighters (Professor Pip, Melon Max, Lefty Lou, Ninja Nani).

