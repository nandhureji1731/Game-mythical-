# Testing guide

For 1.2, build the updated source before using the offline file. The old campaign.mjs script targets the short routes and does not navigate the new gates. Its smoke command below is a historical reference. The original ledge tests also assume the earlier layout.

For each chapter, collect both tablet rubbings and try each gate with and without its rubbing. Check Undo, Reset and the three hints. After opening each gate, return to the checkpoint and check the saved position. Confirm previous puzzles stay open after death, then try chapter replay. Try Q against both moving enemies and incoming shots. Check press, beam, jet and spike warnings against the visible damage window. Finish the original trial at the east end.

Use PowerShell in the project folder after installing dependencies. Run only the checks you want.

| Command | Coverage |
| --- | --- |
| pnpm test | Vitest checks for the ten chapter routes, choices, save validation, item and clue deduplication, checkpoint spawn and progression dependencies |
| pnpm run build | Strict TypeScript, production Vite bundle and single-file packaging |
| pnpm run smoke | Chrome campaign from New Game to Replay using the existing production build |
| pnpm run offline-test | Chrome offline interface, settings, alternate language, remapping and save continuation |

The browser scripts need an installed Google Chrome, use Playwright Core with isolated profiles and write PNG screenshots into the project folder. The campaign uses port 4195. Run after building. Its keyboard timings depend on local rendering speed. It reads the player coordinates from the HUD and picks known answers from level data. It does not assess clue difficulty.

## Manual checks

- Start a journey, collect a note, use the journal, reach the flame, save, close and continue. Confirm the note remains.
- Take repeated damage and respawn. Revisit a missed inscription west of the checkpoint.
- Clear an incorrect combination and check all three hints. Use the echo cues with sound muted.
- In the storm, cross high water and verify that the flood recedes after solving the valve sequence.
- Complete the final trial, review the statistics, enter credits and replay a chapter.
- Compare graphics modes and resolutions using the stats switch. Check fullscreen, reduced motion, independent audio sliders, keyboard-only input and Malayalam font availability.
- Reset progress only in a disposable browser profile. Confirm that cancelling preserves the save.
