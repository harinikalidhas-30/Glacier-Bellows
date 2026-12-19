# Glacier Bellows

A 2D space-themed puzzle and survival game set in alpine icefields.

## Phase 1 Scope
- **Core Concept & Design**: Defined in [docs/CONCEPT.md](docs/CONCEPT.md).
- **Two Playable Levels**:
  1. **Level 1 — Frostbite Ridge**: Bellows mastery, ice-block sliding, rune switches, and thermal brazier melting.
  2. **Level 2 — Starfall Crevasse**: Cosmic storm survival, cracked ice bridges, patrolling Cryo-Wisps, and Orbital Extraction Pod activation.
- **Core Bellows Mechanics**:
  - **Exhale (`Left Click` / `Space`)**: Directional air gust to push Glacier Blocks, stoke Thermal Braziers, knock back Cryo-Wisps, and recoil-glide on ice.
  - **Inhale (`Right Click` / `E` / `Shift`)**: Vacuum pull to refill Bellows Pressure, pull Glacier Blocks & Ember Shards, and brake on ice.

## Controls
- **Move**: `W A S D` or `Arrow Keys`
- **Aim Bellows**: `Mouse Cursor`
- **Exhale (Push / Gust)**: `Left Click` or `Space`
- **Inhale (Pull / Refill)**: `Right Click` or `E` / `Shift`
- **Restart Level**: `R`
- **Pause**: `P` or `Esc`

## How to Run
1. **Quickest (Direct Browser)**: Open `index.html` in any modern web browser (Chrome, Edge, Firefox).
2. **Via Python Launcher**:
   ```bash
   python play.py
   ```
   This starts a local HTTP server and opens *Glacier Bellows* automatically in your default browser.

## Project Structure
```text
T258 2D games/
├── index.html          # Main game page & HUD layout
├── play.py             # Local HTTP server + browser launcher
├── README.md           # Project overview & run instructions
├── docs/
│   └── CONCEPT.md      # Phase 1 Core Concept & Design Document
├── css/
│   └── style.css       # Space-alpine UI & responsive styling
├── assets/
│   └── favicon.svg     # Vector game icon
└── src/
    ├── audio.js        # Web Audio API procedural sound effects
    ├── assets.js       # Procedural 2D sprites, tiles & aurora backdrop
    ├── levels.js       # Level 1 (Frostbite Ridge) & Level 2 (Starfall Crevasse)
    ├── engine.js       # Core physics, bellows mechanics, survival & win/lose logic
    └── main.js         # Game bootstrap, input handling & HUD synchronization
```
