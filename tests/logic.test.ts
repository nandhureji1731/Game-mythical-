import { expect, it } from "vitest";
import {
  add,
  chapter,
  complete,
  fresh,
  ready,
  restore,
  solved,
  submit,
} from "../src/state";
import { answer, levels, valid, words } from "../src/levels";
import { spawn, step, terrain, stone } from "../src/world";

it("deduplicates inventory and notes and preserves them across death", () => {
  const p = fresh();
  for (let i = 0; i < 2; i++) {
    add(p.items, "Mirror");
    add(p.notes, "Note");
  }
  p.camp = true;
  const loaded = restore(JSON.stringify(p))!;
  const a = spawn(loaded);
  expect(a.hp).toBe(3);
  expect(a.x).toBe(stone);
  expect(loaded.notes).toEqual(["Note"]);
  expect(loaded.items).toEqual(["Mirror"]);
});
it("rejects partial, corrupt, inconsistent and incompatible saves", () => {
  for (const s of [
    null,
    "{",
    "null",
    "{}",
    "[]",
    ...[
      { done: 10 },
      { n: 12 },
      { stage: 1 },
      { time: -2 },
      { v: 2 },
      { items: [42] },
      { notes: null },
    ].map((x) => JSON.stringify({ ...fresh(), ...x })),
  ])
    expect(restore(s)).toBeNull();
});
it("requires clues, awards quest items, unlocks chapters and finishes in order", () => {
  let p = fresh();
  for (const [i, l] of levels.entries()) {
    expect(chapter(p, i + 1)).toBe(false);
    expect(chapter(p, i)).toBe(true);
    expect(complete(p)).toBe(false);
    expect(submit(p, l.code[0])).toBe(false);
    for (const clue of l.clues) add(p.notes, clue);
    expect(ready(p)).toBe(true);
    if (i > 0) expect(ready({ ...p, items: p.items.slice(1) })).toBe(false);
    for (const code of l.code) {
      expect(submit(p, "999")).toBe(false);
      expect(submit(p, code)).toBe(true);
      p = restore(JSON.stringify(p))!;
    }
    expect(solved(p)).toBe(true);
    expect(p.items).toContain(l.reward);
    if (l.extra) expect(p.items).toContain(l.extra);
    expect(complete(p)).toBe(true);
  }
  expect(p.done).toBe(10);
  expect(p.items).toContain("Hridayamani");
  expect(chapter(p, 0)).toBe(true);
  expect(restore(JSON.stringify(p))).toEqual(p);
});
for (const [n, l] of levels.entries()) {
  it(l.name + " · all stages can be entered using visible choices", () => {
    l.code.forEach((code, i) => {
      expect(valid(n, i, code)).toBe(true);
      expect(valid(n, i, code + "1")).toBe(false);
      expect(answer(n, i).split("  ›  ")).toHaveLength(code.length);
      for (const s of code) expect(words(n)[Number(s)]).toBeTruthy();
    });
  });
  it(l.name + " · route heights support jumps and climbing", () => {
    const m = terrain(n);
    for (const b of m.ledges) {
      const a = spawn(fresh());
      a.x = b.x;
      if (!b.ladder && 540 - b.y > 137) {
        const lower = m.ledges.find((step) => step.x === b.x - 190)!;
        expect(lower.w).toBeGreaterThan(135);
        a.y = lower.y;
      }
      let reached = false;
      for (let j = 0; j < 190; j++) {
        step(a, m, n, j * 0.01, 0.01, 0, b.ladder, false, false, j === 0);
        if (a.ground && Math.abs(a.y - b.y) < 22) {
          reached = true;
          break;
        }
      }
      expect(reached, "ledge " + b.x).toBe(true);
    }
  });
}
