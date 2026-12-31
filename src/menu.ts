import en from "./en.json";
import ml from "./ml.json";
export const prefs = {
  lang: "en",
  quality: 2,
  scale: 1,
  motion: false,
  shake: true,
  skip: false,
  stats: false,
};
export const tr = (s: string) =>
  (prefs.lang === "ml" ? ml : en)[s as keyof typeof en] || s;
export const keys: Record<string, string> = {
  Left: "KeyA",
  Right: "KeyD",
  Jump: "KeyW",
  Run: "ShiftLeft",
  Crouch: "KeyS",
  Interact: "KeyE",
  Lantern: "KeyF",
  Flash: "KeyQ",
  Inventory: "KeyI",
  Journal: "KeyJ",
  Map: "KeyM",
  Hint: "KeyH",
  Pause: "Escape",
};
export const pretty = (key: string) =>
  keys[key]
    .replace("Key", "")
    .replace("ShiftLeft", "Shift")
    .replace("Escape", "Esc");
export const ui = document.querySelector<HTMLElement>("#ui")!;
export function toast(s = "") {
  const el = document.querySelector("#toast")!;
  el.textContent = s;
  clearTimeout(timer);
  timer = window.setTimeout(() => (el.textContent = ""), 2650);
}
let timer = 0;
const icons = [
  "M6 3L20 12L6 21Z",
  "M4 11A8 8 0 1 1 6 18M4 4V11H10M12 7V13L16 15",
  "M12 6Q6 2 2 5V20Q6 17 12 21Q18 17 22 20V5Q18 2 12 6V21",
  "M10 2H14L15 5L18 6L21 5L23 9L20 12L22 16L20 19L16 18L14 22H10L8 18L4 19L2 16L4 12L1 9L3 5L6 6L9 5ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12",
  "M2 5H22V19H2ZM5 9H6M9 9H10M13 9H14M17 9H18M5 12H6M9 12H10M13 12H14M17 12H18M8 16H16",
  "M6 3H18V21L12 17L6 21ZM9 8H15M9 12H13",
  "M9 3H3V9M15 3H21V9M3 15V21H9M21 15V21H15",
];
export const icon = (i: number) =>
  '<svg viewBox="0 0 24 24"><path d="' + icons[i] + '"/></svg>';
export const logo = `<div class="logo"><svg viewBox="-100 -3 200 64"><g id="half"><path d="M0 49Q-23 32 0 0Q23 32 0 49ZM0 49Q-34 47 -37 15Q-6 18 0 49ZM0 49Q-35 57 -56 32Q-20 29 0 49ZM-24 49Q-49 61 -67 43L-73 48L-80 42L-73 37L-67 43M-80 42H-98M-18 19L-23 8L-13 14"/></g><use href="#half" transform="scale(-1 1)"/><path fill="currentColor" d="M0 21L5 34L0 44L-5 34Z"/></svg><div class="the">The</div><h1>Lost Legacy</h1><div class="sub">Secrets of Malabar</div></div>`;
type Action = () => void;
const actions: Action[] = [];
export function btn(s: string, act: Action, disabled = false, cls = "") {
  return (
    '<button class="' +
    cls +
    '" data-i="' +
    (actions.push(act) - 1) +
    '" ' +
    (disabled ? "disabled" : "") +
    ">" +
    tr(s) +
    "</button>"
  );
}
ui.onclick = (e) => {
  const b = (e.target as HTMLElement).closest("button");
  if (b && !b.disabled) actions[Number(b.dataset.i)]?.();
};
export let screen = "home",
  back: Action;
export function show(id: string, html: string, ret: Action, focus = 0) {
  screen = id;
  back = ret;
  ui.innerHTML = html;
  // Keep only callbacks used by the visible view.
  const buttons = Array.from(ui.querySelectorAll("button"));
  const live = buttons.map((b) => actions[Number(b.dataset.i)]);
  actions.length = 0;
  buttons.forEach((b, i) => (b.dataset.i = String(actions.push(live[i]) - 1)));
  buttons.filter((b) => !b.disabled)[focus]?.focus({ preventScroll: true });
}
export function panel(
  name: string,
  body: string,
  ret: Action,
  focus = 0,
  id = "panel",
) {
  show(
    id,
    '<div class="full shade"><section class="panel"><div class="small">◆　 Malabar 　◆</div><h2>' +
      tr(name) +
      "</h2>" +
      body +
      btn("Back", ret) +
      "</section></div>",
    ret,
    focus,
  );
}
export function nav(key: string) {
  const buttons = Array.from(
    ui.querySelectorAll<HTMLButtonElement>("button:enabled,select,input"),
  );
  if (key === "Escape") {
    back();
    return;
  }
  if (buttons.length === 1 && ["ArrowDown", "ArrowUp"].includes(key)) {
    ui.querySelector(".panel")?.scrollBy(0, key === "ArrowDown" ? 90 : -90);
    return;
  }
  const active = document.activeElement;
  if (
    (active instanceof HTMLInputElement ||
      active instanceof HTMLSelectElement) &&
    ["ArrowLeft", "ArrowRight"].includes(key)
  )
    return;
  const i = buttons.indexOf(active as HTMLButtonElement);
  const d = ["ArrowDown", "ArrowRight", "KeyS", "KeyD"].includes(key)
    ? 1
    : ["ArrowUp", "ArrowLeft", "KeyA", "KeyW"].includes(key)
      ? -1
      : 0;
  if (d) buttons[(i + d + buttons.length) % buttons.length]?.focus();
  else if (key === keys.Interact || key === "Enter" || key === "Space")
    buttons[i]?.click();
}

