# V4 Complete Edition · 4.9 source handoff

This source update has not been run, compiled, tested, profiled, visually inspected in a browser or deployed. The previous release/ and dist/ outputs are stale. The client uses the existing three local save slots and migrates missing V4 fields. Back up all slots before trying the new client. See [V4 changes](UPDATE-V4.md) and the [player guide](public/player-guide.html).

## Previous releases

# V3 Complete Edition · 3.9 source handoff

This is an unbuilt, untested source update. The game, shaders, saves and network paths require validation on the target devices. See [UPDATE-V3.md](UPDATE-V3.md) for scope and limits. The earlier release notes below describe the previous edition.

# 3.1 source handoff

The 3D entry point is aetheria/main.ts. The original workspace retains Aetheria-3.0-source.zip. No installation, execution, compilation, tests, visual checks, or benchmarks were performed for 3.1 at the player's request. No production build is included.

See [UPDATE-3.1.md](UPDATE-3.1.md) for the Living World features and existing Worker deployment workflow.

Version 3.0 added a public landing page, touch controls, an installable web app, three local save slots and JSON transfers. See [PUBLISH.md](PUBLISH.md) for release steps. App store packages and cloud services are outside this release.

Version 2.1 added procedural surface patterns, profiled clothing, wind-driven vegetation, five regional scenery additions, a procedural cloud and star dome, weather particles, depth-tinted water, updated animation and cameras, and five quality levels. The water shader extends the pinned Three.js 0.180.0 shader source. Revisit those insertions when upgrading Three.js.

Implemented in source: five regions, 50 chapter entries, 350 species, region-specific parties, sanctuary, 3D guide, capture and battles, 100 chapter requests, skills, crafting, real-time enemies, chapter mechanisms, story, ending, settings, audio and persistence.

## Scope and remaining work

- A chapter is a free-roaming outdoor area with travel between areas. Geography and villages use common layouts. Quests and puzzle families repeat with variations. The western cave opens a playable temple interior. The vault layout repeats with variations in timing and seal order. Flight follows terrain at a fixed height. The sanctuary displays companions in groups for performance.
- Procedural character models have stylized proportions and materials. The roster shares 12 body families and four combat move patterns. The project does not establish film-level photorealism. Motion blur reconstructs camera velocity, light shafts approximate atmospheric scattering and water uses shader waves. Performance and visual output are unverified.
- English interface and fixed key bindings. Earlier Malayalam, keyboard remapping and 2D platform mechanics remain in the backup. The campaign is a new journey. Legacy progress grants bonuses only.
- Next checks are in docs/V2-QA.md. Resolve any installation, type, shader or browser issues before distributing. No passing build or test result should be inferred from the old release notes.
