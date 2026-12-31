import { levels } from "./levels";
import type { Save } from "./state";
import {width,stone,elevations,tablets,checkpoint} from "./expedition";
import {encounters} from "./encounters";
export {gate,end,stone} from "./expedition";
export const floor=540;
export function terrain(n: number) {
  const route = levels[n].route;
  const ledges = [];
  for (let i = 0; i < route.length; i += 2) {
    const x = route[i],
      h = route[i + 1];
    if (h)
      ledges.push({
        x,
        y: floor - h,
        w: 244,
        ladder: h > 185,
        moving: n === 3 || n === 7,
      });
  }
  for (let i = 0; i < route.length; i += 2) {
    const x = route[i],
      h = route[i + 1];
    if (h >= 140 && h <= 185)
      ledges.push({
        x: x - 190,
        y: floor - 90,
        w: 144,
        ladder: false,
        moving: false,
      });
  }
  const heights=elevations[n];
  for(const [i,x] of tablets.entries()){
    const h=heights[i];
    ledges.push({x,y:floor-h,w:172,ladder:h>185,moving:h<=185&&n>=3})
    if(h>124&&h<=185)ledges.push({x:x-175,y:floor-92,w:120,ladder:false,moving:false})
  }
  const bridges=[
    [3360,3580,5770],[3420,3650,4220,5880,6130],[3380,4060,4280,5780],
    [3550,4200,5740,6090],[3410,3650,3990,6080],[3360,3730,4120,5760,6180],
    [3520,4270,5870,6600],[3330,3660,4280,5980,6560],[3400,4060,4400,5780,6620],
    [3520,3960,4270,5880,6540]
  ][n];
  bridges.forEach((x,i)=>ledges.push({x,y:floor-86-i%2*27,w:143,ladder:false,moving:n>=3&&i%2===0}))
  const relic = [5990, 4130, 5590, 3750, 5600, 5960, 3670, 4130, 6020, 6040][n];
  ledges.push({
    x: relic,
    y: floor - 120,
    w: 136,
    ladder: false,
    moving: false,
  });
  return {
    encounters: encounters(n),
    ledges,
    relic,
    danger: [610, 1420, 1670, 1310, 1640, 1560, 1660, 790, 700, 1460][n],
  };
}
export const spawn = (p: Save) => ({
  x: checkpoint(p.notes,p.n,p.camp),
  y: floor,
  vx: 0,
  vy: 0,
  dir: 1,
  hp: 3,
  hurt: 0,
  land: 0,
  use: 0,
  ground: true,
  grace: 0,
  buffer: 0,
  lantern: false,
  lifted: false,
  glide: false,
  canGlide: false,
  swim: false,
  boat: false,
  climb: false,
  crouch: false,
});
export type Hero = ReturnType<typeof spawn>;
export type Terrain = ReturnType<typeof terrain>;
export const surface = (b: Terrain["ledges"][number], t: number) =>
  b.y + (b.moving ? Math.sin(t * 2) * 19 : 0);
export const flood = (n: number, t: number, drained: boolean) =>
  n === 5 && !drained ? 526 - 45 * Math.sin(t * 0.62) : 552;
export function step(
  a: Hero,
  m: Terrain,
  n: number,
  t: number,
  dt: number,
  dir: number,
  up: boolean,
  down: boolean,
  run: boolean,
  jump: boolean,
  drained = false,
) {
  a.hurt -= dt;
  a.use -= dt;
  a.land -= dt;
  a.glide = false;
  const water = flood(n, t, drained);
  const channel=n===2 && ((a.x>1460&&a.x<1890)||(a.x>5720&&a.x<6070));
  a.boat = n === 2 && ((a.x > 570 && a.x < 1460)||(a.x>3430&&a.x<4470)||(a.x>=6070&&a.x<6260)) && a.y >= 536;
  a.swim =
    (channel || water < 513) && a.y > water - 2;
  a.crouch = down && a.ground && !a.swim;
  const target =
    dir * (a.crouch ? 102 : a.swim ? 169 : run ? 360 : 229) +
    (n === 5 ? Math.sin(t * 3) * 38 : 0);
  a.vx +=
    Math.sign(target - a.vx) * Math.min(Math.abs(target - a.vx), dt * 1900);
  if (dir) a.dir = dir;
  a.x = Math.max(44, Math.min(width-85, a.x + a.vx * dt));
  const ladder = m.ledges.find(
    (b) => b.ladder && Math.abs(b.x - a.x) < 47 && a.y >= b.y - 1,
  );
  a.climb =
    !!ladder && (up || down || (a.climb && !dir)) && !(up && a.y <= ladder!.y);
  if (a.climb) {
    a.lifted = false;
    a.y = Math.min(floor, Math.max(ladder!.y, a.y + (+down - +up) * dt * 192));
    a.vy = 0;
    a.ground = false;
    a.buffer = 0;
    if (a.y === ladder!.y || a.y === floor) a.climb = false;
    return;
  }
  a.grace = a.ground || a.swim ? 0.11 : a.grace - dt;
  a.buffer = jump ? 0.14 : a.buffer - dt;
  if (a.buffer > 0 && a.grace > 0) {
    a.vy = -620;
    a.buffer = a.grace = 0;
    a.ground = false;
  } else if (jump && a.lantern && !a.lifted && !a.swim) {
    a.lifted = true;
    a.buffer = 0;
    a.vy = -665;
  }
  let bottom = a.swim ? water + 42 : floor;
  if (channel) bottom = 594;
  for (const b of m.ledges) {
    const y = surface(b, t);
    if (!down && Math.abs(a.x - b.x) < b.w / 2 && a.y <= y + 2)
      bottom = Math.min(bottom, y);
  }
  // Lift over the furnace and lower gravity in the guardian realm.
  const thermal=n===3 && ((a.x>3650&&a.x<3830)||(a.x>5940&&a.x<6120));
  a.vy += (n===7 && a.x>2900 ? 1080 : thermal && a.vy<0 ? 920 : 1430) * dt;
  if (
    a.canGlide &&
    a.lantern &&
    a.lifted &&
    up &&
    !down &&
    a.vy > 0 &&
    !a.swim
  ) {
    a.glide = true;
    a.vy = Math.min(100, a.vy);
  }
  a.y += a.vy * dt;
  if (a.y >= bottom && a.vy >= 0) {
    a.lifted = false;
    a.glide = false;
    if (!a.ground) a.land = 0.12;
    a.ground = true;
    a.vy = 0;
    a.y = bottom;
  } else a.ground = false;
  if (a.y > bottom && bottom >= floor) a.y = bottom;
  if (
    a.hurt <= 0 &&
    ((Math.abs(a.x - m.danger) < 44 && a.y > 504) ||
      (n === 5 &&
        water < 488 &&
        a.y > 493 &&
        a.x < 2280 &&
        Math.abs(a.x - stone) > 130))
  ) {
    a.hp--;
    a.hurt = n === 5 ? 3 : 1.65;
    a.vy = -340;
    a.ground = false;
    return true;
  }
  return false;
}


