# Crucible Bimetallic Logic

**Genre:** Logic | **Difficulty:** Hard | **Core Mechanic:** Molten-Slag Bimetallic (Bend-Driven Logic)

In foundry smelting halls, bend thermal strips across molten-slag mechanisms to trip circuit latches at exact heat thresholds while quench water rises every 10 seconds to submerge lower control levers—avoiding cooling slag crusts.

## Stages
1. **Stage 1 — Smelting Hall Alpha (Calibration Bay):** Guided starter stage introducing molten-slag gates, drain valves, bimetallic strip bending, and exact thermal latch brackets (`LATCH A` & `LATCH B`).
2. **Stage 2 — Smelting Hall Omega (Crucible Core):** Split-lane challenge (`LANE ALPHA`, `LANE CENTER`, `LANE OMEGA`) with dual lower slag gates, tighter heat windows (`CORE A`, `CORE B`, `CORE C`), cycling slag crusts, and 10-second quench surges.

## Controls
- **Move:** `A` / `D` or `Left` / `Right` Arrow
- **Jump:** `W` / `Up` Arrow / `Space`
- **Bend Strip / Pull Lever / Snap Latch:** `E` or `Left Mouse Click`
- **Instant Restart:** `R` (or click **Restart Stage [R]**)

## Running Locally
```bash
python -m http.server 8080
```
Then open `http://localhost:8080` in your browser.

## Verification
```bash
python scripts/verify_game.py
```

## Project Structure
- `index.html`, `style.css` — Game shell, 960x540 Canvas, responsive layout, controls legend
- `js/main.js` — 60 FPS loop, state machine (`title`, `playing`, `stage_clear`, `win`, `lose`), particle effects
- `js/mechanisms.js` — `MoltenStream` & `BimetallicMechanism` thermal simulation and threshold latches
- `js/hazards.js` — `WaterSystem` (10s surges), `ControlLever` (slag gates & drain pump), `SlagCrust`
- `js/levels.js` — Stage 1 & Stage 2 platform layouts, entities, and stage factory
- `js/player.js` — Platformer physics, suit integrity, underwater oxygen, aiming tongs
- `js/input.js`, `js/sfx.js`, `js/ui.js` — Input manager, Web Audio synth SFX, HUD & overlays
