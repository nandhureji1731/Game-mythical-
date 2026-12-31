import { opened, mark } from "./expedition";
import { levels, words, valid } from "./levels";
export const fresh = () => ({
  v: 1,
  n: 0,
  done: 0,
  items: [] as string[],
  notes: [] as string[],
  camp: false,
  stage: 0,
  hints: 0,
  deaths: 0,
  time: 0,
});
export type Save = ReturnType<typeof fresh>;
export const add = (list: string[], item: string) => {
  if (!list.includes(item)) list.push(item);
};
export function chapter(p: Save, n: number) {
  if (!levels[n] || n > p.done) return false;
  Object.assign(p, { n, camp: false, stage: 0 });
  p.notes = p.notes.filter(s=>![opened(n,0),opened(n,1),mark(n,0),mark(n,1)].includes(s));
  return true;
}
export function ready(p: Save) {
  return (
    levels[p.n].clues.every((c) => p.notes.includes(c)) &&
    levels
      .slice(0, p.n)
      .every(
        (l) =>
          p.items.includes(l.reward) && (!l.extra || p.items.includes(l.extra)),
      )
  );
}
export const solved = (p: Save) => p.stage === levels[p.n].code.length;
export function submit(p: Save, input: string) {
  const l = levels[p.n];
  if (!ready(p) || !valid(p.n, p.stage, input)) return false;
  if (
    p.n === 8 &&
    [...input].some((i) => !p.items.includes(words(8)[+i] + " seal"))
  )
    return false;
  p.stage++;
  if (solved(p)) {
    add(p.items, l.reward);
    if (l.extra) add(p.items, l.extra);
  }
  return true;
}
export function complete(p: Save) {
  if (!solved(p) || !ready(p)) return false;
  p.done = Math.max(p.done, p.n + 1);
  return true;
}
export function restore(data: string | null): Save | null {
  try {
    const p: Save = JSON.parse(data || "");
    if (
      p.v !== 1 ||
      !levels[p.n] ||
      p.done > 10 ||
      p.n > p.done ||
      typeof p.camp !== "boolean" ||
      ![p.n, p.done, p.stage, p.hints, p.time, p.deaths].every(
        (v) => Number.isFinite(v) && v >= 0,
      ) ||
      ![p.n, p.done, p.stage].every(Number.isInteger) ||
      p.stage > levels[p.n].code.length
    )
      return null;
    if (
      ![p.items, p.notes].every(
        (a) =>
          Array.isArray(a) &&
          a.every(
            (s) => typeof s === "string" && s.length < 256 && !/[<>]/.test(s),
          ),
      )
    )
      return null;
    for (const l of levels.slice(0, Math.max(p.done, p.n + Number(solved(p)))))
      if (
        !p.items.includes(l.reward) ||
        (l.extra && !p.items.includes(l.extra)) ||
        !l.clues.every((c) => p.notes.includes(c))
      )
        return null;
    if (p.stage && !ready(p)) return null;
    // A save mid-trial from the short routes has already earned access.
    if(p.stage)for(const i of [0,1]){add(p.notes,mark(p.n,i));add(p.notes,opened(p.n,i))}
    return p;
  } catch {
    return null;
  }
}

