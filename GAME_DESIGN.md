# Guardians of Aetheria · Campaign design

| Region | Inspiration | Key scenery | Legendary | Mythical |
| --- | --- | --- | --- | --- |
| Verdanara | Kerala | Timber galleries, palms and reflective channels | Vanaraksha, Neelashakti, Garudon, Vidyudra, Agnivardhan | Hridaya, Chandrika, Amrithara |
| Himavara | Sikkim | Snow slopes, high lakes, pine and tiered roofs | Himarok, Vayuraj, Shwetara, Frostharn, Meghadrake | Kalashira, Auralis, Shunyara |
| Meghavanya | Meghalaya | Root arches, bamboo and limestone | Meghara, Varshalon, Vrikshon, Nimbara, Guhaeron | Indrava, Swapnara, Pranavya |
| Sahyadria | Maharashtra | Basalt watchtowers, coastal paths and ramparts | Shilavardhan, Rudrakar, Vajrakesh, Lohagar, Samudrion | Mahakaalor, Tejashra, Dharanox |
| Aranyapura | Karnataka | Granite ridges, columned courts and an observatory | Simharon, Gajendrax, Mayurion, Rakthara, Naksharon | Aetherion, Ananthara, Srishtara |

Ten chapter areas per region form an ordered journey. The atlas connects unlocked areas. The five named village hubs in each region each serve a pair of chapters. Each chapter has two field inscriptions, one gate trial, a guardian, wild habitats and two optional requests. The third through seventh gates use the legendary roster. The eighth through tenth use the mythical roster.

Species share twelve anatomy families. Regional names, rarity, traits, stats, profiles, elemental attacks, crests and colours vary. Each creature has Rush, Ward, Surge and Eclipse variants. Transformation changes the model, size and stats at levels 6 and 14 with bond thresholds and crystals. These are forms of the same species. Collection membership is independent of each regional party.

The rendering path uses Three.js, generated geometry and noise maps, instanced vegetation, a sky shader, fog, inverse-square lantern light, shadows, depth reconstruction, screen-space light shafts and a custom post pass. The water shader supplies reflected views and Fresnel weighting when enabled. Low uses simplified water. Cinematic targets 1.5 times the capped output dimensions. HDR depends on float render target support. Rapier simulates thrown orbs and tests camera rays. Character locomotion uses terrain samples and analytic obstacles.

The original storyline informs Verdanara. New journeys can claim a starting bonus for completed 1.2 chapters on the same browser origin. The earlier save slot remains separate. Aetheria stores its own versioned record in IndexedDB with local storage fallback. Continue restores the current chapter at its sanctuary. Battle turns and unsolved mechanisms are transient.

For future regions extend the atlas, landmark generators, colour palettes, weather and story. The current progression limits and save validation are specific to five regions and 50 chapters.
