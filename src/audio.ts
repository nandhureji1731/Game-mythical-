export const mix = { Master: 65, Music: 44, Ambient: 50, Effects: 72 };
let ac: AudioContext, noise: AudioBuffer, master: GainNode;
const bus = {} as Record<string, GainNode>;
export function volume() {
  if (!ac) return;
  master.gain.value = mix.Master / 100;
  for (const key of ["Music", "Ambient", "Effects"] as const)
    bus[key].gain.value = mix[key] / 100;
}
export function start(scene: () => number) {
  if (ac) {
    void ac.resume();
    return;
  }
  ac = new AudioContext();
  master = ac.createGain();
  master.connect(ac.destination);
  for (const k of ["Music", "Ambient", "Effects"]) {
    bus[k] = ac.createGain();
    bus[k].connect(master);
  }
  noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  volume();
  let beat = 0;
  setInterval(() => {
    let n = scene(),
      i = beat++ % 16;
    const root = [147, 131, 165, 174, 110, 123, 147, 196, 110, 165][n];
    if (i % 4 === 0) tone(root / 2, 3, 0.09, "Music");
    if (i % 5 !== 4)
      tone(
        root *
          [
            1, 1.125, 1.5, 2, 1.875, 1.5, 1.25, 1, 1.5, 1.875, 2, 2.25, 2, 1.5,
            1.25, 1.125,
          ][i],
        1.7,
        0.082,
        "Music",
      );
    if (i % 3 === 0)
      hiss(
        n === 5 ? 2700 : n === 2 ? 830 : 320 + 150 * Math.sin(beat),
        3,
        n === 5 ? 0.18 : 0.084,
      );
    if (i === 0 && n === 5) hiss(91, 3, 0.82);
    if (n === 7) tone(root * 2.01, 2, 0.034, "Ambient");
    if ((n === 1 || n === 0) && i % 7 === 1)
      tone(1670, 0.19, 0.035, "Ambient", 2210);
  }, 555);
}
export function tone(
  f: number,
  len = 0.32,
  v = 0.16,
  group = "Effects",
  end = f,
) {
  if (!ac) return;
  const o = ac.createOscillator(),
    g = ac.createGain(),
    t = ac.currentTime;
  o.frequency.value = f;
  o.frequency.exponentialRampToValueAtTime(end, t + len);
  g.gain.value = 0;
  g.gain.linearRampToValueAtTime(v, t + 0.025);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(bus[group]);
  o.start();
  o.stop(t + len);
}
export function hiss(f: number, len: number, v: number, group = "Ambient") {
  if (!ac) return;
  const s = ac.createBufferSource(),
    g = ac.createGain(),
    filter = ac.createBiquadFilter(),
    t = ac.currentTime;
  s.buffer = noise;
  filter.frequency.value = f;
  g.gain.value = 0;
  g.gain.linearRampToValueAtTime(v, t + len * 0.26);
  g.gain.linearRampToValueAtTime(0, t + len);
  s.connect(filter).connect(g).connect(bus[group]);
  s.start();
  s.stop(t + len);
}
export function chord() {
  [330, 495, 660, 825].forEach((f, i) => setTimeout(() => tone(f, 1), i * 107));
}
