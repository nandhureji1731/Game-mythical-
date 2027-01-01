# The Lost Legacy · Guardians of Aetheria

V4 Complete Edition 4.9 website and app source edition. Five fictional regions inspired by the landscapes of India. The campaign follows Arjun and his Aetherlings as they recover a travelling archive. The 3D game lives in aetheria/. The 1.2 project has a separate backup.

## Website and installable app

Follow [UPDATE-V4.md](UPDATE-V4.md) to update the existing Cloudflare Worker. Build-Website.cmd prepares the client in release/. Wrangler deploys both the website and optional league service. The local Vite launcher serves the guest game only. The [player guide](public/player-guide.html) covers all 750 species, the league, airborne courses and sea travel. Export your existing slots before changing versions.

## Start in Windows or VS Code

Extract the ZIP if using a downloaded copy. Open the project folder containing package.json in VS Code. Use Terminal → New Terminal and enter this command.

```powershell
.\Start-Game.cmd
```

The launcher looks for Node on PATH, in Program Files and in the Codex runtime. On first launch it attempts dependency installation and needs internet access. Keep the terminal open. Use Ctrl+C to stop Vite. On machines where the Codex runtime is inaccessible, install Node.js 24 LTS from https://nodejs.org/ and restart VS Code. The manual commands are below.

```powershell
npm.cmd install
npm.cmd run dev
```

Use the exact local address printed in the terminal. Reuse the same host and port for browser saves. The launcher uses 127.0.0.1. The old dist directory, if present, still contains the 2D edition until you build. The source archive contains no installed dependencies or built game.

## Graphics in V4 Complete

Use Settings on the title screen. Initial detail depends on device memory, thread count and touch input. Resolution can adapt to frame rate. Battery Saver uses Performance and targets 30 fps. Changing presets during play returns Arjun to the sanctuary. Older Cinematic preferences retain the 1.5× preset. Slot 1 uses the existing 2.0 save format and storage key.

| Preset | Internal scale per axis | Main features |
| --- | --- | --- |
| Performance | 0.75× | Sparse ground cover, static water |
| Balanced | 1× | Planar reflections, rain ripples and falling leaves |
| High | 1.12× | Screen-space occlusion, shafts, depth of field and camera blur |
| Ultra | 1.25× | Low mist, refracted water, denser foliage and finer terrain |
| Cinematic | 1.5× | Dense vegetation and 4096 shadow map |
| Photoreal | 2× | Experimental supersampling and maximum vegetation |

Output is capped at 1920 × 1080. Cinematic can render internally at 2880 × 1620. GPU cost varies with the device and scene. Reduced Motion disables lightning flashes, camera blur, encounter zooms and falling leaves. The renderer generates its textures and models locally.

## The Sundial Passage

Press T or choose Menu → Sundial. The new creatures appear at markers 20–24. The two sites in Ancient valley, the Mirror realm and the Star sea are separate from Present. Complete four inscriptions to open the fifth. Restore the time bridge at Amber grove, enter the village archive and cross Cloud pass on foot after clearing a chapter. See the [player guide](public/player-guide.html) for survival, co-op and championship requirements.

## Your first expedition

Choose Play now → New journey and select your companion. Walk to the amber west and river waystones and press E. Their inscriptions appear in J. Visit the north gate, solve the chapter mechanism and return to the gate for a guardian battle. After victory, use the northern pass or M → World atlas to advance.

- Approach ordinary roaming creatures and press C. Fight, weaken, switch or throw an orb. Red-marked prowlers are real-time enemies. Aim the camera towards them and press Z. Q uses the leading companion’s field power.
- Ward builds energy and restores health. Surge can apply a condition. Spend three energy on Eclipse. Legendary and mythical guardians accept orbs at one quarter health. Their first defeat provides a last chance to capture. Revisit the gate for another attempt.
- Each region has six active slots. All captures are stored in the same collection with no artificial count limit. Actual storage depends on the browser. Use P → Sanctuary and select a reserve to exchange it with an active companion. A pet equipped in two regions shares health and experience.
- Use E at the sanctuary to heal, restock Bronze orbs or change day and night. Visit the market for two requests per chapter, supplies and the forge. Accept requests and return to claim rewards.
- M opens the map. Visited sites have fast travel. B opens the field guide, including 3D inspection and the habitat of each species.

## Controls

| Action | Default |
| --- | --- |
| Move and look | WASD or arrows, drag mouse, wheel to zoom |
| Sprint, dodge, jump | Shift, X, Space |
| Interact / confirm | E or Enter in menus |
| Weapon / companion / lantern | Z / Q / F |
| Challenge or capture | C |
| Leader / party / field guide | 1–6 / P / B |
| Satchel / potion / skills | I / R / K |
| Map / journal / hint | M / J / H |
| Sundial and Grand Championship | T |
| Expeditions / sail / dive | G / N / U |
| Pause or back | Esc |

## Build and QA

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

Build uses TypeScript and Vite, followed by the offline packager. It replaces the generated dist folder. Back up any previous files there before rebuilding. Keep dist/index.html with its assets when serving. The intended standalone file is dist/Aetheria.html. Local file storage policies vary, so prefer the local server for continuing a long game. No game, install, build or tests were run by the author for this version.

See [development status](DEVELOPMENT_STATUS.md), [design](GAME_DESIGN.md) and [manual QA](docs/V2-QA.md).
