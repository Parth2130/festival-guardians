# Festival Guardians — Save the Spirit of Festivals

> **Tagline:** *Every Festival Has a Story. Every Tradition Needs a Guardian.*

A complete, browser-playable 2D fantasy adventure-puzzle game built with **Phaser 3**, **JavaScript ES6+**, and **Vite**, celebrating five beloved festivals from around the world: **Diwali**, **Holi**, **Christmas**, **Halloween**, and **Chinese New Year**.

---

## 1. Game Overview

A mysterious dark force known as **The Void** has stolen the warmth, colour, light, and magical energy from five festival realms. As the **Last Festival Guardian**, you journey across all five worlds, solve festival-specific puzzles, restore living villages dynamically, collect cultural Knowledge Cards, defeat each Guardian boss, recover five magical artifacts, and unite their powers to vanquish **The Void**.

## 2. Problem & Inspiration

Festival traditions carry rich stories, artistry, and cultural wisdom, yet younger players rarely experience them interactively across cultures in a single cohesive adventure. Festival Guardians blends platforming exploration, unique puzzle mechanics, respectful educational Knowledge Cards, and visible world restoration into an approachable competition-level web game.

## 3. Storyline

1. **A World of Celebration** — Five radiant festivals kept the world warm for centuries.
2. **The Void Awakens** — Darkness swept across the realms, stealing the five artifacts.
3. **The Last Guardian** — Chosen to restore Diwali, Holi, Christmas, Halloween, and Chinese New Year.
4. **The Final Dimension** — Unite all five artifact powers to defeat The Void and celebrate again!

## 4. Five Festival Worlds & Unique Mechanics

| # | Festival | Unique Mechanic | Boss | Artifact | Ability Unlocked |
|---|----------|----------------|------|----------|------------------|
| 1 | **Diwali** — The Lost Light | Light Reflection Mirror Puzzles | Shadow Guardian | Eternal Flame | Light Vision |
| 2 | **Holi** — The Stolen Colours | Real Primary → Secondary Colour Mixing (`Orange`, `Green`, `Purple`) | Colour Thief | Rainbow Heart | Colour Magic |
| 3 | **Christmas** — The Missing Star | Gift Delivery Route Grid Puzzle (move limit & ice paths) | Frost Guardian | Star of Hope | Frost Control |
| 4 | **Halloween** — The Haunted Mystery | Pumpkin Lantern Shadow Manipulation & Spirit Riddle | Nightmare Guardian | Moonlight Crystal | Shadow Walk |
| 5 | **Chinese New Year** — The Sleeping Dragon | Traditional Symbol Collection & Lantern Sequence Puzzle | Dragon Guardian | Dragon Pearl | Dragon Spirit |
| ★ | **The Void** — Final Dimension | Combined 5-Power Boss Battle | The Void | Harmony Restored | All 5 Powers |

## 5. Unique Features

- **Dynamic Festival Restoration:** Each world visibly transforms as you progress — skies brighten, darkness lifts, house windows glow, decorations ignite, and NPCs celebrate with animated hops.
- **Festival Knowledge Cards (15):** Collectible cultural scrolls across all five realms with respectful origins, significance, and facts.
- **Festival Harmony Score:** Tracks completion, puzzles solved, collectibles, speed, and damage taken.
- **Persistent Progress:** Automatic LocalStorage save/load for unlocked worlds, artifacts, abilities, cards, achievements, and audio settings.
- **Judge/Demo Preview Toggle:** Optional "Unlock All Worlds" toggle inside Settings so judges can jump into any world directly after testing World 1.
- **Procedural Indie Art & Web Audio:** Zero missing files or broken external URLs — all sprites, particles, festival BGM loops, and SFX are generated cleanly in-engine.

## 6. Controls

### Desktop
- **Move:** `A / D` or `Left / Right Arrow`
- **Run Faster:** `Shift`
- **Jump:** `Space`, `W`, or `Up Arrow` (includes coyote time & jump buffering)
- **Interact:** `E` (NPCs, mirrors, cauldron, dispatch, lanterns, riddles, shrines)
- **Special Abilities:** `Q` (primary) or `1` – `5`
- **Pause:** `ESC`

### Mobile / Touch
- Automatic responsive **Virtual Joystick** + **Jump / ACT / POWER / Pause** buttons on touch devices (can also be toggled in Settings).

## 7. Technology Stack

- **Engine:** Phaser 3 (`^3.88.2`)
- **Language:** JavaScript (ES6+ Modules)
- **Build Tool:** Vite (`^6.2.0`)
- **Frontend:** HTML5, CSS3
- **Audio:** Procedural Web Audio API synthesizer
- **Persistence:** Browser `localStorage`
- **Deployment Ready:** Vercel / Netlify static build (`dist/`)

## 8. Project Structure

```
festival-guardians/
├── public/assets/favicon.svg
├── docs/
│   ├── GAME_DESIGN.md
│   ├── GAMEPLAY.md
│   └── ASSET_CREDITS.md
├── src/
│   ├── data/          # Festivals, artifacts, knowledge cards, achievements, story, guardians
│   ├── entities/      # Player, Enemy, Boss
│   ├── puzzles/       # LightPuzzle, ColorPuzzle, RoutePuzzle, ShadowPuzzle, SymbolPuzzle
│   ├── scenes/        # 15 modular Phaser scenes (Boot -> Victory)
│   ├── systems/       # SaveSystem, AudioSystem, TextureGenerator, AbilitySystem, TouchControls
│   ├── ui/            # GameHUD, OverlayUI
│   ├── utils/         # constants, helpers
│   ├── main.js
│   └── style.css
├── index.html
├── package.json
├── vite.config.js
├── LICENSE
└── README.md
```

## 9. Installation & Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## 10. License

Released under the [MIT License](./LICENSE).

## 11. Deployment

This Vite build outputs static files to `dist/` with relative base paths (`base: './'`), ready to deploy directly to **Vercel**, **Netlify**, or **GitHub Pages**.
