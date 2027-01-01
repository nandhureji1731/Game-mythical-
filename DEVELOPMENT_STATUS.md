# 3.0 source handoff

The 3D entry point is aetheria/main.ts. The original workspace retains Aetheria-2.1-source.zip. No installation, execution, compilation, tests, visual checks, or benchmarks were performed for 3.0 at the player's request. No production build is included.

Version 3.0 adds a public landing page, touch controls, an installable web app, three local save slots and JSON transfers. See [PUBLISH.md](PUBLISH.md) for release steps. App store packages and cloud services are outside this release.

Version 2.1 added procedural surface patterns, profiled clothing, wind-driven vegetation, five regional scenery additions, a procedural cloud and star dome, weather particles, depth-tinted water, updated animation and cameras, and five quality levels. The water shader extends the pinned Three.js 0.180.0 shader source. Revisit those insertions when upgrading Three.js.

Implemented in source: five regions, 50 chapter entries, 300 species, region-specific parties, sanctuary, 3D guide, capture and battles, 100 chapter requests, skills, crafting, real-time enemies, chapter mechanisms, story, ending, settings, audio and persistence.

## Scope and remaining work

- A chapter is a free-roaming outdoor area with travel between areas. Geography and villages use common layouts. Quests and puzzle families repeat with variations. The caves are accessible landmark interactions rather than separate dungeon maps.
- Procedural character models have stylized proportions and materials. The roster shares 12 body families and four combat move patterns. The project does not establish film-level photorealism. Motion blur reconstructs camera velocity, light shafts approximate atmospheric scattering and water uses shader waves. Performance and visual output are unverified.
- English interface and fixed key bindings. Earlier Malayalam, keyboard remapping and 2D platform mechanics remain in the backup. The campaign is a new journey. Legacy progress grants bonuses only.
- Next checks are in docs/V2-QA.md. Resolve any installation, type, shader or browser issues before distributing. No passing build or test result should be inferred from the old release notes.
