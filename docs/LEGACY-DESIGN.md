# The Lost Legacy · Secrets of Malabar

Grandfather asks Arjun to retrace the journey of a travelling library. The ten trials teach the player to read evidence, carry the memory of earlier puzzles and decide what knowledge is worth preserving.

## Campaign

| Chapter | Main activity | Reward |
|---|---|---|
| The Forgotten Tharavadu | Sort the four house marks by time of day | House seal and manuscript |
| The Whispering Forest | Read illuminated inscriptions and match their shadows to the manuscript | Forest seal and map |
| Secrets of the Backwaters | Cross by ferry and swimming, then signal and choose a channel | Water seal |
| Temple of the Four Elements | Reach moving platforms and order the pumps | Elemental seal |
| The Caves of Echoes | Climb, illuminate and play a phrase with visual pitch cues | Echo seal |
| The Monsoon Curse | Survive rising water and operate the drains | Storm seal |
| The Fallen Fortress | Climb towers and rotate three concentric discs | Fortress seal |
| Realm of the Guardians | Answer three questions using earlier records | Guardian seal |
| The Buried Kingdom | Fit eight owned seals into the two halves of a key | Treasure key |
| The Lost Legacy | Activate three lines with the history of the journey | Hridayamani and homecoming |

## Extended routes in 1.2

Each route crosses two barriers between three districts. A rubbing on a raised platform unlocks a mechanism. Each mechanism supports undo, reset and layered hints. The final trial continues to use the chapter’s original inscriptions and rewards.

| Chapter | First gate | Second gate | Enemy | Trap |
|---|---|---|---|---|
| House | Spice ledger | Gallery lamps | Rafter bat | Spice press |
| Forest | Tangled roots | Orchid path | Briar cat | Thorn bloom |
| Backwaters | Shoals | Ballast jars | Reed serpent | Tidal spout |
| Elements | Temper the kiln | Wind vanes | Cinder beetle | Fire vent |
| Caves | Hanging chimes | Split harmonics | Echo moth | Falling quartz |
| Monsoon | Drain the mill | Flood diversion | Rain spectre | Thunder strike |
| Fortress | Semaphore towers | Missing watch | Brass sentry | Chain blade |
| Guardians | Dream crossing | Mask procession | Veil owl | Spirit ray |
| Kingdom | Mercury engine | Buried orrery | Clockwork scorpion | Piston |
| Legacy | Archivist’s oath | Last constellation | Shard dragon | Sun column |

## Decisions

- The chapters are extended side-scrolling routes. The stable camp, trial and door positions make backtracking predictable. Each chapter has a keepsake off the main walking line. The map deliberately omits its position.
- Damage allows a recovery period. Death and retry preserve items, inscriptions and completed stages. Only the current unsent combination is transient. Replay retains discoveries and resets the chosen mechanism.
- The first hint indicates an area or resource, the second narrows the search and the third explains the method or exact input. No audio-only answers are required.
- Levels and solutions live in src/levels.ts. State validation and progression live in src/state.ts. The movement step in src/world.ts is independent of the renderer. src/main.ts coordinates Phaser and the campaign. The DOM menus use native buttons, inputs and system fonts.
- The landscape uses seeded cached canvas layers, SVG path geometry, articulated poses, bounded effects and a filtered WebGL pass on High. Artwork is rebuilt when changing chapters. Low reduces ripple detail and particles and omits film grain and the custom shader. The stats switch shows Phaser FPS and JavaScript heap where exposed by the browser.
- The mythology and keeper are fictional. The final treasure is a shared archive and the story returns to the ancestral house.
