import * as T from "three";
import {
  box,
  cyl,
  group,
  label,
  ring,
  glow,
  mat,
  white,
  dark,
  steel,
  cyan,
  gold,
  red,
  green,
  pi,
  int,
  rand,
} from "../core/Helpers";
const dirs = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];
const rotate = (m) => (m >> 1) | ((m & 1) << 3);
export class Manifold {
  constructor(l) {
    this.l = l;
    const p = (this.root = group(l.scene, -9, 0, 0.44));
    l.wall(-9, 0.7, 9, 1);
    box(p, dark, 0, 2.32, 0, 9, 4.54, 0.34);
    p.scale.setScalar(0.68);
    p.position.y = 0.28;
    label(p, "01   /   OXYGEN DISTRIBUTION", 0, 4.35, 0.2, 4.8);
    const flip = int(0, 1),
      id = (i) => (flip ? (3 - Math.floor(i / 5)) * 5 + (i % 5) : i);
    this.entry = id(5);
    this.reg = id(12);
    const solution = (this.solution = Array(20).fill(0));
    const link = (a, b) => {
      a = id(a);
      b = id(b);
      const d = [-5, 1, 5, -1].indexOf(b - a);
      solution[a] |= 1 << d;
      solution[b] |= 1 << ((d + 2) % 4);
    };
    const chain = (path) => path.slice(1).forEach((b, i) => link(path[i], b));
    chain(int(0, 1) ? [5, 6, 11, 12] : [5, 10, 11, 12]);
    chain(int(0, 1) ? [12, 7, 8, 3, 4] : [12, 13, 8, 3, 4]);
    if (solution[id(13)]) chain([13, 18, 19]);
    else chain([8, 13, 18, 19]);
    solution[this.entry] |= 8;
    solution[4] |= 2;
    solution[19] |= 2;
    const spare = solution.map((m, i) => (m ? -1 : i)).filter((i) => i >= 0);
    const draw = () => spare.splice(int(0, spare.length - 1), 1)[0];
    const broken = [draw(), draw(), draw()],
      cross = draw();
    const y = (i) => 3.59 - Math.floor(i / 5) * 0.91;
    this.tiles = solution.map((m, i) => {
      const base = group(p, ((i % 5) - 2) * 0.91, y(i), 0.31);
      box(base, 0x26364b, 0, 0, 0, 0.87, 0.87, 0.2);
      if (broken.includes(i)) {
        for (const k of [-1, 1])
          box(base, red, 0, 0, 0.13, 0.065, 0.78, 0.04).rotation.z =
            (k * pi) / 4;
        return { mask: 0, base };
      }
      const o = group(base, 0, 0, 0.24),
        arms = [];
      let mask = m || (cross === i ? 15 : [3, 5, 7][int(0, 2)]);
      for (let d = 0; d < 4; d++)
        if (mask & (1 << d)) {
          const a = group(o);
          a.rotation.z = (-d * pi) / 2;
          const pipe = cyl(a, white, 0, 0.22, 0, 0.119, 0.46);
          cyl(a, steel, 0, 0.35, 0, 0.155, 0.069);
          const stripe = box(a, cyan, 0, 0.2, 0.124, 0.047, 0.21, 0.015);
          arms.push({ pipe, stripe });
        }
      cyl(o, steel, 0, 0, 0, 0.16, 0.29).rotation.x = pi / 2;
      if (i === this.reg) {
        ring(o, gold, 0, 0, 0.16, 0.214, 0.038);
        label(base, "REG", 0, 0, 0.42, 1.23, gold);
      }
      let turns = int(1, 3);
      if (i === this.entry)
        while (mask & 8) {
          mask = rotate(mask);
          o.rotation.z += pi / 2;
        }
      else
        while (turns--) {
          mask = rotate(mask);
          o.rotation.z += pi / 2;
        }
      const tile = { base, o, mask, arms, angle: o.rotation.z };
      l.target(
        base,
        i === this.reg ? "Turn pressure regulator" : "Rotate O₂ pipe",
        () => {
          if (tile.angle !== o.rotation.z) return;
          tile.angle += pi / 2;
          tile.mask = rotate(tile.mask);
          this.dirty = true;
          l.audio.tone(360, 0.14, 145, "triangle");
        },
        0,
      );
      return tile;
    });
    for (const [i, k, s] of [
      [this.entry, -1, "LOX INTAKE"],
      [4, 1, "CREW CABIN"],
      [19, 1, "COCKPIT"],
    ]) {
      const pipe = cyl(
        p,
        k < 0 ? cyan : steel,
        k * 2.66,
        y(i),
        0.55,
        0.12,
        0.78,
      );
      pipe.rotation.z = pi / 2;
      label(p, s, k * 3.53, y(i) + 0.28, 0.84, 1.85, k < 0 ? cyan : "#e6faff");
      if (k > 0) this.tiles[i].feed = pipe;
      else cyl(p, steel, -3.32, y(i), 0.46, 0.34, 1.1);
    }
    const dial = group(p, 3.47, 2.25, 0.49);
    cyl(dial, dark, 0, 0, 0, 0.75, 0.12).rotation.x = pi / 2;
    ring(dial, steel, 0, 0, 0.11, 0.73);
    for (let i = 0; i <= 10; i++) {
      const tick = group(dial);
      tick.rotation.z = 2.2 - i * 0.44;
      box(tick, i === 10 ? green : white, 0, 0.57, 0.13, 0.032, 0.14, 0.04);
    }
    label(dial, "0", -0.49, -0.45, 0.21, 0.69);
    label(dial, "100", 0.49, -0.45, 0.21, 0.69);
    this.needle = group(dial);
    box(this.needle, gold, 0, 0.24, 0.17, 0.045, 0.56, 0.04);
    this.readout = label(dial, "100% NOMINAL", 0, -0.32, 0.2, 1.4, green);
    this.mist = Array.from({ length: 42 }, () =>
      glow(p, "#ecffff", 0, 0, 0, 0.32),
    );
    this.hiss = 0;
    this.pressure = 0;
    this.check();
  }
  check() {
    // Traverse reciprocal ports. A second pass cuts the regulator to detect bypasses.
    const walk = (cut) => {
      const seen = new Set(),
        queue = [],
        leaks = [],
        feeds = new Set();
      if (this.tiles[this.entry].mask & 8) queue.push(this.entry);
      else leaks.push([-2.28, this.tiles[this.entry].base.position.y, 1, 0]);
      for (const i of queue) {
        if (i === cut || seen.has(i)) continue;
        seen.add(i);
        const t = this.tiles[i];
        dirs.forEach(([dx, dy], d) => {
          if (!(t.mask & (1 << d))) return;
          if (i === this.entry && d === 3) return;
          if ((i === 4 || i === 19) && d === 1) {
            feeds.add(i);
            return;
          }
          const j = i + dx + 5 * dy;
          if (
            (i % 5) + dx >= 0 &&
            (i % 5) + dx < 5 &&
            this.tiles[j]?.mask & (1 << ((d + 2) % 4))
          )
            queue.push(j);
          else
            leaks.push([
              t.base.position.x + dx * 0.4,
              t.base.position.y - dy * 0.4,
              dx,
              -dy,
            ]);
        });
      }
      return { seen, feeds, leaks };
    };
    const { seen, feeds, leaks } = walk(-1),
      bypass = walk(this.reg).feeds;
    this.leaks = leaks;
    this.dirty = false;
    this.tiles.forEach((t, i) => {
      t.on = seen.has(i);
      for (const a of t.arms || []) {
        a.pipe.material = mat(t.on ? 0x128cb1 : white);
        a.stripe.visible = t.on;
      }
      if (t.feed)
        t.feed.material = mat(feeds.has(i) && !bypass.has(i) ? green : steel);
    });
    this.valid =
      seen.has(this.reg) && !bypass.size && feeds.size === 2 && !leaks.length;
    this.target = this.valid
      ? 100
      : Math.min(
          94,
          seen.size * 4 +
            (seen.has(this.reg) ? 18 : 0) +
            (feeds.size - bypass.size) * 17,
        );
    this.readout.visible = this.valid;
    this.info =
      leaks.length +
      (leaks.length === 1 ? " leak · " : " leaks · ") +
      (feeds.size - bypass.size) +
      "/2 feeds" +
      (bypass.size ? " · REG bypass" : "");
    if (this.valid && this.l.stage === 0) this.l.finishTask(0);
  }
  update(dt) {
    const l = this.l;
    let moving = false;
    for (const t of this.tiles)
      if (t.o) {
        t.o.rotation.z = Math.min(t.angle, t.o.rotation.z + dt * 10);
        moving ||= t.o.rotation.z < t.angle;
        if (t.on)
          for (const a of t.arms)
            a.stripe.position.y = 0.13 + 0.18 * ((l.time * 2) % 1);
      }
    if (this.dirty && !moving) this.check();
    this.pressure += (this.target - this.pressure) * (1 - Math.exp(-9 * dt));
    this.needle.rotation.z = 2.2 - this.pressure * 0.044;
    if (l.stage === 0)
      l.status = Math.floor(this.pressure) + "% · " + this.info;
    const active = l.stage === 0 && this.leaks.length > 0;
    this.mist.forEach((o, i) => {
      o.visible = !!active;
      if (!active) return;
      const [x, y, dx, dy] = this.leaks[i % this.leaks.length],
        u = (l.time * 1.9 + i * 0.173) % 1;
      o.position.set(
        x + dx * u * 0.46 + Math.sin(i) * u * 0.13,
        y + dy * u * 0.46 + u * u * 0.22,
        0.54 + u * 0.35,
      );
      o.material.opacity = 0.28 * (1 - u);
    });
    if (active && (this.hiss -= dt) <= 0) {
      this.hiss = 0.39;
      const c = l.audio.ctx;
      if (!c || !l.audio.enabled) return;
      if (!this.noise) {
        this.noise = c.createBuffer(
          1,
          Math.floor(c.sampleRate * 0.45),
          c.sampleRate,
        );
        const a = this.noise.getChannelData(0);
        for (let i = 0; i < a.length; i++) a[i] = rand(-1, 1);
      }
      const n = c.createBufferSource(),
        g = c.createGain(),
        f = c.createBiquadFilter();
      n.buffer = this.noise;
      f.type = "highpass";
      f.frequency.value = 4100;
      g.gain.value =
        0.012 / (1 + l.camera.position.distanceTo(this.root.position) * 0.22);
      n.connect(f).connect(g).connect(c.destination);
      n.start();
    }
  }
}
