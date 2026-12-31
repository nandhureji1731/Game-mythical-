import {drawEncounters} from "./wildlife";
import {width,gate,end,tablets,camps,accents} from "./expedition";
import { levels } from "./levels";
import type { Flight } from "./flight";
import { drawTrail, skyline, atmosphere, thorns, riverside } from "./sky";
import { floor, surface, flood, type Hero, type Terrain } from "./world";
type C = CanvasRenderingContext2D;
let c: C,
  seed = 1;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const { sin, cos, PI } = Math;
function sheet(w = 1280, h = 720) {
  const a = document.createElement("canvas");
  a.width = w;
  a.height = h;
  c = a.getContext("2d")!;
  return a;
}
function box(
  x: number,
  y: number,
  w: number,
  h: number,
  color: string | CanvasGradient,
) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function oval(
  x: number,
  y: number,
  w: number,
  h: number,
  col: string | CanvasGradient,
  angle = 0,
) {
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, 7);
  c.fill();
}
function path(d: string, col: string) {
  c.fillStyle = col;
  c.fill(new Path2D(d));
}
function line(x: number, y: number, u: number, v: number, col: string, w = 1) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(u, v);
  c.strokeStyle = col;
  c.lineWidth = w;
  c.stroke();
}
function fade(y: number, h: number, ...colors: string[]) {
  const g = c.createLinearGradient(0, y, 0, h);
  colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s));
  return g;
}
function glow(x: number, y: number, r: number, col = "#ffc04d") {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col + "ad");
  g.addColorStop(0.33, col + "45");
  g.addColorStop(1, col + "00");
  box(x - r, y - r, 2 * r, 2 * r, g);
}
function at(x: number, y: number, s: number, draw: () => void, flip = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s * flip, s);
  draw();
  c.restore();
}
function palm(x: number, y: number, h: number, col: string, flip = 1) {
  at(
    x,
    y,
    h / 400,
    () => {
      path("M-24 12 Q45 -149 97 -400 Q63 -135 14 12Z", col);
      for (let j = 1; j < 54; j++) {
        let t = j / 54;
        line(
          95 * t + 13 * t * (1 - t) - 10,
          -400 * t,
          95 * t + 13 * t * (1 - t) + 6,
          -400 * t + 4,
          "#ffd18419",
          2,
        );
      }
      c.translate(95, -397);
      for (let i = 0; i < 13; i++) {
        c.save();
        c.scale(i % 2 ? 1 : -1, 1);
        c.rotate(-1.12 + Math.floor(i / 2) * 0.32 + rand() * 0.26);
        let len = 122 + rand() * 88;
        for (let j = 0; j < 60; j++) {
          let t = j / 60,
            u = len * t,
            v = 120 * t * t - 68 * t,
            w = (6 + sin(PI * t) * 40) * (0.55 + rand() * 0.65);
          line(
            u,
            v,
            u + len / 60 + 1,
            120 * (t + 0.018) ** 2 - 68 * (t + 0.018),
            col,
            4 - t * 3,
          );
          if (rand() > 0.09)
            path(
              `M${u - 3} ${v}q${w * 0.7} ${w * 0.35} ${w * 0.48} ${w}q0 ${-w * 0.52} ${-w * 0.48 + 6} ${-w}Z`,
              col,
            );
          line(u, v, u + w * 0.49, v - w * 0.52, col, 3);
        }
        c.restore();
      }
      for (let i = 0; i < 9; i++)
        oval(rand() * 38 - 19, rand() * 24, 9, 14, col);
    },
    flip,
  );
}
function plant(x: number, y: number, size: number, col: string) {
  at(x, y, size / 80, () => {
    for (let i = 0; i < 16; i++) {
      c.save();
      c.rotate(rand() * 3 - 1.5);
      c.scale(0.3 + rand(), 0.3 + rand());
      path("M0 0 Q-22 -47 9 -85 Q20 -50 0 0", col);
      line(0, 0, 7, -73, "#ffe49414");
      c.restore();
    }
  });
}
const ink = "#081d20";
function roof(y: number, w: number) {
  at(0, y, 1, () => {
    path(
      `M${-w} 0 Q${-w * 0.77} -8 ${-w * 0.48} -76 H${w * 0.48} Q${w * 0.77} -8 ${w} 0L${w - 9} 15H${9 - w}Z`,
      "#361f21",
    );
    for (let i = -w; i < w; i += 5) {
      const x = i * 0.48;
      line(x, -76, i, 0, rand() < 0.4 ? "#793c28" : "#562e26", 5);
      line(x, -76, i, 0, "#ffb65855", 1);
    }
    for (let i = 0; i < 7; i++) {
      let k = w * (1 - i * 0.078);
      line(-k, -i * 11, k, -i * 11, "#21191b99", 2);
    }
    for (const s of [-1, 1]) {
      line(0, -76, s * w * 0.48, -76, "#120f14", 9);
      line(s * w * 0.48, -77, s * w, 0, "#28191a", 9);
      line(s * w * 0.48, -80, s * w, -3, "#ffaa54", 2);
      at(
        s * w * 0.48,
        -76,
        1,
        () => path("M-11 0L0 -30L4 -10L15 1Z", "#24181a"),
        s,
      );
    }
    box(-w, 0, w * 2, 13, "#1b1516");
    box(-w, 1, w * 2, 2, "#b65d2e");
    for (let i = -w; i < w; i += 10) box(i, 6, 5, 10, "#0e1416");
  });
}
function house(x: number, y: number, s: number) {
  at(x, y, s, () => {
    box(-196, -186, 392, 188, fade(-186, 0, "#100f14", "#6d3020", "#231b19"));
    for (let i = -180; i <= 180; i += 45) {
      box(i - 15, -110, 30, 93, "#160f13");
      box(
        i - 12,
        -105,
        24,
        72,
        fade(-105, -33, "#a94316", "#ffbc48", "#e86a19"),
      );
      for (let j = -10; j <= 10; j += 5) box(i + j, -106, 3, 75, "#45211b");
      for (let j = -100; j < -30; j += 18) box(i - 12, j, 25, 3, "#38191a");
      box(i - 6, -183, 12, 44, "#ffab42");
      glow(i, -70, 62, "#ff781c");
    }
    roof(-178, 200);
    roof(-119, 240);
    for (let i = -200; i <= 200; i += 50) {
      box(i - 6, -108, 12, 108, "#171517");
      box(i - 6, -107, 2, 103, "#b45a27");
      for (let k = 0; k < 4; k++)
        box(i - 14 + k * 2, -107 + k * 5, 28 - k * 4, 4, "#201616");
      if (i % 100 === 0) {
        line(i + 19, -107, i + 19, -77, "#211312", 2);
        oval(i + 19, -76, 5, 9, "#ffed8a");
        glow(i + 19, -75, 38);
      }
    }
    box(-220, -8, 440, 15, "#151719");
    for (let i = 0; i < 8; i++) {
      box(-61 - i * 5, i * 6, 122 + i * 10, 6, "#2e2321");
      box(-61 - i * 5, i * 6, 122 + i * 10, 1, "#d98440");
    }
    path("M-111 -102L0 -208L111 -102Z", "#180f12");
    for (let i = -66; i < 70; i += 8)
      box(i, -121, 4, -63 + Math.abs(i) * 0.87, "#a64c24");
    for (const d of [-1, 1]) {
      line(0, -209, d * 116, -101, "#160f16", 16);
      line(0, -213, d * 116, -105, "#ffaf4e", 3);
    }
    box(-45, -104, 90, 96, "#231214");
    box(-30, -94, 60, 84, fade(-94, -10, "#823414", "#ff971e", "#ffdf66"));
    box(-1, -96, 5, 88, "#532518");
    glow(0, -30, 89, "#ff9323");
  });
}
function keep(x: number, y: number, s: number, col: string) {
  at(
    x,
    y,
    s,
    () => {
      for (let j = -5; j <= 5; j++) {
        let h = 170 + 45 * cos(j * 1.2);
        for (let k = 0; k < h; k += 14) {
          box(j * 34, -k, 35, 15, col);
          box(j * 34, -k, 33, 12, rand() < 0.5 ? "#ffcd8120" : "#00000024");
        }
        box(j * 34, -h, 21, -21, col);
        box(j * 34 + 7, -h + 24, 6, 33, "#ffbd62");
      }
    },
    1,
  );
}
function boat(x: number, y: number, s: number) {
  at(x, y, s, () => {
    path(
      "M-140 -54Q-107 -9 -64 -16L83 -16Q118 -20 146 -45Q129 -6 87 0L-95 0Q-128 -11 -140 -54",
      ink,
    );
    line(-98, -13, 106, -14, "#cd7937", 3);
    line(76, -15, 76, -68, ink, 4);
    oval(76, -60, 5, 8, "#fff595");
    glow(76, -60, 45);
  });
}
function rock(x: number, y: number, w: number, h: number, col: string) {
  at(x, y, 1, () => {
    c.scale(w, h);
    path("M-.56 .8L-.48 .17L-.27 0L.33 .03L.51 .2L.48 .85L.2 1L-.34 .96Z", col);
    path("M-.48 .17L-.27 0L.33 .03L.51 .2L.19 .12L-.38 .23Z", "#ffdc9140");
  });
}
export function landscape(n: number, title: boolean) {
  seed = 7354 + n;
  const [sky, warm, sun, dark] = levels[n].colors;
  const bg = sheet(2680),
    sx = title ? 741 : 630;
  box(0, 0, 2680, 720, fade(0, 493, sky, warm, sun));
  glow(sx, 288, 328, sun);
  oval(sx, 283, 65, 65, sun);
  skyline(c, n, sx, title);
  for (let i = 0; i < 145; i++) {
    let x = rand() * 2680,
      y = rand() * 310;
    for (let j = 0; j < 7; j++)
      oval(
        x + rand() * 144,
        y + rand() * 15,
        rand() * 110,
        rand() * 6,
        "#ffe9ae0b",
      );
  }
  for (let j = 0; j < 5; j++) {
    c.globalAlpha = 0.18 + j * 0.112;
    for (let x = 0; x < 2680; x += 2) {
      const y =
        338 +
        j * 33 +
        42 * sin(x * 0.011 + j) +
        23 * cos(x * 0.021 + j) +
        9 * sin(x * 0.056) +
        rand() * 5;
      box(x, y, 2, 540 - y, dark);
      if (j > 1) oval(x, y - rand() * 9, 3, rand() * 14, dark);
    }
    c.globalAlpha = 1;
    box(
      0,
      340 + j * 33,
      2680,
      100,
      fade(340 + j * 33, 440 + j * 33, sun + "00", sun + "4d"),
    );
  }
  for (let i = 0; i < 12; i++)
    at(sx + rand() * 359 - 174, 115 + rand() * 118, 0.35 + rand() * 0.6, () =>
      path("M-15 -7Q-6 -7 0 0Q7 -10 17 -9Q5 -5 0 4Z", dark),
    );
  const forest = sheet(4300);
  for (let i = 0; i < (title?44:72); i++) {
    let x = rand() * 4300;
    if ((title && x > 500 && x < 901) || n === 4 || n >= 8) continue;
    palm(x, 505, 78 + rand() * 290, dark, rand() > 0.5 ? 1 : -1);
  }
  if (title) {
    palm(1220, 485, 435, ink, -1);
    palm(1200, 480, 383, ink, 1);
    palm(932, 484, 293, ink, -1);
    rock(1140, 441, 608, 100, ink);
    house(1103, 438, 0.81);
    for (let i = 0; i < 30; i++)
      plant(879 + rand() * 153, 485, rand() * 52, ink);
    boat(658, 486, 0.58);
  } else {
    for (let x = 0; x < 4300; x += n === 0 ? 615 : n === 3 ? 714 : 398) {
      if ([0, 2, 3, 5].includes(n))
        house(
          x + (n === 0 ? 263 : 230),
          497,
          n === 2
            ? 0.36 + rand() * 0.26
            : n === 3
              ? 1.21
              : n === 0
                ? x === 0
                  ? 1.16
                  : 0.86
                : 0.56 + rand() * 0.51,
        );
      if (n === 4)
        for (let j = 0; j < 10; j++)
          at(x + rand() * 410, 512, rand() * 2.2 + 0.2, () =>
            path("M-66 0L-25 -144L-7 -195L8 -213L57 0Z", dark),
          );
      if (n === 9 || n === 8)
        at(x + 168, 279, n === 9 ? 1.23 : 0.82, () => {
          for (let i = 0; i < 24; i++) {
            c.rotate(PI / 12);
            box(-8, -178, 16, 33, "#795234");
            line(0, -152, 0, -49, "#ae8036", 2);
          }
          for (const j of [44, 51, 119, 144, 154]) {
            c.beginPath();
            c.arc(0, 0, j, 0, PI * 2);
            c.strokeStyle = "#c19254";
            c.lineWidth = 5;
            c.stroke();
          }
          glow(0, 0, 182, sun);
          path("M0 -55L28 0L0 55L-28 0Z", sun);
        });
      if ([6, 8, 9].includes(n)) keep(x, 515, 1.4, dark);
      if ([1, 7].includes(n)) {
        at(x, 530, 1, () =>
          path("M-130 0Q12 -102 -72 -560H57Q-20 -131 138 0Z", dark),
        );
        for (let i = 0; i < 22; i++)
          plant(x + rand() * 320 - 160, 100, 148, dark);
      }
      if ([4, 8, 9].includes(n))
        for (let i = 0; i < 20; i++)
          rock(x + i * 22, -110, 90, 110 + rand() * 257, dark);
      if (n === 2) boat(x + 130, 510, 0.7);
    }
  }
  for (let i = 0; i < 100; i++) plant(rand() * 4300, 508, rand() * 38, ink);
  for (let i = 0; i < 8; i++) {
    c.save();
    c.transform(1, 0, -0.41, 1, 300 + rand() * 1660, 0);
    box(
      0,
      0,
      12 + rand() * 68,
      507,
      fade(0, 507, sun + "00", sun + "14", sun + "00"),
    );
    c.restore();
  }
  if(!title)landmarks(n);
  const front = sheet(title ? 1280 : width);
  if (title) {
    palm(163, 563, 493, ink, 1);
    palm(30, 520, 566, ink, 1);
    for (let i = 0; i < 53; i++) {
      let x = rand() * 870;
      rock(x, 574 + x * 0.039 + rand() * 51, 184, 210, ink);
    }
    for (let i = 0; i < 83; i++) {
      let x = rand() * 790;
      plant(x, 607, rand() * 139, rand() < 0.4 ? "#103936" : ink);
    }
    for (let i = 0; i < 28; i++)
      plant(1120 + rand() * 250, 737, rand() * 185, ink);
    for (let i = 0; i < 38; i++) plant(rand() * 540, rand() * 62, 130, ink);
    rock(839, 574, 222, 156, "#0a1a1a");
  } else {
    for (let x = 0; x < width+60; x += 47) {
      if (n === 2 && ((x>560&&x<1890)||(x>3430&&x<4470)||(x>5720&&x<6260))) continue;
      rock(x, 538, 99, 217, ink);
      const h = 26 + rand() * 28;
      rock(x, 537, 55 + rand() * 14, h, dark);
      for (let i = 0; i < 15; i++)
        line(
          x + rand() * 40 - 22,
          545 + rand() * h * 0.62,
          x + rand() * 20 - 10,
          552 + rand() * h * 0.48,
          "#07181833",
        );
      plant(x, 546, rand() * 32, dark);
      plant(x, 714, rand() * 133, ink);
    }
    for (let x = 40; x < width; x += 340) {
      if (n === 0 || n === 3 || n >= 8) {
        box(x, 0, 35, 540, fade(0, 540, "#130f17", "#442824", "#180f14"));
        for (let j = 0; j < 260; j++)
          box(x + rand() * 34, rand() * 508, 1, rand() * 50, "#ffb65b18");
        for (let j = 0; j < 8; j++)
          box(x - 24 + j * 3, j * 13, 84 - j * 6, 11, ink);
        box(x - 9, 504, 54, 34, ink);
        for (const y of [105, 113, 484, 492]) {
          box(x - 5, y, 45, 6, "#271614");
          box(x - 5, y, 45, 1.5, "#d6974b");
          for (let j = 0; j < 5; j++)
            oval(x + 2 + j * 8, y + 3, 1.5, 1.5, "#e8b971");
        }
        for (const d of [-1, 1])
          at(
            x + 18,
            34,
            1,
            () => {
              path("M0 0H155Q70 6 14 102L0 106Z", "#171a19");
              c.strokeStyle = "#ac703b";
              c.lineWidth = 2;
              c.stroke(
                new Path2D(
                  "M19 76Q59 12 117 5M24 51Q18 23 41 20Q62 17 53 31Q45 42 37 32",
                ),
              );
              for (let j = 0; j < 9; j++) {
                const u = 32 + 16 * j,
                  v = 40 + 43 * sin(j * 0.19);
                line(u, v, u + 16, 40 + 43 * sin((j + 1) * 0.19), "#704621", 2);
                oval(u, v + 7, 4, 9, j % 2 ? "#ef9d2c" : "#c54b1e", -0.2);
              }
            },
            d,
          );
        at(x + 188, 120, 0.86, () => {
          line(0, -88, 0, 17, "#482619", 2);
          path("M-21 22L0 6L21 22L12 52L0 64L-12 52Z", "#733312");
          path("M-15 23L0 15L15 23L9 48L0 56L-9 48Z", "#ffad36");
          path("M-6 23H6L4 48L0 53L-4 48Z", "#fff6ad");
          line(0, 63, 0, 86, "#d17b31", 3);
          glow(0, 32, 80);
        });
      } else if (n === 4) {
        for (let k = 0; k < 6; k++)
          at(x + rand() * 93, 542, rand() * 1.5 + 0.35, () => {
            c.rotate(rand() - 0.5);
            path("M-14 0L-8 -72L0 -100L9 -72L16 0Z", "#28688c");
            path("M0 -100L9 -72L15 0L-2 -63Z", "#8deadd");
            glow(0, -64, 45, "#37ffea");
          });
      } else if (n === 6) {
        keep(x - 80, 539, 0.69, ink);
      } else palm(x, 537, 358 + rand() * 226, ink, rand() > 0.5 ? 1 : -1);
      plant(x, 540, 74, ink);
    }
    if (n === 0 || n === 3 || n >= 8) roofAtTop();
    if (n === 0)
      for (const x of [1370, 1750, 2110])
        for (let i = 0; i < 3; i++)
          at(x + rand() * 65, 540 - i * 44, 1, () => {
            box(-36, -46, 72, 46, "#3d2517");
            for (let j = 0; j < 7; j++) box(j * 10 - 36, -46, 8, 45, "#693e25");
            line(-36, -46, 34, -3, "#291b19", 6);
            line(-36, -45, 35, -45, "#bb7746", 3);
          });
    if (n === 5 || n === 2)
      for (let x = 610; x < 1460; x += 110) {
        box(x, 557, 15, 176, "#241816");
        line(x - 5, 571, x + 111, 658, "#301911", 7);
        if (n === 5 && x !== 1050) rock(x, 534, 111, 17, "#774129");
      }
    if (n === 6) {
      box(1060, 0, 640, 339, ink);
      for (let i = 0; i < 13; i++)
        rock(1075 + i * 49, 257, 74, 89 + rand() * 56, "#291f26");
    }
    if (n === 1 || n === 7)
      for (let i = 0; i < 70; i++) {
        let x = rand() * width,
          y = 480 + rand() * 60;
        oval(x, y, 7, 3, "#7affde");
        glow(x, y, 22, "#5bffbe");
      }
  }
  const grain = sheet(256, 256);
  for (let i = 0; i < 26000; i++)
    box(
      rand() * 256,
      rand() * 256,
      1,
      1,
      rand() > 0.5 ? "#ffefbc0d" : "#04132111",
    );
  return { bg, forest, front, grain };
}
function roofAtTop() {
  box(0, 0, width, 35, ink);
  for (let i = 0; i < width; i += 17) box(i, 33, 8, 13, ink);
}
function arjun(a: Hero, x: number, y: number, t: number, size: number) {
  const fast = Math.abs(a.vx) > 250,
    stride = sin(t * (fast ? 15 : 10)),
    walk = Math.abs(a.vx) > 20;
  const swing =
    a.climb || a.swim ? sin(t * 9) : !a.ground ? 0.6 : walk ? stride : 0;
  const bend = a.crouch ? 17 : a.land > 0 ? 7 : 0;
  at(
    x,
    y,
    size,
    () => {
      if (a.hurt > 0 && sin(t * 28) > 0) c.globalAlpha = 0.5;
      c.translate(0, bend + (walk ? Math.abs(swing) * -3 : sin(t * 3)));
      if (a.swim) c.rotate(0.45);
      function leg(d: number) {
        const k = swing * d * 13;
        const u = k + bend * 0.68,
          v = -19 - (k > 0 ? k * 0.6 : 0) - bend * 0.45;
        const foot = k * 1.65,
          f = -bend - (k > 0 ? k * 0.7 : 0);
        line(0, -39, u, v, d === 1 ? "#3a3832" : "#191f21", 13);
        line(u, v, foot, f - 5, "#23272a", 10);
        at(foot, f, 1, () =>
          path("M-6 -14L5 -14L6 -6Q14 -6 14 0H-7Z", "#160f11"),
        );
      }
      leg(-1);
      leg(1);
      c.translate(0, -38);
      c.rotate(a.hurt > 1.3 ? -0.33 : a.crouch ? 0.55 : fast ? 0.18 : 0.03);
      path("M-14 2L-12 -31Q-8 -39 8 -35L15 -23L10 4Z", "#b66c31");
      path("M-12 -31L-4 -36L9 -34L13 -26L6 -14L-3 -4Z", "#e6b460");
      path("M-15 3L12 4L12 -3L-15 -4Z", "#33211b");
      const tail = fast ? 56 : 39;
      const wave = sin(t * 8) * 4;
      path(
        `M-7 -37 Q-23 ${-42 + wave} ${-tail} ${-29 - wave} l10 1 -4 7 Q-22 ${-35 + wave} -8 -32Z`,
        "#c83915",
      );
      path("M-8 -40L6 -42L11 -32Q-5 -27 -13 -34Z", "#f05819");
      path(
        "M-8 -38L-9 -51L10 -53L11 -46L15 -42L11 -41L9 -35L0 -35Z",
        "#c98243",
      );
      path(
        "M-11 -37Q-19 -47 -12 -55L-16 -54Q-14 -64 1 -61Q10 -64 14 -54L9 -50L2 -51L-1 -44L-5 -46L-6 -38Z",
        "#191519",
      );
      line(9, -46, 11, -46, ink, 2);
      path("M-13 -54Q-6 -65 8 -59Q-4 -60 -13 -54", "#f3af57");
      line(7, -49, 11, -50, "#643212", 1.6);
      line(9, -40, 12, -40, "#76331d");
      path("M-11 -28L-8 -20L3 -23L3 -30Z", "#ffe09a");
      line(7, -33, -15, -9, "#3b241e", 5);
      path("M-25 -19L-8 -17L-7 -1L-24 0Z", "#60321f");
      path("M-25 -19L-7 -17L-9 -9L-25 -11Z", "#91512b");
      box(-18, -13, 3, 5, "#ffcf65");
      const hand = a.use > 0 ? 39 : a.lantern ? 27 : 6 - swing * 15,
        h = a.climb ? -45 + swing * 14 : a.use > 0 ? -27 : a.lantern ? -14 : -1;
      line(-4, -27, hand * 0.35 - 5, -13, "#85552e", 11);
      line(hand * 0.35 - 5, -13, hand, h, "#db9147", 7);
      if (a.lantern) {
        at(hand, h, 1, () => {
          path("M-8 8L0 1L8 8L6 23H-6Z", ink);
          box(-4, 9, 8, 11, "#fffacd");
          glow(0, 14, 56);
          glow(0, 14, 76);
          box(-4, 9, 8, 11, "#fffad3");
          line(-6, 21, 6, 21, "#70330d", 2);
        });
      }
    },
    a.dir,
  );
}
function marker(x: number, y: number, t: number, col: string) {
  at(x, y + sin(t * 3) * 5, 1, () => {
    glow(0, 0, 38, col);
    c.rotate(PI / 4);
    c.strokeStyle = col;
    c.lineWidth = 2;
    c.strokeRect(-9, -9, 18, 18);
    box(-4, -4, 8, 8, col);
  });
}
export function paint(
  ctx: C,
  art: ReturnType<typeof landscape>,
  n: number,
  t: number,
  cam: number,
  m: Terrain,
  a: Hero,
  notes: string[],
  taken: boolean,
  solved: boolean,
  title: boolean,
  q: number,
  trail: Flight,
  still: boolean,
) {
  c = ctx;
  const l = levels[n],
    light = l.colors[2],
    base = title ? 493 : 510;
  c.drawImage(art.bg, -cam * 0.2, 0);
  atmosphere(c, n, still ? 0 : t, cam, title, q);
  c.drawImage(art.forest, -cam * 0.45 + sin(t) * 1.4, 0);
  if (!title) riverside(c, n, still ? 0 : t, cam);
  box(0, base, 1280, 720 - base, fade(base, 720, l.colors[3], ink));
  c.globalAlpha = 0.64;
  for (let i = 0; i < 720 - base; i += q === 0 ? 6 : 3) {
    const d = sin(i * 0.71 + t * 2) * (2 + i * 0.042) + sin(i * 0.25 - t) * 4;
    c.drawImage(
      c.canvas,
      0,
      ((base - i - 3) * c.canvas.width) / 1280,
      c.canvas.width,
      (3 * c.canvas.width) / 1280,
      d,
      base + i,
      1280,
      q === 0 ? 6 : 3,
    );
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 310; i++) {
    const x = (i * 431) % 1280,
      y = (i * 77) % 223;
    line(
      x,
      base + y,
      x + 18 + sin(i + t) * 17,
      base + y,
      Math.abs(x - 740 + cam * 0.2) < 92 && i % 3 === 0
        ? "#ffe791aa"
        : "#ffeaa437",
      1,
    );
  }
  if (!title && (n === 1 || n === 4 || n === 7))
    for (let i = 0; i < 35; i++) {
      let x = 812+Math.round(cam*.45/1200)*1200 - cam * 0.45 + i * 2;
      line(x, 0, x, 507, "#9fffff29", 2);
      let y = (t * 355 + i * 89) % 509;
      line(x, y, x, y + 33, "#d3fffc6e", 2);
      glow(x, 502, 39, "#aaffe9");
    }
  for (let i = 0; i < 10; i++)
    oval(
      ((i * 391 + t * 13) % 1830) - 270,
      432 + sin(i + t * 0.34) * 43,
      275,
      26,
      "#fff8d809",
    );
  if(!title){
    const progress=Math.min(1,cam/6400);
    box(0,0,1280,540,fade(0,540,accents[n]+Math.round(10+progress*46).toString(16).padStart(2,"0"),"#0d1a2644"));
  }
  c.drawImage(art.front, -cam, 0);
  if (title) {
    arjun(
      {
        ...a,
        lantern: true,
        dir: 1,
        vx: 0,
        ground: true,
        swim: false,
        hurt: 0,
      },
      832,
      575,
      t,
      1.64,
    );
  } else {
    c.save();
    c.translate(-cam, 0);
    for (const b of m.ledges) {
      if (b.x < cam - 150 || b.x > cam + 1430) continue;
      const y = surface(b, t);
      if (b.ladder) {
        for (const d of [-21, 21]) line(b.x + d, y, b.x + d, 540, "#532719", 8);
        for (let k = y; k < 540; k += 19)
          line(b.x - 26, k, b.x + 26, k, "#e9ac5d", 5);
      }
      at(b.x, y, 1, () => {
        const r = b.w / 2;
        rock(0, 0, b.w, 30, "#24181c");
        box(-r, 0, b.w, 12, fade(0, 12, "#af713d", "#552f24"));
        for (let u = -r + 8; u < r; u += 22) {
          line(u, 1, u - 4, 12, "#1e1819", 2);
          oval(u + 4, 5, 1.6, 1.6, "#ffd681");
        }
        line(-r, 0, r, 0, b.moving ? "#99ffdc" : "#ffc568", 3);
        for (const d of [-1, 1])
          at(d * (r - 21), 12, 1, () => {
            path("M-18 0H20L9 9L0 23L-10 8Z", "#452a20");
            path("M-6 3L0 13L6 3Z", b.moving ? "#73ffe5" : "#ffbe60");
            if (b.moving) glow(0, 7, 34, "#62ffcf");
          });
      });
    }
    for (let i = 0; i < l.clues.length; i++) {
      const x = l.route[i * 2],
        b = m.ledges.find((b) => b.x === x),
        y = b ? surface(b, t) : 540;
      rock(x, y - 46, 55, 46, "#33312e");
      box(x - 15, y - 43, 30, 19, "#e4bc77");
      for (let j = 0; j < 4; j++)
        line(x - 11, y - 39 + j * 4, x + 10, y - 39 + j * 4, "#86522a");
      if (!notes.includes(l.clues[i])) marker(x, y - 83, t, "#ffdf78");
    }
    if (!taken) {
      at(m.relic, 399, 1, () =>
        path("M-9 -12H9L5 -6Q17 7 7 17H-7Q-17 7 -5 -6Z", "#ffad48"),
      );
      glow(m.relic, 396, 24);
    }
    for(const camp of camps)at(camp, 540, 0.7, () => {
      path("M-24 0L-7 -14L-5 -67L-32 -85H32L5 -67L7 -14L24 0Z", "#6d381d");
      path("M0 -83Q-22 -89 3 -125Q0 -107 10 -103Q19 -84 0 -83", "#fff79e");
      glow(0, -96, 85);
    });
    thorns(c, m.danger, still ? 0 : t, n);
    at(gate, 538, 0.4, () => {
      keep(-10, 0, 0.73, ink);
      roof(-134, 180);
    });
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.arc(gate, 472, 17 + i * 9, 0, 7);
      c.strokeStyle = solved ? "#65ffcf" : "#eabc55";
      c.lineWidth = 3;
      c.stroke();
    }
    if (!solved) marker(gate, 407, t, "#ffdf78");
    if (n === 7) {
      glow(gate-90, 400, 108, "#72ffdc");
      at(gate-90, 401 + sin(t) * 8, 1, () => {
        path(
          "M0 68Q-22 35 -25 0L-44 -54L-8 -27L0 -45L9 -26L44 -54L25 0Q20 38 0 68",
          "#114042",
        );
        for (const d of [-1, 1]) oval(d * 12, 0, 9, 3, "#fffac2", -d * 0.45);
      });
    }
    at(end, 540, 1, () => {
      box(-56, -166, 112, 166, ink);
      box(
        -43,
        -154,
        86,
        154,
        solved ? fade(-154, 0, light, "#fffce7") : "#38251e",
      );
      roof(-164, 98);
      if (solved) {
        glow(0, -75, 160);
        c.globalCompositeOperation = "screen";
        for (let i = 0; i < 20; i++) {
          const u = still ? i / 20 : (t * 0.36 + i * 0.05) % 1;
          oval(sin(i * 49 + u) * 57, -180 * u, 1.8, 5, "#fffac7");
        }
      }
    });
    tablets.forEach((x,i)=>m.encounters.tabletY[i]=surface(m.ledges.find(b=>b.x===x)!,t));
    drawEncounters(c,m.encounters,cam,t,notes);
    if(n===3)for(const x of [3740,6030]){
      for(let j=0;j<27;j++){
        const age=(j*.317+(still?0:t*.68))%1;
        oval(x+76*sin(j*43+age*2),539-age*320,2,7,"#ffe386a8");
      }
    }
    if (a.boat) boat(a.x, 551, 0.69);
    if (n === 9) {
      at(end, 450 + sin(t) * 6, 1, () => {
        glow(0, 0, 150);
        path("M0 -65L36 -12L0 53L-36 -12Z", "#e88d29");
        path("M0 -65L36 -12L-12 0Z", "#ffffa3");
        path("M0 53L-12 0L36 -12Z", "#fff276");
      });
    }
    oval(a.x, a.ground ? a.y : 540, a.ground ? 29 : 19, 5, "#00000059");
    drawTrail(c, trail, a, t, still, q);
    arjun(a, a.x, a.y, t, 1.15);
    if (n === 2 || n === 5) {
      let y = flood(n, t, solved);
      box(
        n === 2 ? 1450 : 0,
        y,
        n === 2 ? 452 : width,
        250,
        fade(y, 708, "#439ba995", "#062832"),
      );
      if(n===2)box(5715,y,357,250,fade(y,708,"#439ba995","#062832"));
      line(0, y, width, y, "#baefff94", 2);
    }
    c.restore();
    if (n === 4 || n === 1 || n >= 8) {
      const x = a.x - cam + a.dir * 27;
      const g = c.createRadialGradient(
        x,
        a.y - 55,
        30,
        x,
        a.y - 55,
        a.lantern ? 430 : 155,
      );
      g.addColorStop(0, "#060e2000");
      g.addColorStop(1, a.lantern ? "#06052262" : "#05091a99");
      box(0, 0, 1280, 720, g);
    }
  }
  if (
    !title &&
    (n === 1 || n === 6) &&
    (!a.lantern || Math.abs(a.x - m.relic) > 190)
  ) {
    at(m.relic - cam, 534, 1, () => {
      for (let j = 0; j < 5; j++) rock(-62 + j * 27, -176, 89, 189, ink);
      glow(0, -81, 52, "#36ccb5");
    });
  }
  if (n === 5 && !title) {
    if (!still && t % 9 < 0.1 && q > 0) box(0, 0, 1280, 720, "#fff3");
    for (let i = 0; i < 155 + q * 140; i++) {
      let x = (i * 177 - ((t * 340) % 1280) + 1280) % 1280,
        y = (i * 137 + t * 920) % 720;
      line(x, y, x - 9, y + 24, "#dffaff69");
    }
  }
  if (!title)
    for (let j = 0; j < 11; j++)
      at(((j * 307 - cam * 1.13 + 8700) % 1450) - 60, 745, 1, () => {
        c.rotate(sin(t * 1.5 + j) * 0.075);
        for (let k = 0; k < 6; k++) {
          c.rotate(0.36);
          path("M0 0Q-44 -90 -107 -115Q-42 -104 0 0", "#041717");
        }
      });
  for (let i = 0; i < 42 + q * 37; i++) {
    let x = (i * 357 + sin(t * 0.5 + i) * 31 - cam * 0.74 + 6400) % 1280,
      y = 195 + ((i * 163) % 531) + cos(i + t) * 18;
    c.globalAlpha = 0.54 + 0.44 * sin(i + t * 2);
    oval(x, y, 1 + (i % 3) * 0.45, 1.6, "#fff292");
    if (i % 3 === 0) glow(x, y, 12);
  }
  c.globalAlpha = 1;
  if (q > 0) {
    c.fillStyle = c.createPattern(art.grain, "repeat")!;
    c.fillRect(0, 0, 1280, 720);
  }
  box(
    0,
    0,
    1280,
    720,
    fade(0, 720, "#01121566", "#03151c00", "#03131800", "#011015aa"),
  );
}


// Midground landmarks are painted once, behind the playable ledges.
// At 45 percent parallax these centres correspond to the two later districts.
function landmarks(n:number){
 const metal=accents[n];
 for(const district of [1,2]){
  const center=district===1?2120:3340;
  at(center,508,1,()=>{
   const last=district===2;
   box(-600,-490,1200,490,fade(-490,0,metal+"00",last?"#130d30a6":"#04233185"));
   if(n===0){
     box(-565,-385,1130,385,"#321f1bf2");
     for(let i=-8;i<=8;i++){
       const x=i*65;
       box(x,-359,58,349,fade(-359,0,"#24181a","#6a3c23","#201519"));
       if(last){
         box(x+6,-289,45,195,"#24141b");
         for(let k=0;k<8;k++)for(let j=0;j<3;j++)at(x+14+j*14,-277+k*23,1,()=>path("M-6 0L0 -11L6 0L0 10Z","#ffaf4a"));
         glow(x+29,-213,90);
       }else{
         for(let j=0;j<4;j++)at(x+28,-50-j*69,.77+rand()*.24,()=>{
           path("M-24 0Q-34 -31 -13 -47L-18 -61L19 -61L12 -47Q35 -31 24 0Z","#a4592d");
           box(-18,-53,36,4,metal);oval(0,-61,18,4,"#3f261e");
           line(-23,-26,22,-26,"#eeaa54",3)
         });
       }
     }
     for(let j=0;j<5;j++)box(-570,-45-j*69,1140,9,"#211615");
     roof(-381,605)
   }else if(n===1||n===7){
     for(let i=-4;i<=4;i++)at(i*130,-3,.86+rand()*.37,()=>{
       path("M-85 0Q25 -115 -46 -550H19Q-5 -132 88 0Z",n===1?"#0d302a":"#231739");
       for(let j=0;j<7;j++){
         const x=rand()*110-55,y=-490+rand()*322;
         line(x,-520,x,y,"#0b2020",2);glow(x,y,42,metal);
         for(let k=0;k<5;k++)oval(x+Math.cos(k*1.25)*7,y+Math.sin(k*1.25)*7,4,8,metal,k*1.25)
       }
       if(last||n===7){
         at(0,-236,.9+rand()*.65,()=>{
           path("M0 84L-43 23L-65 -58L-21 -39L0 -67L21 -39L65 -58L43 23Z",n===7?"#553463":"#285944");
           for(const d of [-1,1]){oval(21*d,-4,13,4,metal,-d*.46);line(d*37,16,d*8,56,metal,2)}
           glow(0,0,59,metal)
         })
       }
     })
   }else if(n===2){
     box(-600,-148,1200,148,fade(-148,0,"#65c6c0","#174057"));
     if(!last)for(let i=0;i<20;i++){
       line(-585,-i*7,570,-i*7,"#ffcd9177",2);line(-550+i*56,-143,-950+i*92,0,"#633529",4)
     }
     else for(let i=-2;i<=2;i++){
       const x=i*227;
       boat(x,-58,.86);
       line(x,-60,x,-321,ink,5);
       at(x,-70,1,()=>path("M6 -236Q112 -139 92 -17L6 -28Z",i%2?"#f0b15c":"#e68745"));
       line(x-86,-58,x,-284,ink,1)
     }
   }else if(n===3||n===8||n===9){
     for(let i=-2;i<=2;i++)at(i*239,-213,i===0&&last?1.36:.75,()=>{
       for(let k=0;k<32;k++){
         c.rotate(PI/16);
         box(-13,-160,26,45,"#48262a");box(-10,-154,20,25,metal);
         line(0,-126,0,-50,"#713a22",6);
         line(0,-126,0,-50,metal,1)
       }
       for(const r of [49,57,126,131]){c.beginPath();c.arc(0,0,r,0,7);c.strokeStyle=metal;c.lineWidth=3;c.stroke()}
       glow(0,0,144,metal);
       if(n===3)path("M0 42C-62 13 -11 -24 -17 -70Q54 3 0 42",ivoryLight);
       if(n===8)path("M-41 0L0 -42L41 0L0 42Z","#1e5856");
       if(n===9)for(let j=0;j<8;j++){c.rotate(PI/4);oval(0,-29,9,24,"#fff6ab")}
     })
     for(let i=0;i<44;i++){
       const x=rand()*1130-565,y=-480+rand()*245;
       line(x,-530,x,y,"#342020",1.4);
       oval(x,y,5,12,metal);glow(x,y,34,metal)
     }
   }else if(n===4){
     for(let i=-24;i<=24;i++)at(i*24,0,.53+rand()*.91,()=>{
       const h=120+125*(1+cos(i*.4))
       box(-9,-h,18,h,fade(-h,0,metal,"#513678","#0e152c"));oval(0,-h,9,5,"#201331");
       if(!last)at(0,-h,1,()=>path("M-9 0L0 -54L9 0Z","#79e9ec"));
       glow(0,-h,40,"#4de3ff")
     })
   }else if(n===5){
     for(let i=-3;i<=3;i++)at(i*181,-6,1,()=>{
       box(-92,-296,184,66,"#392a33");
       path("M-92 0V-247H92V0H70V-128C70 -241 -70 -241 -70 -128V0Z","#232334");
       if(i%2)box(-29,-296,58,296,fade(-296,0,"#81bbccbb","#baeeeebb","#447d9033"));
       if(last)line(-81,-316,54,-381,"#152735",13)
     })
   }else{
     for(let i=-3;i<=3;i++)at(i*178,0,1,()=>{
       keep(-20,0,1.22,"#281e2a");
       line(0,-236,0,-442,ink,6);
       path("M0 -439L-110 -418L-78 -395L-122 -368L0 -377Z",last?"#933623":"#274a50");
       oval(-39,-404,15,15,metal);
       if(!last)for(let k=0;k<15;k++){
         c.strokeStyle="#302c34";c.lineWidth=5;c.beginPath();c.ellipse(44,-467+k*19,k%2?9:4,14,0,0,7);c.stroke()
       }
     })
   }
  })
 }
}
const ivoryLight="#ffedac"

