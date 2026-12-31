import type { Flight } from "./flight";
import type { Hero } from "./world";

type Brush = CanvasRenderingContext2D;
const { sin, cos, PI } = Math;
const plume = new Path2D(
  "M-7 15Q-22 -7 8 -28Q19 -14 12 -5L6 -2L12 -3Q12 5 4 8L8 8Q5 14 -7 15Z",
);
const body = new Path2D(
  "M-18 5Q-4 -5 5 -11Q10 -21 19 -12L21 -4Q13 -6 10 6Q2 14 -14 9L-42 19L-46 13Z",
);
const bill = new Path2D(
  "M16 -13L23 -20Q36 -20 35 -13Q44 -11 45 -2Q33 -9 20 -5Z",
);
const wing = new Path2D(
  "M5 4Q-9 -22 -37 -27L-24 -19L-44 -23L-28 -13L-46 -16L-24 -5L-37 -6Q-13 11 5 4",
);
const spark = new Path2D("M0 -10 Q1 -1 7 0Q1 1 0 10Q-1 1 -7 0Q-1 -1 0 -10");
const cache = new Map<string, HTMLCanvasElement>();
function halo(c: Brush, x: number, y: number, r: number, color: string) {
  let tile = cache.get(color);
  if (!tile) {
    tile = document.createElement("canvas");
    tile.width = tile.height = 192;
    const brush = tile.getContext("2d")!;
    const g = brush.createRadialGradient(96, 96, 0, 96, 96, 96);
    g.addColorStop(0, color + "e0");
    g.addColorStop(0.27, color + "58");
    g.addColorStop(1, color + "00");
    brush.fillStyle = g;
    brush.fillRect(0, 0, 192, 192);
    cache.set(color, tile);
  }
  c.drawImage(tile, x - r, y - r, r * 2, r * 2);
}
function bird(
  c: Brush,
  x: number,
  y: number,
  t: number,
  size: number,
  dir: number,
) {
  c.save();
  c.translate(x, y);
  c.scale(dir * size, size);
  c.rotate(0.085 * sin(t * 4));
  halo(c, 0, 0, 85, "#3de7cb");
  c.fillStyle = "#061d29";
  c.fill(body);
  c.fillStyle = "#fff2b3";
  c.fill(
    new Path2D("M5 -10Q3 -1 12 2L7 9Q-7 5 0 -7ZM-37 10L-34 16L-29 14L-32 8Z"),
  );
  c.fillStyle = "#ffac31";
  c.fill(bill);
  c.fillStyle = "#fff7b8";
  c.fillRect(12, -12, 3, 3);
  c.save();
  c.scale(1, 0.35 + sin(t * 8) * 0.97);
  c.fillStyle = "#073646";
  c.fill(wing);
  c.strokeStyle = "#85fff1";
  c.lineWidth = 1.4;
  c.stroke(wing);
  c.fillStyle = "#ffde81";
  c.fill(
    new Path2D(
      "M-26 -20L-21 -17L-25 -15L-18 -11L-21 -9L-16 -5L-21 -6L-30 -11L-25 -12L-34 -18Z",
    ),
  );
  c.restore();
  c.restore();
}

// A guide circles the closest missing feather, then follows the explorer.
export function drawTrail(
  c: Brush,
  f: Flight,
  a: Hero,
  time: number,
  still: boolean,
  quality: number,
) {
  const t = still ? 0 : time;
  let nearest: Flight["feathers"][number] | undefined;
  for (const item of f.feathers) {
    if (item.found) continue;
    if (!nearest || Math.abs(item.x - a.x) < Math.abs(nearest.x - a.x))
      nearest = item;
    if (Math.abs(item.x - a.x) > 940) continue;
    c.save();
    c.translate(item.x, item.y + sin(t * 2.6 + item.x) * 6);
    halo(c, 0, 0, 64 + 8 * cos(t * 3), "#25ffe3");
    c.rotate(0.38 + sin(t * 2) * 0.2);
    c.fillStyle = "#07353f";
    c.fill(plume);
    c.strokeStyle = "#adfffa";
    c.lineWidth = 2;
    c.stroke(plume);
    c.fillStyle = "#5cffe2";
    c.fill(new Path2D("M-8 12Q-18 -6 7 -25Q-2 -7 -8 12"));
    c.strokeStyle = "#ffed9e";
    c.stroke(new Path2D("M-12 24Q0 5 5 -16"));
    c.translate(12, -21);
    c.fillStyle = "#fffde9";
    c.fill(spark);
    c.restore();
  }
  const x = nearest ? nearest.x - 68 + cos(t * 1.4) * 32 : a.x - a.dir * 79;
  const y = Math.max(
    80,
    (nearest ? nearest.y - 43 : a.y - 145) + sin(t * 2.8) * 12,
  );
  if (Math.abs(x - a.x) < 900) bird(c, x, y, t, 0.75, nearest ? 1 : a.dir);
  if (still) return;
  if (a.lifted) {
    c.save();
    c.globalCompositeOperation = "lighter";
    for (const d of [-1, 1]) {
      c.save();
      c.translate(a.x, a.y - 45);
      c.scale(d * (a.glide ? 2.25 : 1.38), 1.1);
      c.rotate(a.glide ? -0.2 + 0.07 * sin(t * 5) : 0.5 + a.vy * 0.0008);
      c.fillStyle = "#4dfbea42";
      c.fill(wing);
      c.strokeStyle = "#c2fff8ac";
      c.stroke(wing);
      c.restore();
    }
    c.restore();
  }
  function scatter(x: number, y: number, age: number, up: boolean) {
    if (age < 0 || age > 1) return;
    c.save();
    c.globalAlpha = 1 - age;
    halo(c, x, y, 110 * (1 - age), "#79ffe0");
    for (let i = 0; i < 12 + quality * 9; i++) {
      const angle = i * 2.39996,
        r = (35 + (i % 7) * 14) * Math.sqrt(age);
      c.save();
      c.translate(
        x + r * cos(angle),
        y + r * sin(angle) * (up ? 0.34 : 1) + age * (up ? 33 : -52),
      );
      c.scale(0.26 + (i % 4) * 0.16, 0.54);
      c.rotate(angle + age);
      c.fillStyle = i % 2 ? "#feeba0" : "#8bfff3";
      c.fill(spark);
      c.restore();
    }
    c.restore();
  }
  scatter(f.px, f.py, time - f.flash, false);
  scatter(f.lx, f.ly, (time - f.leap) * 1.55, true);
}

// Rendered into the scenery cache once per chapter.
export function skyline(c: Brush, n: number, sx: number, title: boolean) {
  c.save();
  const night = [1, 4, 7, 8, 9].includes(n);
  if (night) {
    for (let i = 1; i < 325; i++) {
      const x = (i * 417.59) % 1710,
        y = (i * i * 31.83) % 308;
      c.fillStyle = i % 3 ? "#fffbe583" : "#adfffb8c";
      c.fillRect(x, y, (i % 2) + 1, 1.4);
      if (i % 16 === 0) halo(c, x, y, 12, "#80feff");
    }
  }
  c.translate(sx, 283);
  c.globalCompositeOperation = "screen";
  for (let j = 0; j < 56; j++) {
    c.rotate(PI / 28);
    const length = 140 + 109 * (1 + sin(j * 39.38));
    const g = c.createLinearGradient(0, -65, 0, -length);
    g.addColorStop(0, night ? "#91eeff43" : "#ffbd5648");
    g.addColorStop(1, "#ffffe000");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(-length * 0.05, -length);
    c.lineTo(length * 0.036, -length);
    c.fill();
  }
  if (n === 3 || n >= 7) {
    c.strokeStyle = "#ffe7a89a";
    c.lineWidth = 1.25;
    for (const r of [83, 91, 125, 130, 182]) {
      c.beginPath();
      c.arc(0, 0, r, 0, PI * 2);
      c.stroke();
    }
    for (let i = 0; i < 24; i++) {
      c.rotate(PI / 12);
      c.stroke(new Path2D("M0 -92Q-25 -115 0 -173Q25 -115 0 -92L0 -157"));
    }
  }
  if (title || !night) halo(c, 0, 0, 156, "#ffce72");
  c.restore();
}

export function atmosphere(
  c: Brush,
  n: number,
  t: number,
  cam: number,
  title: boolean,
  q: number,
) {
  c.save();
  if (n === 5 && q && t % 9 < 0.17 && t > 0) {
    const strike = 280 + ((Math.floor(t / 9) * 377) % 780);
    c.save();
    c.translate(strike, 0);
    c.strokeStyle = "#e6fcff";
    c.shadowColor = "#7cdfff";
    c.shadowBlur = 22;
    c.lineWidth = 3;
    c.stroke(
      new Path2D(
        "M0 0L74 81L62 117L135 189L118 196L209 348M74 81L15 117L-7 167L-60 191M135 189L184 190L248 255",
      ),
    );
    c.restore();
  }
  if ([1, 4, 7, 8].includes(n) && q) {
    c.save();
    c.globalCompositeOperation = "screen";
    for (let j = 0; j < 3; j++) {
      const grad = c.createLinearGradient(0, 12, 0, 330);
      grad.addColorStop(0, "#153e7200");
      grad.addColorStop(0.62, j === 1 ? "#a171ed22" : "#18ffc62c");
      grad.addColorStop(1, "#14e2ff00");
      c.fillStyle = grad;
      c.beginPath();
      c.moveTo(0, 0);
      for (let x = 0; x <= 1300; x += 14) {
        const u = x + cam * 0.21;
        c.lineTo(
          x,
          191 +
            j * 39 +
            sin(u * 0.008 + t * 0.41 + j) * 47 +
            cos(u * 0.017 + t * 0.25) * 24,
        );
      }
      c.lineTo(1300, 0);
      c.fill();
    }
    c.restore();
  }
  if (n === 0 || n === 3 || n === 9) {
    // Hand-blown festival lamps receding into the valley.
    for (let i = 0; i < 12 + q * 6; i++) {
      const x =
        ((i * 147.8 + 1680 - cam * 0.32 + sin(i + t * 0.4) * 15) % 1530) - 90;
      const y = 515 - ((i * 89 + t * (6 + (i % 4))) % 560);
      if (title && x < 540) continue;
      c.save();
      c.translate(x, y);
      const s = 0.22 + (i % 6) * 0.097;
      c.scale(s, s);
      c.rotate(sin(i + t) * 0.14);
      halo(c, 0, 0, 62, "#ff8331");
      c.fillStyle = "#ff9741";
      c.fill(new Path2D("M-10 11Q-19 -13 -11 -20Q0 -25 11 -20Q19 -13 10 11Z"));
      c.fillStyle = "#ffed94";
      c.fill(new Path2D("M-7 10L-5 -19H5L7 10Z"));
      c.fillStyle = "#74371d";
      c.fillRect(-10, 10, 20, 3);
      c.restore();
    }
  }
  if (q > 0) {
    c.globalCompositeOperation = "screen";
    for (let i = 0; i < 5; i++) {
      const x = ((i * 333 + 1790 - cam * 0.6 + t * 17) % 1710) - 240;
      c.save();
      c.globalAlpha = 0.23;
      c.translate(x, 443 + 25 * sin(i + t * 0.45));
      c.scale(4.8, 0.43);
      halo(c, 0, 0, 101, n === 7 ? "#f0befa" : "#b2dfda");
      c.restore();
    }
  }
  c.restore();
}

export function riverside(c: Brush, n: number, t: number, cam: number) {
  c.save();
  c.translate(-cam * 0.55, 0);
  if (n === 2 || n === 6) {
    for (const x of [275, 1180, 1790]) {
      c.save();
      c.translate(x, 508);
      c.strokeStyle = "#12232b";
      c.lineWidth = 8;
      c.stroke(new Path2D("M-30 12L0 -169L28 12M-36 0H42"));
      c.translate(0, -161);
      c.rotate(0.13 * sin(t * 0.61 + x));
      c.stroke(new Path2D("M-115 79L166 -72"));
      c.strokeStyle = "#162532ad";
      c.lineWidth = 1.8;
      c.stroke(
        new Path2D(
          "M-113 79L0 -44L166 -72L38 119L256 110ZM-113 79L-113 122M-102 72L-102 118M-92 66L-92 111",
        ),
      );
      for (let i = 0; i <= 18; i++) {
        const d = i / 18;
        c.beginPath();
        c.moveTo(166, -72);
        c.lineTo(38 + 218 * d, 119 - 9 * d);
        c.stroke();
        c.beginPath();
        c.moveTo(166 - 128 * d, -72 + 191 * d);
        c.quadraticCurveTo(
          166 - 18 * d,
          -72 + 231 * d,
          166 + 90 * d,
          -72 + 182 * d,
        );
        c.stroke();
      }
      c.fillStyle = "#151e24";
      for (let i = 0; i < 3; i++) c.fillRect(-119 + 10 * i, 107 - i * 6, 9, 17);
      halo(c, 0, 0, 45, "#ffac32");
      c.restore();
    }
  }
  if (n === 1 || n === 4 || n === 7) {
    for (let j = 0; j < 39; j++) {
      const x = (j * 577) % 2210;
      if (x < cam * 0.55 - 40 || x > cam * 0.55 + 1320) continue;
      const y = 510 - ((j * 23) % 52);
      c.save();
      c.translate(x, y);
      c.scale(0.48 + (j % 6) * 0.09, 0.48 + (j % 6) * 0.09);
      halo(c, 0, 0, 54 + 9 * sin(t * 2 + j), n === 7 ? "#ff6ee8" : "#4affa8");
      c.rotate(Math.sin(t + j) * 0.1);
      for (let k = 0; k < 7; k++) {
        c.rotate((PI * 2) / 7);
        c.fillStyle = n === 7 ? "#efb3faac" : "#88ffeabb";
        c.fill(new Path2D("M0 0Q-8 -9 0 -23Q8 -9 0 0"));
      }
      c.fillStyle = "#fff5c3";
      c.fill(spark);
      c.restore();
    }
  }
  c.restore();
}

export function thorns(c: Brush, x: number, t: number, n: number) {
  c.save();
  c.translate(x, 541);
  const water = n === 2 || n === 5;
  halo(c, 0, -15, 73, "#ff4722");
  for (let i = -3; i < 4; i++) {
    c.save();
    c.translate(i * 13, 0);
    c.scale(i % 2 === 0 ? 1 : -1, 0.87 + 0.12 * sin(i + t * 4));
    c.fillStyle = "#581f21";
    const thorn = new Path2D(
      water
        ? "M-10 0Q-6 -32 16 -44Q5 -25 10 0Z"
        : "M-12 0Q6 -11 -6 -44Q14 -27 8 -18L15 -24Q14 -11 8 0Z",
    );
    c.fill(thorn);
    c.strokeStyle = "#ff9470";
    c.lineWidth = 1.4;
    c.stroke(thorn);
    c.fillStyle = "#fa572a";
    c.fill(new Path2D("M-4 -3L2 -25L5 -6Z"));
    c.restore();
  }
  c.restore();
}
