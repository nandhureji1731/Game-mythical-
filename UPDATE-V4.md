# The Sundial Passage · V4 Complete Edition 4.9

This is the source edition. The previous 3.9 source archive remains available in the original project. No build, launch, test or deployment was performed for V4. Existing release and dist folders reflect earlier work.

## Play and publish

1. Export every occupied save slot in the existing game. Keep the JSON files and your working V3 release outside the build folder.
2. In VS Code open the folder containing package.json. In PowerShell use `.\Start-Game.cmd` to try the guest game. See the [player guide](public/player-guide.html). To try the mobile layout on desktop, use Settings → Touch controls → Always show. For a phone on the same trusted Wi-Fi, after installing dependencies you can start the guest version with `npm.cmd run dev -- --host 0.0.0.0` and open the Network address printed by Vite on the phone. Stop the server with Ctrl+C afterwards. Local Wi-Fi play is for development only. The installed offline version needs the published HTTPS site. In the field open Menu → Sundial or press T.
3. To prepare the installable website, use `.\Build-Website.cmd`. Only continue if the build succeeds. Do not upload a source ZIP or an old release folder.
4. Follow [the existing Worker deployment procedure](UPDATE-V3.md) for aged-star-6d8a. Use the new worker.js together with the fresh release folder. The V4 client reports the current era and the V4 backend supports trades through species 750. Static hosting alone provides the guest game. Retain the same Worker, LEAGUE binding, migration history, account and domain.
5. When checking for the new version look for V4 COMPLETE · 4.9, 750 gallery entries and fifteen guide pages per region. Close every old tab and installed window after the update downloads. Keep browser storage intact.

## Scope

| Edition | Source changes |
| --- | --- |
| 4.0 | Multitouch stick, swipe, pinch, context actions, quick leader selection, left-handed mode, size, inset, height and opacity settings. |
| 4.1 | Layered foliage, timber gallery, tiled roofs, shaded roads, warm lighting, new wet-ground reflections at Ultra and higher, revised emerald and gold HUD. |
| 4.2 | Simulated sash folds, feather and fur meshes, current drift, extra creature detail, wind and collision responses. |
| 4.3 | Extended northern routes, walk-through chapter transitions at the arch, regional archives and a second river crossing. |
| 4.4 | 250 additional species, 150 per region, three special colour variants, permanent Vanguard and Protector paths. Original 500 indices remain stable. |
| 4.5 | Enemies that pursue or flank, trainer healing, counter warnings, move switching and interrupts. |
| 4.6 | Weather exposure, rations and shelter, protective leader elements, storm impacts and rockfall. |
| 4.7 | Ancient valley, fossil encounters, historical evidence and an amber puzzle that restores a bridge in the present. |
| 4.8 | Mirror realm and Star sea, distinct landscapes, reflection puzzles and a guardian unlocked by four earlier inscriptions in each chapter. |
| 4.9 | Three championship rounds, Twin beacons for travelling friends and an overseas voyage with a playable Hanamori landing. |

## Limits

- This builds on the existing 50 chapters and five Indian-inspired regions. There are 250 new site challenges using five puzzle families. The harbour opens the next story. It is a short area with one arrival quest.
- The 750 species share procedural body families, with variations in colour, proportions, traits, crests and moves. The supplied image informed composition and materials. The game does not import the image. Visual fidelity and frame rate depend on hardware and remain unverified.
- Weather follows the in-game clock or device time in IST. Conditions are simulated. Player movement uses terrain and obstacle calculations, capture throws use Rapier, and cloth uses a constrained chain.
- Co-op uses periodic in-game position updates and local rewards. Players keep independent battles and campaign progress. Local and cloud slots are manually synchronized. The existing online service is intended for small groups, trusts imported saves and has no anti-cheat guarantee. Hosting quotas still apply.

## Suggested checks for the owner

Use an exported spare save first. On a phone check landscape and portrait with the browser bar visible. Try simultaneous walking, camera turning and Jump. Try a two-finger pinch away from the stick, Lead, Map, Party, Atlas, Menu, Inspect, Find, Battle, Capture, Sail, Dive, Surface and Shift in the flight course. Change touch preferences, rotate, switch apps and resume. Check the numbered map, a Star altar, a legacy save and two separate accounts at the Twin beacons before publishing.
