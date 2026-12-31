import {advance,flash} from "./encounters";
import {width,camps,barriers,tablets,mark,opened,section,districts,foes,dangers,trapType,traps} from "./expedition";
import {locks,mechanism} from "./mechanisms";
import { lighting } from "./light";
import { flight, catchFeather, diary, pages } from "./flight";
import Phaser from "phaser";
import "./style.css";
import { landscape, paint } from "./art";
import { mix, start, tone, chord, hiss, volume } from "./audio";
import { levels, valid, answer, symbols, words } from "./levels";
import {
  fresh,
  restore,
  chapter,
  ready,
  add,
  solved,
  submit,
  complete,
} from "./state";
import { spawn, step, terrain, gate, end, stone, surface } from "./world";
import {
  prefs,
  tr,
  keys,
  pretty,
  ui,
  toast,
  icon,
  logo,
  btn,
  screen,
  back,
  show,
  panel,
  nav,
} from "./menu";
const slot = "malabar-1";
function load() {
  try {
    return restore(localStorage.getItem(slot));
  } catch {
    return null;
  }
}
const defaults = { ...keys };
try {
  const settings = JSON.parse(localStorage.getItem(slot + "prefs") || "{}");
  for (const obj of [keys, prefs, mix])
    for (const [k, v] of Object.entries(obj)) {
      const data = settings[k];
      if (typeof data !== typeof v) continue;
      if (typeof v === "string" && !/^[A-Za-z0-9]+$/.test(data)) continue;
      if (
        typeof v === "number" &&
        (!Number.isFinite(data) || data < 0 || data > 100)
      )
        continue;
      Object.assign(obj, { [k]: data });
    }
  if (![0.75, 1, 1.5].includes(prefs.scale)) prefs.scale = 1;
  if (![0, 1, 2].includes(prefs.quality)) prefs.quality = 1;
} catch {}
function save() {
  try {
    localStorage.setItem(slot, JSON.stringify(p));
    return true;
  } catch {
    toast("Storage unavailable · progress is temporary");
    return false;
  }
}
function store() {
  try {
    localStorage.setItem(
      slot + "prefs",
      JSON.stringify({ ...keys, ...mix, ...prefs }),
    );
  } catch {
    toast("Settings are temporary");
  }
}
let p = load() || fresh(),
  trail = flight(p.n, p.notes),
  a = spawn(p),
  m = terrain(p.n),
  home = true,
  cam = 0,
  t = 0,
  foot = 0,
  bind = "",
  hint = 0,
  sequence = "",
  jump = false,
  ending = false;
const held = new Set<string>();
let art: ReturnType<typeof landscape>,
  texture: Phaser.Textures.CanvasTexture,
  frame: Phaser.GameObjects.Image,
  scene: Phaser.Scene;
const level = () => levels[p.n],
  num = (i = p.n) => String(i + 1).padStart(2, "0");
const relics = [
  "Brass mirror",
  "Seed bell",
  "Shell comb",
  "Copper reed",
  "Quartz flute",
  "Rain gauge",
  "Ivory-coloured tile",
  "Glass feather",
  "Clay tablet",
  "Golden seed",
];
function resetArt() {
  art = landscape(home ? 0 : p.n, home);
  t = cam = 0;
}
function main() {
  if (!home) {
    home = true;
    a = spawn(fresh());
    resetArt();
  }
  ending = false;
  toast();
  const old = load();
  const entries = [
    "New Game",
    "Continue",
    "Chapters",
    "Settings",
    "Controls",
    "Credits",
  ];
  const callbacks = [
    () => (old ? confirmNew() : begin()),
    () => {
      if (old) {
        p = old;
        enter(true);
      }
    },
    chapters,
    settings,
    controls,
    credits,
  ];
  show(
    "home",
    '<div class="full home">' +
      logo +
      "<nav>" +
      entries
        .map((s, i) => btn(icon(i) + tr(s), callbacks[i], i === 1 && !old))
        .join("") +
      '</nav><div class="foot"><kbd>↑ ↓</kbd> Navigate　<kbd>Enter</kbd> Select <span class="push">V 1.2.0</span>' +
      btn(icon(6), full) +
      "</div></div>",
    () => {},
    old ? 1 : 0,
  );
  ui.querySelector(".foot button")?.setAttribute("aria-label", "Fullscreen");
}
function full() {
  if (document.fullscreenElement) void document.exitFullscreen();
  else
    document
      .querySelector("main")!
      .requestFullscreen()
      .catch(() => toast("Fullscreen unavailable"));
}
function begin() {
  p = fresh();
  enter();
}
function confirmNew() {
  panel(
    "New Game",
    "<p>Replace the existing journey and all its discoveries?</p>" +
      btn("Start over", begin),
    main,
    1,
  );
}
function chapters() {
  p = load() || fresh();
  panel(
    "Chapters",
    '<div class="grid">' +
      levels
        .map((l, i) =>
          btn(
            num(i) +
              " · " +
              l.name +
              (i < p.done ? " ✓" : "") +
              (i <= p.done
                ? "<br><b>" +
                  flight(i, p.notes).feathers.filter((f) => f.found).length +
                  " / 3 feathers</b>"
                : ""),
            () => {
              chapter(p, i);
              enter();
            },
            i > p.done,
          ),
        )
        .join("") +
      "</div><p>Revisiting a chapter keeps your discoveries and resets its trial.</p>",
    main,
  );
}
function credits() {
  panel(
    "Credits",
    "<p>The Lost Legacy · Secrets of Malabar</p><p>Story, procedural art, programming and original score<br>Malabar Project · Codex</p><p>Made with Phaser 3, TypeScript and Web Audio.<br>A fictional journey inspired by Kerala.</p>" +
      (ending ? stats() + btn("Replay", chapters) : ""),
    main,
  );
}
const ret = () => (home ? main() : pause());
function settings() {
  panel(
    "Settings",
    Object.entries(mix)
      .map(
        ([k, v]) =>
          `<label>${k}<input type="range" data-key="${k}" value="${v}"></label>`,
      )
      .join("") +
      [
        ["lang", "Language", ["English", "മലയാളം"], ["en", "ml"]],
        ["quality", "Quality", ["Low", "Medium", "High"], [0, 1, 2]],
        [
          "scale",
          "Scale",
          ["960 × 540", "1280 × 720", "1920 × 1080"],
          [0.75, 1, 1.5],
        ],
      ]
        .map((item) => {
          const [k, label, names, values] = item as [
            keyof typeof prefs,
            string,
            string[],
            unknown[],
          ];
          return (
            "<label>" +
            tr(label) +
            '<select data-key="' +
            k +
            '">' +
            names
              .map(
                (v, i) =>
                  '<option value="' +
                  values[i] +
                  '" ' +
                  (prefs[k] === values[i] ? "selected" : "") +
                  ">" +
                  v +
                  "</option>",
              )
              .join("") +
            "</select></label>"
          );
        })
        .join("") +
      (["motion", "shake", "skip", "stats"] as const)
        .map(
          (k) =>
            "<label>" +
            tr(k[0].toUpperCase() + k.slice(1)) +
            '<input type="checkbox" data-key="' +
            k +
            '" ' +
            (prefs[k] ? "checked" : "") +
            "></label>",
        )
        .join("") +
      '<div class="row">' +
      btn("Fullscreen", full) +
      btn("Reset", () =>
        panel(
          "Reset",
          "<p>Erase all saves, seals and discoveries?</p>" +
            btn("Erase", () => {
              try {
                localStorage.removeItem(slot);
                p = fresh();
                main();
              } catch {
                toast("Unable to erase");
              }
            }),
          settings,
          1,
        ),
      ) +
      "</div>",
    ret,
  );
  ui.querySelectorAll<HTMLInputElement>("input,select").forEach(
    (el) =>
      (el.oninput = () => {
        const k = el.dataset.key!;
        if (k in mix) {
          Object.assign(mix, { [k]: +el.value });
          volume();
          tone(440, 0.12);
        } else
          Object.assign(prefs, {
            [k]:
              el.type === "checkbox"
                ? el.checked
                : k === "lang"
                  ? el.value
                  : +el.value,
          });
        store();
        document.body.classList.toggle("still", prefs.motion);
        if (k === "scale") resize();
        if (k === "quality") lighting(scene, frame, prefs.quality === 2);
        if (k === "lang") settings();
      }),
  );
}
function controls() {
  panel(
    "Controls",
    '<p>Select an action and press a key. Hold Jump to climb, Crouch to descend or drop. Swim and board automatically. Flash stuns enemies within the light ring for three seconds.</p><div class="grid">' +
      Object.keys(keys)
        .map((k) =>
          btn(
            tr(k) + "　<kbd>" + (k === bind ? "…" : pretty(k)) + "</kbd>",
            () => {
              bind = k;
              controls();
            },
          ),
        )
        .join("") +
      "</div><p>Arrows also move. Space also jumps.</p>" +
      btn("Defaults", () => {
        Object.assign(keys, defaults);
        store();
        controls();
      }),
    () => {
      bind = "";
      ret();
    },
    Math.max(0, Object.keys(keys).indexOf(bind)),
  );
}
function film(
  title: string,
  text: string,
  action: () => void,
  label = "Begin",
  tag = "Chapter " + num(),
) {
  show(
    "film",
    '<div class="full film"><div><span class="small">' +
      tag +
      "</span><h2>" +
      title +
      "</h2><p>" +
      text +
      "</p>" +
      btn(label, action, false, "gold") +
      "</div></div>",
    action,
  );
}
function enter(resume = false) {
  home = false;
  hint = 0;
  sequence = "";
  a = spawn(p);
  m = terrain(p.n);
  trail = flight(p.n, p.notes);
  a.canGlide = pages(p.notes).length > 0;
  resetArt();
  if (a.x>470) cam = a.x - 470;
  save();
  if (resume || prefs.skip) play();
  else
    film(level().name, level().intro, () => {
      play();
      if (!p.n)
        toast(
          pretty("Left") +
            " / " +
            pretty("Right") +
            " move　·　" +
            pretty("Jump") +
            " jump　·　" +
            pretty("Interact") +
            " inspect",
        );
    });
}
function play() {
  held.clear();
  jump = false;
  show(
    "play",
    `<div class="full hud"><div class="hearts"></div><span class="small">${num()}　 ${level().name}</span><div class="objective"></div><span class="right small">◈　${p.items.filter((x) => x.endsWith(" seal")).length} / 8　　<kbd>${pretty("Pause")}</kbd></span><div class="prompt"></div><div class="foot">${["Inventory", "Journal", "Map", "Hint", "Lantern"].map((k) => "<kbd>" + pretty(k) + "</kbd>" + tr(k)).join(" ")}<span class="push" id="fps"></span></div></div>`,
    pause,
  );
  ui.querySelector(".right")!.insertAdjacentHTML(
    "beforeend",
    '<div class="plumes"><svg viewBox="0 0 24 24"><path d="M2 22L16 8M6 18Q3 4 21 2L19 10L14 12L18 12Q15 19 6 18Z"/></svg><span></span></div>',
  );
  ui.querySelector(".hud")!.insertAdjacentHTML("beforeend",'<div class="district"></div><div class="flash"></div>');
  hud();
}
function pause() {
  if (screen === "play") save();
  panel(
    "Paused",
    btn("Resume", play) +
      btn("Save", () => {
        if (save()) toast("Journey saved");
      }) +
      btn("Retry", retry) +
      btn("Settings", settings) +
      btn("Controls", controls) +
      btn("Menu", main),
    play,
  );
}
function retry() {
  a = spawn(p);
  m=terrain(p.n);
  a.canGlide = pages(p.notes).length > 0;
  cam = Math.max(0, a.x - 470);
  play();
}
function inventory(desc = "Select an object to inspect it.", focus = 0) {
  panel(
    "Inventory",
    "<p>" +
      desc +
      '</p><div class="grid">' +
      ["Lantern", ...p.items]
        .map((s, i) =>
          btn("◈ " + s, () => {
            let l = levels.find((x) => x.reward === s || x.extra === s);
            inventory(
              s +
                " · " +
                (l?.story ||
                  (i
                    ? "A keepsake from " +
                      (levels[relics.indexOf(s)]?.name || "Malabar") +
                      "."
                    : "Press " +
                      pretty("Lantern") +
                      " to reveal hidden writing.")),
              i,
            );
          }),
        )
        .join("") +
      "</div>",
    play,
    focus,
    "Inventory",
  );
}
function fieldNotes(){
 const i=section(a.x);
 return '<article><b>'+districts[p.n][i]+' · '+foes[p.n]+'</b><br>Press '+pretty("Flash")+' to stun nearby enemies. A red exclamation warns of an attack. '+
  dangers[p.n]+' · '+trapAdvice()+'</article>'+
  locks[p.n].map((lock,j)=>p.notes.includes(mark(p.n,j))?'<article><b>'+lock.name+'</b> · '+lock.clue+'</article>':'').join("");
}
function trapAdvice(){
 return {press:"Wait outside the amber column until the weight lifts.",beam:"Crouch under the beam or jump over it.",jet:"Wait for the jet to fade or use a lantern double jump.",spike:"Jump over the thorns as they rise."}[trapType(p.n) as "press"|"beam"|"jet"|"spike"];
}
function entries() {
  return levels
    .map((l, i) => {
      const found = l.clues.filter((x) => p.notes.includes(x)),
        won = p.items.includes(l.reward);
      return found.length
        ? "<article><b>" +
            num(i) +
            " · " +
            l.name +
            "</b><br>" +
            found.join("<br>") +
            (won
              ? "<br><b>" +
                l.reward +
                "</b> · " +
                l.story +
                "<br>" +
                l.code.map((_, j) => answer(i, j)).join(" / ")
              : "") +
            "</article>"
        : "";
    })
    .join("");
}
function journal() {
  panel(
    "Journal",
    "<p>Light your lantern and jump again in midair. Catch all three turquoise feathers in a chapter to recover a letter.</p>" +
      (a.canGlide
        ? "<p><b>Hornbill glide</b> · Hold the second jump to glide. Release to land.</p>"
        : "<p>Find your first letter to learn how to glide.</p>") +
      fieldNotes()+diary(p.notes) +
      (entries() || "<p>Look for floating gold diamonds.</p>"),
    play,
    0,
    "Journal",
  );
}
function map() {
  const route = level().route;
  panel(
    "Map",
    '<div class="small">West　 ·　 ' +
      level().name +
      '　 ·　 East</div><svg style="width:100%;height:8cqw" viewBox="0 0 3000 450"><path stroke-width="9" d="M0 330H3000"/>' +
      [
        ...level().clues.map((s, i) => [
          route[2 * i],
          route[2 * i + 1],
          p.notes.includes(s) ? "✓" : "?",
        ]),
        ...camps.map(x=>[x,0,"✧"]),
        ...barriers.map((x,i)=>[x,0,p.notes.includes(opened(p.n,i))?"✓":"▥"]),
        ...tablets.map((x,i)=>[x,180,p.notes.includes(mark(p.n,i))?"✓":i?"Ⅱ":"Ⅰ"]),
        [gate, 0, "◈"],
        [end, 0, "Ω"],
        ...trail.feathers.filter((f) => !f.found).map((f) => [f.x, 245, "✦"]),
        [a.x, 295, "▼"],
      ]
        .map(
          ([x, y, s]) =>
            `<text x="${Math.round(Number(x)*3000/width)}" y="${365 - Number(y)}" font-size="106" text-anchor="middle" fill="#ffd88e">${s}</text>`,
        )
        .join("") +
      "</svg><p>▼ Arjun　 ? Inscription　 Ⅰ Ⅱ Rubbings　 ▥ Gate　 ✦ Feather　 ✧ Camp　 ◈ Trial　 Ω Exit</p>" +
      levels
        .map(
          (l, i) =>
            "<article>" +
            num(i) +
            "　" +
            l.name +
            (i === p.n ? "　◀" : i < p.done ? "　✓" : "") +
            "</article>",
        )
        .join(""),
    play,
    0,
    "Map",
  );
}
function giveHint() {
  const l = level(),
    missing = l.clues.findIndex((c) => !p.notes.includes(c));
  hint = Math.min(3, hint + 1);
  p.hints++;
  save();
  const locked=barriers.findIndex((_,i)=>!p.notes.includes(opened(p.n,i)));
  const x = l.route[missing * 2],
    y = l.route[missing * 2 + 1];
  panel(
    "Hint",
    "<p>" +
      hint +
      " / 3</p><p>" +
      (solved(p)
        ? "Walk east to the glowing door."
        : locked!==-1 && (missing===-1 || x>barriers[locked])
          ? p.notes.includes(mark(p.n,locked)) ? "Use the matching barred gate east of the tablet. Its Hint button gives the solution." :
           ["Look for the numbered tablet before the gate.", "The tablet lies "+(a.x<tablets[locked]?"east":"west")+" of you, above ground.", "Use a ladder or jump again with your lantern lit. Land on the tablet ledge and interact."][hint-1]
        : missing >= 0
          ? [
              "Seek gold diamonds. Check your map.",
              (x > a.x ? "East" : "West") +
                " of you, " +
                (y ? "above the ground." : "on the bank."),
              (y > 185
                ? "Stand under the ladder and hold Jump."
                : y >= 140
                  ? "Use the lower step on the left, then jump to the upper ledge."
                  : y
                    ? "Jump onto the ledge."
                    : "Stand beside the stone.") +
                " Light your lantern and interact.",
            ][hint - 1]
          : [
              "The mechanism lies east. Revisit the journal.",
              l.hint,
              l.ask[p.stage] + " " + answer(p.n, p.stage),
            ][hint - 1]) +
      "</p>" +
      (hint < 3 ? btn("More", giveHint) : ""),
    play,
    0,
    "Hint",
  );
}
function trialArt(n: number, input: string) {
  const wrap = (s: string) =>
    '<svg viewBox="-103 -49 206 98" style="width:16cqw;height:7.4cqw;color:#ffcd77">' +
    s +
    "</svg>";
  if (n === 6)
    return wrap(
      [...input]
        .map(
          (v, i) =>
            `<g transform="rotate(${+v * 120})"><circle r="${45 - i * 13}"/><path fill="#ffdf96" d="M0 ${-45 + i * 13}l-5 7h10Z"/></g>`,
        )
        .join(""),
    );
  if (n === 2)
    return wrap(
      [-62, 0, 62]
        .map(
          (x, i) =>
            `<g transform="translate(${x},0)"><path d="M0 -48V-26M-18 -11L0 -28L18 -11ZM-14 -9H14L11 22H-11ZM-17 25H17M0 25V42"/><ellipse cy="6" rx="7" ry="12" fill="${i < [3, 1, 2][+input.slice(-1)] ? "#fff8a6" : "none"}"/></g>`,
        )
        .join(""),
    );
  if (n === 4)
    return wrap(
      [20, 42, 70]
        .map(
          (h, i) =>
            `<path d="M${i * 54 - 70} 38l6 -${h}l9 -10l10 10l9 ${h}Z" fill="${input && +input.slice(-1) === i ? "#8cffeb" : "#246061"}"/>`,
        )
        .join(""),
    );
  return "";
}
let echo = 0;
function puzzle(focus = 0) {
  const l = level(),
    s = p.stage,
    disc = p.n === 6,
    list = words(p.n);
  if (disc && !sequence) sequence = "000";
  const set = (v: string, i: number) => {
    if (!submit(p, v)) {
      tone(120);
      sequence = "";
      puzzle();
      toast("The lock slips back. Review the inscriptions.");
      return;
    }
    hint = 0;
    sequence = "";
    save();
    chord();
    if (solved(p)) {
      hiss(260, 1, 0.34, "Effects");
      film(
        l.reward + (l.extra ? " + " + l.extra : ""),
        l.story,
        play,
        "Continue",
        "Trial solved　 ·　 " + num(),
      );
    } else puzzle(i);
  };
  const options = (disc ? ["Outer", "Middle", "Inner"] : list)
    .map((word, i) => {
      const name = disc ? list[+sequence[i]] : word;
      return btn(
        "<span>" +
          (disc ? "↻" : symbols[name] || "◇") +
          "</span>" +
          (disc ? word + " · " : "") +
          name,
        () => {
          tone([262, 392, 523, 660, 740, 784, 880, 990][i]);
          if (disc)
            sequence =
              sequence.slice(0, i) +
              ((+sequence[i] + 1) % 3) +
              sequence.slice(i + 1);
          else sequence += i;
          if (!disc && sequence.length === l.code[s].length) set(sequence, i);
          else puzzle(i);
        },
      );
    })
    .join("");
  panel(
    l.puzzle,
    '<div class="small">Stage ' +
      (s + 1) +
      " / " +
      l.code.length +
      "</div>" +
      trialArt(p.n, sequence) +
      "<p>" +
      l.ask[s] +
      "</p><h2>" +
      [...l.code[s]]
        .map((_, i) => (sequence[i] ? list[+sequence[i]] : "◇"))
        .join("　") +
      '</h2><div class="grid">' +
      options +
      '</div><div class="row">' +
      (disc ? btn("Align", () => set(sequence, 0)) : "") +
      (p.n === 4
        ? btn("Listen", () => {
            const id = ++echo;
            [...l.code[s]].forEach((v, j) =>
              setTimeout(() => {
                if (id === echo && screen === "puzzle") {
                  tone([262, 392, 523][+v]);
                  toast(list[+v] + " " + symbols[list[+v]]);
                }
              }, j * 520),
            );
          })
        : "") +
      btn("Clear", () => {
        sequence = "";
        puzzle();
      }) +
      btn("Journal", () => panel("Journal", entries(), () => puzzle())) +
      btn("Hint", giveHint) +
      "</div>",
    play,
    focus,
    "puzzle",
  );
}
function stats() {
  return (
    "<p>" +
    Math.floor(p.time / 60) +
    " min " +
    Math.floor(p.time % 60) +
    " sec　·　" +
    p.deaths +
    " falls　·　" +
    p.hints +
    " hints<br>" +
    p.items.filter((x) => relics.includes(x)).length +
    " / 10 keepsakes　·　" +
    pages(p.notes).length +
    " / 10 letters</p>"
  );
}
function finish() {
  if (!complete(p)) return;
  save();
  chord();
  if (p.n < 9)
    film(
      level().name,
      level().story,
      () => {
        chapter(p, p.n + 1);
        enter();
      },
      "Next",
      tr("Complete"),
    );
  else {
    ending = true;
    const last = () =>
      film(
        "A house of open doors",
        "Arjun returns to the courtyard. Where the chest once stood, children sit reading the first new copies. Grandfather’s last line reads, “A secret dies with its keeper. A story travels.”" +
          (pages(p.notes).length === 10
            ? " Arjun turns the bag inside out. Beside his grandmother’s last ink stroke he draws a bridge, and a road leading out to sea."
            : "") +
          stats(),
        credits,
        "Credits",
        "The end",
      );
    if (prefs.skip) last();
    else
      film(
        "The valley remembers",
        "The keepers chose to sink their palace to stop the flood. They stored their knowledge in the Hridayamani and entrusted the road to ten trials. Arjun lifts the jewel. Every village lamp answers.",
        () => {
          art = landscape(0, true);
          cam = 0;
          last();
        },
        "Continue",
        "The Lost Legacy",
      );
  }
}
const near = (x: number, y = 540) =>
  Math.abs(a.x - x) < 73 && Math.abs(a.y - y) < 66;
function target() {
  for (let i = 0; i < level().clues.length; i++) {
    const x = level().route[2 * i],
      b = m.ledges.find((b) => b.x === x);
    if (
      near(x, b ? surface(b, t) : 540) &&
      (!b || (a.ground && Math.abs(a.y - surface(b, t)) < 4))
    )
      return i;
  }
  if (near(m.relic, 420) && !p.items.includes(relics[p.n])) return -1;
  if (camps.some(x=>near(x))) return -2;
  for(const [i,x] of tablets.entries()){
    const platform=m.ledges.find(b=>b.x===x)!;
    if(near(x,surface(platform,t))&&a.ground&&Math.abs(a.y-surface(platform,t))<5)return -6-i;
    if(!p.notes.includes(opened(p.n,i))&&near(barriers[i]))return -8-i;
  }
  if (near(gate)) return -3;
  if (near(end)) return -4;
  return -5;
}
function interact() {
  const k = target(),
    l = level();
  a.use = 0.32;
  if (k === -5) return;
  if(k===-6||k===-7){
    const i=-6-k,lock=locks[p.n][i];
    add(p.notes,mark(p.n,i));hint=0;save();tone(730);
    panel(lock.name,"<p>Rubbing "+(i+1)+" · Recorded in the journal</p><p>"+lock.clue+"</p><p>Use the next barred gate to the east.</p>",play);
    return;
  }
  if(k===-8||k===-9){
    const i=-8-k;
    if(!p.notes.includes(mark(p.n,i))){toast("Find tablet "+(i+1)+" on the high ledge to the west.");return}
    toast();
    mechanism(locks[p.n][i],()=>{
       add(p.notes,opened(p.n,i));a.hp=3;hint=0;save();chord();play();
       toast("Passage open · Checkpoint saved · "+districts[p.n][i+1]);
    },play,()=>{p.hints++;save()});
    return;
  }
  if (k >= 0) {
    if ([1, 4, 8].includes(p.n) && !a.lantern) {
      toast("Light your lantern · " + pretty("Lantern"));
      return;
    }
    add(p.notes, l.clues[k]);
    hint = 0;
    tone(690);
    toast(l.clues[k] + "　 ·　 " + pretty("Journal") + " Journal");
  }
  if (k === -1) {
    add(p.items, relics[p.n]);
    toast("+ " + relics[p.n] + "　 ·　 " + pretty("Inventory") + " Inventory");
    chord();
  }
  if (k === -2) {
    a.hp = 3;
    toast("Health restored");
    tone(550);
  }
  if (k === -3) {
    toast();
    if (solved(p)) toast("The eastern door is open.");
    else if (!ready(p))
      toast("Find the remaining inscriptions · " + pretty("Map") + " Map");
    else {
      sequence = "";
      puzzle();
    }
  }
  if (k === -4) {
    if (solved(p)) finish();
    else toast("Solve the trial to open this door.");
  }
  save();
}
function hud() {
  ui.dataset.x = String(Math.round(a.x));
  ui.dataset.y = String(Math.round(a.y));
  const k = target();
  function update(selector: string, value: string) {
    const e = ui.querySelector(selector)!;
    if (e.textContent !== value) e.textContent = value;
  }
  const group=m.encounters;
  update(".flash", pretty("Flash")+" · "+(group.cooldown>0?"Recharging "+group.cooldown.toFixed(1)+"s":"Lantern flash"));
  update(".district",districts[p.n][section(a.x)]);
  const lockIndex=barriers.findIndex((_,i)=>!p.notes.includes(opened(p.n,i)));
  const nextClue=level().clues.findIndex(c=>!p.notes.includes(c));
  const seekLock=lockIndex>=0&&level().clues.every((clue,i)=>level().route[2*i]>barriers[lockIndex]||p.notes.includes(clue));
  const threat=group.enemies.some(e=>e.stun<=0&&Math.hypot(e.x-a.x,e.y-a.y+48)<252);
  update(".hearts", "♥".repeat(a.hp) + "♡".repeat(3 - a.hp));
  update(".plumes span", trail.feathers.filter((f) => f.found).length + " / 3");
  update(
    ".objective",
    solved(p)
      ? tr("Exit") + " →"
      : seekLock ? (p.notes.includes(mark(p.n,lockIndex))?"Unlock "+locks[p.n][lockIndex].name:"Copy tablet "+(lockIndex+1)) + (a.x>tablets[lockIndex]&&!p.notes.includes(mark(p.n,lockIndex))?" ←":" →")
      : ready(p)
        ? tr("Open") + "　◈"
        : tr("Find") +
          "　" +
          level().clues.filter((x) => p.notes.includes(x)).length +
          " / " +
          level().clues.length + (nextClue>=0&&level().route[2*nextClue]<a.x-70?" ←":" →"),
  );
  update(
    ".prompt",
    k === -5
      ? traps[p.n].some(x=>Math.abs(x-a.x)<112) ? dangers[p.n]+" · "+trapAdvice()
        : threat && group.cooldown<=0 ? foes[p.n]+" · "+pretty("Flash")+" to stun"
        : m.ledges.some((b) => b.ladder && Math.abs(b.x - a.x) < 58)
        ? pretty("Jump") + " · Climb"
        : trail.feathers.some((f) => !f.found && Math.abs(f.x - a.x) < 195)
          ? a.lantern
            ? "Jump twice to catch a feather"
            : pretty("Lantern") + " · Light lantern for a second jump"
          : ""
      : pretty("Interact") +
          "　·　" +
          (k >= 0
            ? tr("Interact")
            : ["Collect", "Rest", level().puzzle, "Door", "", "Copy tablet I", "Copy tablet II", locks[p.n][0].name, locks[p.n][1].name][-k - 1]),
  );
  if (prefs.stats) {
    const mem = (
      performance as Performance & { memory?: { usedJSHeapSize: number } }
    ).memory;
    update(
      "#fps",
      Math.round(scene.game.loop.actualFps) +
        " fps " +
        (mem ? Math.round(mem.usedJSHeapSize / 1048576) + " MB heap" : ""),
    );
  }
}
const down = (s: string, alt = "") => held.has(keys[s]) || held.has(alt);
function tick(dt: number) {
  p.time += dt;
  const hp = a.hp;
  const lifted = a.lifted;
  step(
    a,
    m,
    p.n,
    t,
    dt,
    Number(down("Right", "ArrowRight")) - Number(down("Left", "ArrowLeft")),
    down("Jump", "Space") || held.has("ArrowUp"),
    down("Crouch", "ArrowDown"),
    down("Run") || held.has("ShiftRight"),
    jump,
    solved(p),
  );
  for(const [i,x] of barriers.entries()){
    if(!p.notes.includes(opened(p.n,i))&&a.x>x-36){a.x=x-36;a.vx=Math.min(0,a.vx)}
  }
  advance(m.encounters,a,t,dt);
  jump = false;
  if (!lifted && a.lifted) {
    trail.leap = t;
    trail.lx = a.x;
    trail.ly = a.y;
    tone(332, 0.38, 0.11, "Effects", 812);
  }
  if (hp > a.hp) {
    tone(142, 0.45, 0.3, "Effects", 50);
    if (prefs.shake && !prefs.motion) scene.cameras.main.shake(150, 0.005);
  }
  if (a.hp <= 0) {
    p.deaths++;
    save();
    panel("Game over", btn("Retry", retry) + btn("Menu", main), retry);
    return;
  }
  if (a.x >= stone - 40 && !p.camp) {
    p.camp = true;
    a.hp = 3;
    save();
    tone(520);
    toast("Checkpoint · health restored");
  }
  const feather = catchFeather(trail, a, t);
  if (feather) {
    add(p.notes, feather);
    const count = trail.feathers.filter((f) => f.found).length;
    if (count === 3) {
      a.hp = 3;
      const unlocked = !a.canGlide;
      a.canGlide = true;
      chord();
      toast(
        unlocked
          ? "Glide unlocked　·　Hold your second jump　·　" +
              pretty("Journal") +
              " to read the letter"
          : "Grandfather’s letter　·　" +
              pretty("Journal") +
              " to read　·　Health restored",
      );
    } else {
      tone(count === 1 ? 659 : 880, 0.85);
      toast("Hornbill feather　" + count + " / 3");
    }
    save();
  }
  if (a.ground && Math.abs(a.vx) > 50 && t > foot) {
    foot = t + (Math.abs(a.vx) > 260 ? 0.21 : 0.32);
    hiss(a.swim ? 1300 : 380, 0.13, 0.17, "Effects");
  }
  const dest = Math.max(
    0,
    Math.min(width-1280, a.x - 640 + (prefs.motion ? 0 : a.dir * 127)),
  );
  cam += (dest - cam) * (prefs.motion ? 1 : 1 - Math.exp(-dt * 5));
}
window.addEventListener("keydown", (e) => {
  start(() => (home ? 0 : p.n));
  if (
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    e.code === "Tab" ||
    e.code === "F5" ||
    e.code === "F11"
  )
    return;
  if (
    (e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLSelectElement) &&
    ["ArrowLeft", "ArrowRight", "Space"].includes(e.code)
  )
    return;
  e.preventDefault();
  const key = e.code;
  if (bind) {
    if (
      key !== "Escape" &&
      ![
        "ArrowLeft",
        "ArrowRight",
        "ArrowDown",
        "ArrowUp",
        "Space",
        "Enter",
      ].includes(key)
    ) {
      const prev = Object.keys(keys).find((k) => keys[k] === key);
      if (prev) keys[prev] = keys[bind];
      keys[bind] = key;
      store();
    }
    bind = "";
    controls();
    return;
  }
  if (e.repeat && screen === "play") return;
  if (e.repeat && !key.startsWith("Arrow")) return;
  if (screen !== "play") {
    if (keys[screen] === key || key === keys.Pause) back();
    else nav(key);
    return;
  }
  held.add(key);
  if (key === keys.Jump || key === "Space" || key === "ArrowUp") jump = true;
  const shortcuts: Record<string, () => void> = {
    Inventory: inventory,
    Journal: journal,
    Map: map,
    Hint: giveHint,
    Interact: interact,
    Pause: pause,
    Flash: () => {if(flash(m.encounters,a))tone(720,.52,.22,"Effects",172);else tone(160,.09)},
    Lantern: () => {
      a.lantern = !a.lantern;
      tone(a.lantern ? 520 : 261);
    },
  };
  for (const k in shortcuts) if (keys[k] === key) shortcuts[k]();
});
window.addEventListener("keyup", (e) => held.delete(e.code));
window.addEventListener("pointerdown", () => start(() => (home ? 0 : p.n)));
window.addEventListener("blur", () => {
  held.clear();
  if (screen === "play") pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && !home) save();
});
function resize() {
  texture.setSize(1280 * prefs.scale, 720 * prefs.scale);
  frame.setTexture("world").setDisplaySize(1280, 720);
}
class Journey extends Phaser.Scene {
  create() {
    scene = this;
    texture = this.textures.createCanvas("world", 1280, 720)!;
    frame = this.add.image(0, 0, "world").setOrigin(0);
    resize();
    lighting(scene, frame, prefs.quality === 2);
    document.body.classList.toggle("still", prefs.motion);
    resetArt();
    main();
  }
  update(_: number, ms: number) {
    let dt = Math.min(0.06, ms / 1000);
    if (screen === "play") {
      while (dt > 0 && screen === "play") {
        let slice = Math.min(dt, 1 / 100);
        t += slice;
        tick(slice);
        dt -= slice;
      }
      if (screen === "play") hud();
    } else if (home || screen === "film") {
      t += dt;
      if (!home && !prefs.motion)
        cam +=
          (Math.max(0, Math.min(width-1280, a.x - 440 + 150 * Math.sin(t * 0.3))) -
            cam) *
          dt *
          1.5;
    } else return;
    texture.context.setTransform(prefs.scale, 0, 0, prefs.scale, 0, 0);
    paint(
      texture.context,
      art,
      home ? 0 : p.n,
      prefs.motion && screen !== "play" ? 0 : t,
      cam,
      m,
      a,
      p.notes,
      p.items.includes(relics[p.n]),
      solved(p),
      home || (ending && art.front.width === 1280),
      prefs.quality,
      trail,
      prefs.motion,
    );
    texture.refresh();
  }
}
new Phaser.Game({
  type: Phaser.AUTO,
  parent: "stage",
  width: 1280,
  height: 720,
  scene: Journey,
  audio: { noAudio: true },
  input: { keyboard: false },
  banner: false,
  render: { antialias: true },
  fps: { target: 60 },
});



