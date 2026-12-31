// Route pairs are horizontal position and elevation above the bank.
export const levels = [
  {
    name: "The Forgotten Tharavadu",
    colors: ["#397477", "#ffbb68", "#ffedab", "#214a43"],
    intro:
      "Arjun returns to his ancestral courtyard. A note hangs from the old chest. “Grandson, follow our four marks beyond the Ghats.”",
    route: [350, 0, 820, 94, 3840, 96, 6270, 211],
    clues: [
      "Courtyard · The sun wakes first.",
      "Gallery · After the sun the lotus opens.",
      "Storeroom · A fish rises beneath the lotus.",
      "Attic · The moon follows the fish home.",
    ],
    puzzle: "Family chest",
    ask: ["Set the four marks from dawn to night."],
    options: "Moon Fish Sun Lotus",
    code: ["2310"],
    hint: "Each inscription names the next part of a day.",
    reward: "House seal",
    extra: "Palm-leaf manuscript",
    story:
      "The manuscript shows a travelling library. Its scribes marked the forest road with a leaf, a hornbill and a star.",
  },
  {
    name: "The Whispering Forest",
    colors: ["#092b3d", "#52b59e", "#ddffbc", "#11413d"],
    intro:
      "Pale veins run through the bark. Arjun holds his lantern close. The veins become letters.",
    route: [460, 90, 3910, 174, 6370, 207],
    clues: [
      "Root · Leaf casts a forked shadow.",
      "Crown · Hornbill casts a hook.",
      "Hollow · Star casts a wheel.",
    ],
    puzzle: "Shadow grove",
    ask: ["Match shadows in manuscript order."],
    options: "Hook Wheel Fork",
    code: ["201"],
    hint: "Read the House seal entry for the order of the trees.",
    reward: "Forest seal",
    extra: "Waterway map",
    story:
      "On the reverse of the map a boatwoman drew three stops in sailing order. Reed beds, net pier, then open sea.",
  },
  {
    name: "Secrets of the Backwaters",
    colors: ["#356591", "#ef977d", "#ffde98", "#193644"],
    intro:
      "The old ferry still floats. “They sailed by lamps when the banks disappeared,” Grandfather wrote.",
    route: [370, 0, 3860, 0, 6360, 100],
    clues: [
      "Net pier · Twin lights.",
      "Open sea · Three lights.",
      "Reed beds · A single light. Take the channel bearing the last signal.",
    ],
    puzzle: "Pilot lamps",
    ask: ["Signal in map order.", "Choose the channel by its beacon count."],
    options: "Three One Two",
    code: ["120", "0"],
    hint: "The Forest seal records the route. Repeat its final light to steer.",
    reward: "Water seal",
    story:
      "Boat families carried clay tablets upstream. On each was a spiral, the sign of water.",
  },
  {
    name: "Temple of the Four Elements",
    colors: ["#874647", "#f49651", "#ffed99", "#542b32"],
    intro:
      "Four silent pumps surround an empty cistern. A copper wheel still turns beneath the floor.",
    route: [380, 80, 970, 150, 3890, 80, 6380, 165],
    clues: [
      "Earth holds the first seed.",
      "Water wets that earth.",
      "Air rises from the water.",
      "Fire crowns the rising air.",
    ],
    puzzle: "Cistern wheels",
    ask: ["Start the four pumps in growth order."],
    options: "Fire Water Air Earth",
    code: ["3120"],
    hint: "Start at the seed. Each wheel feeds its successor.",
    reward: "Elemental seal",
    story:
      "Fire dried the leaves after each flood. The library survived by learning from the seasons.",
  },
  {
    name: "The Caves of Echoes",
    colors: ["#090e27", "#483c7c", "#9dfcef", "#141636"],
    intro:
      "The tunnel answers each footfall in a different voice. Three stones hang on bronze strings.",
    route: [400, 0, 3800, 222, 6280, 179],
    clues: [
      "Left wall · Begin low, then high.",
      "Vault · The middle voice sounds twice.",
      "Pool · Return to the first voice.",
    ],
    puzzle: "Resonance stones",
    ask: ["Play the cave song. Light and pitch rise together."],
    options: "Low Middle High",
    code: ["02110"],
    hint: "Join the wall, vault and pool phrases in walking order.",
    reward: "Echo seal",
    story:
      "The low note opened a hall of names. Every voice in the valley had a place in the archive.",
  },
  {
    name: "The Monsoon Curse",
    colors: ["#101f33", "#506c80", "#d0f2ec", "#132b37"],
    intro:
      "Rain climbs the village steps. “Someone sealed the drains from inside.”",
    route: [380, 86, 4000, 124, 6230, 210],
    clues: [
      "Outfall · Clear the sea gate before the mill.",
      "Mill · Clear the mill before the well.",
      "Well · Close the well after draining. Turn its valve again.",
    ],
    puzzle: "Flood gates",
    ask: ["Open downstream first.", "Close the last valve."],
    options: "Well Sea Mill",
    code: ["120", "0"],
    hint: "Water must have a way out before it leaves the well.",
    reward: "Storm seal",
    story:
      "The keepers diverted the flood to save the valley. Their own city sank beneath the hills.",
  },
  {
    name: "The Fallen Fortress",
    colors: ["#35374b", "#db7767", "#ffdc90", "#292737"],
    intro:
      "Sea wind whistles through a broken watchtower. The last keeper carved her orders in the stairs.",
    route: [500, 218, 4010, 93, 6410, 214],
    clues: [
      "Watch · Outer ring faces the sail.",
      "Tunnel · Middle ring faces the shield.",
      "Parapet · Core faces the pearl.",
    ],
    puzzle: "Watch discs",
    ask: ["Rotate outer, middle and inner rings into alignment."],
    options: "Shield Pearl Sail",
    code: ["201"],
    hint: "Each click turns one ring forward. Read the rings from outside in.",
    reward: "Fortress seal",
    story:
      "Under a pearl crest the soldiers laid down their swords. They chose to guard the road home.",
  },
  {
    name: "Realm of the Guardians",
    colors: ["#241444", "#8666ba", "#ffdaed", "#251842"],
    intro:
      "A guardian of woven light whispers, “What did you learn on the road?”",
    route: [400, 96, 3850, 164, 6280, 158],
    clues: [
      "First trial · Recall the beginning of the family day.",
      "Second trial · Recall the glyph on the clay tablets.",
      "Third trial · Recall the voice that opened the hall.",
    ],
    puzzle: "The keeper",
    ask: [
      "What woke first?",
      "What sign travelled upstream?",
      "Which voice called the names?",
    ],
    options: "Low Sun Spiral Pearl",
    code: ["1", "2", "0"],
    hint: "Consult the courtyard, Water seal and Echo seal.",
    reward: "Guardian seal",
    story:
      "“I was the last librarian. Bring our seals in the order you earned them. Let the living read again.”",
  },
  {
    name: "The Buried Kingdom",
    colors: ["#0b1829", "#257889", "#ffcf75", "#122636"],
    intro:
      "Below the palace lie two halves of a lock. Each has four empty settings.",
    route: [360, 76, 950, 214, 3820, 198, 6390, 180],
    clues: [
      "West · Fit the first four journeys here.",
      "Arch · The two halves share one timeline.",
      "East · Fit the remaining four here.",
      "Keystone · The keeper remembers the direction.",
    ],
    puzzle: "Seal press",
    ask: ["Fit seals into the west half.", "Join the east half."],
    options: "Storm House Guardian Water Echo Fortress Forest Elemental",
    code: ["1637", "4052"],
    hint: "Use the Guardian seal instructions and chapter list. Each socket takes one seal.",
    reward: "Treasure key",
    story:
      "The key bears three lines. Home, tree, ferry. Flame, song, drain. Crest, keeper, lock.",
  },
  {
    name: "The Lost Legacy",
    colors: ["#361c33", "#bb6440", "#ffe498", "#41202b"],
    intro:
      "A pulse of gold moves through the mountain. The key fits. Three lines of script kindle under Arjun’s hand.",
    route: [420, 96, 1130, 216, 3910, 222, 6390, 178],
    clues: [
      "First line · First family mark, first tree mark, first ferry signal.",
      "Second line · Last pump, first note, first drain gate.",
      "Third line · Disc core, keeper’s last answer, joined halves.",
      "Heart · Read the Treasure key in the journal.",
    ],
    puzzle: "Hridayamani",
    ask: [
      "Home · Tree · Ferry",
      "Flame · Song · Drain",
      "Crest · Keeper · Lock",
    ],
    options: "Pearl Sea Leaf Low Key Fire One Sun",
    code: ["726", "531", "034"],
    hint: "Read the first three clue stones. Earlier solutions are preserved in the journal.",
    reward: "Hridayamani",
    story:
      "The jewel opens like a thousand leaves. Inside are seeds, songs, medicines and maps of rivers yet to flood.",
  },
];
export const words = (n: number) => levels[n].options.split(" ");
export const answer = (n: number, s: number) =>
  [...levels[n].code[s]].map((i) => words(n)[+i]).join("  ›  ");
export const valid = (n: number, s: number, input: string) =>
  !!input && levels[n]?.code[s] === input;
export const symbols: Record<string, string> = {
  Sun: "☀",
  Moon: "☽",
  Lotus: "❀",
  Fish: "⋊",
  Hook: "⤶",
  Wheel: "☸",
  Fork: "Ψ",
  Three: "•••",
  Two: "••",
  One: "•",
  Fire: "♨",
  Water: "≈",
  Earth: "◇",
  Air: "≋",
  Low: "▂",
  Middle: "▅",
  High: "█",
  Sail: "◿",
  Shield: "◈",
  Pearl: "◉",
  Spiral: "◎",
  Leaf: "❧",
  Key: "⚿",
};

