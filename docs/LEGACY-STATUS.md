# Version 1.2.0 · Extended campaign source

All ten chapter routes now span 7,800 units. Each has three districts, new scenery, two numbered tablets, two puzzle gates, additional checkpoints, roaming enemies and timed traps. Q stuns nearby enemies.

No game launch, compilation, build, browser run or automated testing was performed for this revision at the player's request. Previous results below apply only to earlier releases. The original campaign browser script assumes the short routes. Check tablet landings, hazard timing, legacy saves, gate hints and checkpoints during play.

# Version 1.1.0 development status

Added the hornbill, lantern double jump, gliding, 30 optional feathers, ten letters, a bonus ending passage, new lighting, architecture, hazards and environmental animation. The save format still uses the existing notes collection. No gameplay or automated tests were run for 1.1.0 at the player's request. Check aerial pickups, gliding, chapter replay, old saves and frame rate on the target device.

## Version 1.0.0 record

## Phase 10 · Browser release packaged

The project includes all ten playable chapters, original vector and procedural rendering, movement and traversal, checkpoints, clues, inventory, hints, a versioned local save, multi-stage puzzles, audio, graphic and accessibility options, the homecoming, credits and replay. The distribution includes both a hosted build and a standalone HTML edition.

## Results obtained before the user requested a stop to testing

- 23 Vitest checks passed during development.
- Chrome traversed chapters 1 through 10 in order and reached credits with no reported page or network errors on the tested production build. The run used low graphics and 960 × 540 internal rendering. A missing intermediate step and overly frequent flood damage were addressed during development.
- Strict TypeScript and the production build succeeded. The offline file was generated and its title screen inspected. The separate offline interface test initially stopped on the accessible name of the focused New Game button. Its selector was revised. The revised result has not been reviewed.
- The full campaign was exercised before final interface refinements including the disc and lamp diagrams. No further runs are planned by the assistant at the user's request.

## Limits and follow-up

- English narrative and puzzle text. The Malayalam dictionary covers core interface strings. Some interface descriptions and controls remain English.
- Compact chapters share the same exploration structure. Boarding and swimming are automatic. The waterway choice is made at the signal puzzle. Cinematics use illustrated pans, text and music.
- No target-device FPS or VRAM certification. Graphics and local storage can vary with browser, graphics driver and file location. An exhaustive check of every possible input sequence has not been performed.
- The release targets desktop browsers. No Electron executable is included. Closing the tab exits the game.
- Next checks for the player are listed in docs/TESTING.md. Future work could include a native-language review, wider hardware profiling and more branching routes.
