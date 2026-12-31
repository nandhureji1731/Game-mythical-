# The Lost Legacy · Secrets of Malabar

Version 1.2.0 · A single-player keyboard adventure through ten fictional locations inspired by Kerala.

## Extended campaign · source edition

Open this folder in VS Code and use **pnpm run dev** in the terminal. The updated game is in src. Any existing dist folder or 1.1 ZIP is an older version. Run **pnpm run build** yourself before following the standalone instructions below.

Read the gold inscriptions, climb onto numbered tablet ledges and use E to take rubbings. Work the two barred gates using their rubbings. A solved gate restores health and saves a new respawn point. You can return west freely. Unfinished puzzles reset if you leave their panel. The final mechanism uses the gold inscriptions.

Press **Q** to light the lantern and stun nearby enemies. A red exclamation signals an incoming attack. The flash clears nearby enemy shots and recharges in 3.6 seconds. Wait outside a press, crouch below a beam, and jump or wait out ground eruptions. Check M for the route and J for local threats and rubbings.

The original browser save slot is preserved. A save with at least one completed stage of a final trial retains access beyond both gates. Select the chapter again to reset its mechanisms while keeping prior discoveries.

## The hornbill’s letters

Press F to light the lantern. Jump with Space, release it, then press it again near the top of the jump. Follow the hornbill to three turquoise feathers in each chapter. For the highest feathers, take off from a platform. Missing feathers are marked with stars on the map.

Your first complete set unlocks gliding for the rest of the journey. Hold the second jump to spread your wings and release to land. Each full set restores health and adds a letter to the journal. Read all ten for an extra detail in the ending. These discoveries are optional and saved with your existing journey.

## Play on Windows after building

1. Extract the ZIP before playing. If using the original workspace, open C:\Users\nandh\Documents\game.
2. Open the dist folder and double-click Malabar.html. Choose Chrome or Edge. This single file contains the game, illustrations, music generator and notices. No server or install is needed for this edition.
3. Choose New Game, then Begin. Walk right to the golden diamond and press E. Jump onto raised platforms before examining inscriptions. When all entries have been found, use the circular mechanism, then travel farther right to the glowing door.
4. For later sessions, open the same file in the same browser profile and choose Continue. The save belongs to the browser. Moving the file, using private browsing or changing between the standalone and served builds may separate saves. If local file storage is blocked, use the served edition.

## Controls

| Action | Key |
| --- | --- |
| Walk | A and D or arrows |
| Run | Hold Shift |
| Jump or climb | W or Space, hold to ascend a ladder |
| Duck, drop or descend | S |
| Examine, collect, rest, enter | E |
| Lantern | F |
| Stun nearby enemies | Q |
| Inventory, journal, map | I, J, M |
| Graduated hints | H, then More |
| Pause and manual save | Esc |
| Navigate menus | Arrows and Enter, or mouse |

Move through the water to board the ferry or swim automatically. In the forest and ruins, turn on the lantern to read hidden inscriptions. Check the journal for earlier chapters. The central flame restores health and activates a checkpoint. Saving retains discoveries and completed puzzle stages. Continue returns to the checkpoint or chapter entrance.

## Develop from source

Use Node.js 24 and pnpm 11. From PowerShell in the extracted project folder run each line separately.

```powershell
pnpm install --frozen-lockfile
pnpm run dev
```

Open the local address Vite prints, usually http://localhost:5173. Press Ctrl+C to stop the server. The initial dependency installation needs network access. Development, testing and rebuilding work locally once the dependencies are available.

```powershell
pnpm run build
pnpm run preview
```

The build checks strict TypeScript, bundles the site with Vite, then creates dist/Malabar.html. Preview serves dist/index.html. Open the printed preview URL. To host the game, keep index.html and assets together.

For tests see [QA guide](docs/TESTING.md). See [design](GAME_DESIGN.md), [status](DEVELOPMENT_STATUS.md) and [asset notes](docs/ASSETS.md).
