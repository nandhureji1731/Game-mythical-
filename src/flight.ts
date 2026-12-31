import type { Hero } from "./world";

// Kept alongside the journal so a pre-flight save can load without migration.
const memories = [
  "I was eight when the hornbill stole a wick from my lamp. Your grandmother said the sky needed a little light too.",
  "I followed it into the grove. In every fork of every tree, someone had tucked a rolled leaf.",
  "The boatwoman knew my name. She handed me an oar with my mother's initials under the grip.",
  "We spent a whole summer making the pumps sing. My job was to keep the smallest wheel wet.",
  "In the cave, I heard my own whistle answered twice. The second reply came from a girl with a lamp.",
  "When the water rose, she cut the bell rope and used it to pull me onto the roof.",
  "We married under the watchtower. Our guests were three fishermen and one very hungry hornbill.",
  "The keeper asked which of us would carry the stories home. We each pointed at the other.",
  "Your grandmother copied a map onto the lining of my bag. You have worn it across your shoulder all this time.",
  "Turn the lining inside out, Arjun. That little house at the edge of the map is yours. Draw the next road yourself.",
];
export const featherKey = (n: number, i: number) => "plume-" + n + "-" + i;
export const pages = (notes: string[]) =>
  memories.filter((_, n) =>
    [0, 1, 2].every((i) => notes.includes(featherKey(n, i))),
  );
export function diary(notes: string[]) {
  return memories
    .map((text, n) =>
      [0, 1, 2].every((i) => notes.includes(featherKey(n, i)))
        ? "<article><b>Grandfather’s letter · " +
          (n + 1) +
          "</b><br>" +
          text +
          "</article>"
        : "",
    )
    .join("");
}

export function flight(n: number, notes: string[]) {
  const positions = [
    [520, 258, 1120, 208, 1960, 236],
    [355, 200, 1150, 159, 1810, 243],
    [498, 255, 1040, 247, 2160, 206],
    [517, 217, 1110, 167, 2310, 143],
    [535, 253, 895, 160, 2145, 211],
    [485, 195, 1100, 163, 2010, 226],
    [635, 158, 1190, 253, 2140, 150],
    [530, 194, 1280, 143, 2150, 155],
    [480, 213, 1090, 150, 2280, 142],
    [535, 198, 1250, 144, 2350, 135],
  ][n];
  return {
    feathers: [0, 1, 2].map((i) => ({
      x: i===0?positions[0]:i===1?3730:6250,
      y: i===0?positions[1]:Math.max(185,positions[2*i+1]),
      key: featherKey(n, i),
      found: notes.includes(featherKey(n, i)),
    })),
    flash: -10,
    px: 0,
    py: 0,
    leap: -10,
    lx: 0,
    ly: 0,
  };
}
export type Flight = ReturnType<typeof flight>;
export function catchFeather(f: Flight, hero: Hero, time: number) {
  if (!hero.lantern) return;
  for (const item of f.feathers) {
    if (
      item.found ||
      Math.abs(item.x - hero.x) > 45 ||
      Math.abs(item.y - (hero.y - 52)) > 55
    )
      continue;
    item.found = true;
    f.flash = time;
    f.px = item.x;
    f.py = item.y;
    return item.key;
  }
}

