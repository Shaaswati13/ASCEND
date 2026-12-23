import * as T from "three";
import {
  group,
  box,
  cyl,
  mesh,
  glow,
  ring,
  label,
  mat,
  cyan,
  red,
  gold,
  green,
  steel,
  dark,
  rand,
  int,
  pi,
  clamp,
} from "../core/Helpers";
const basalt = 0x493849;
function arch(s, z, color, name, span = 2.72) {
  for (const k of [-1, 1]) {
    box(s, basalt, k * span, 3, z, 1, 6, 1.5);
    box(s, color, k * (span - 0.47), 3, z + 0.77, 0.09, 5.7, 0.05);
  }
  box(s, basalt, 0, 6, z, 2 * span + 2, 1.12, 1.68);
  label(s, name, 0, 6, z + 0.86, 6, color);
  ring(s, color, 0, 2.34, z, 2.36, 0.075);
  glow(s, color, 0, 2.4, z, 6).material.opacity = 0.26;
}
export function ruins(l) {
  const s = l.scene;
  box(s, 0x975c47, 0, -15, -173, 98, 30, 46);
  box(s, 0x9e5841, 0, -15, -288, 98, 30, 104);
  box(s, 0x532c37, 0, -32, -216, 110, 2, 56);
  for (let i = 0; i < 40; i++) {
    const x = rand(-32, 32),
      z = rand(-235, -197);
    cyl(s, basalt, x, -26, z, rand(1, 3), rand(9, 27), 6);
  }
  l.gates = [];
  const build = (x, z, w, d, gate = false) => {
    const b = l.wall(x, z, w, d),
      p = group(s, x, 0, z);
    if (w < d) p.rotation.y = pi / 2;
    const a = Math.max(w, d);
    box(p, basalt, 0, 4, 0, a, 8, 0.76);
    for (const y of [0.44, 3.6, 7.6]) box(p, 0x735467, 0, y, 0, a, 0.41, 0.92);
    for (const k of [-1, 1]) {
      box(p, 0x382943, k * 1.81, 4, 0, 0.61, 8, 0.98);
      box(p, gate ? gold : cyan, k * 1.81, 4, 0, 0.078, 5.7, 1);
    }
    if (gate) {
      box(p, gold, 0, 1.42, 0, a, 0.18, 1.01);
      for (const k of [-1, 1])
        box(
          s,
          gold,
          x + k * (w > d ? 2.6 : 0),
          0.04,
          z + k * (w < d ? 2.6 : 0),
          0.5,
          0.08,
          0.5,
        );
      l.gates.push({ p, b, phase: rand(0, 6) });
    }
  };
  // A spanning tree guarantees a route. Some open passages receive timed slabs.
  const sets = Array.from({ length: 42 }, (_, i) => i),
    edges = [];
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 7; i++) {
      const n = j * 7 + i,
        x = i * 6 - 18,
        z = -153 - j * 6;
      if (i < 6) edges.push([n, n + 1, x + 3, z, 0.91, 6]);
      if (j < 5) edges.push([n, n + 7, x, z - 3, 6, 0.91]);
      if (j === 0 && i !== 3) {
        build(x, -150, 6, 0.91);
        build(x, -186, 6, 0.91);
      }
      if (i === 0) {
        build(-21, z, 0.91, 6);
        build(21, z, 0.91);
      }
    }
  const open = [];
  while (edges.length) {
    const [a, b, ...wall] = edges.splice(int(0, edges.length - 1), 1)[0];
    if (sets[a] === sets[b]) build(...wall);
    else {
      const from = sets[b];
      for (let i = 0; i < 42; i++) if (sets[i] === from) sets[i] = sets[a];
      open.push(wall);
    }
  }
  for (let j = 0; j < 15; j++)
    build(...open.splice(int(0, open.length - 1), 1)[0], true);
  build(0, -150, 6, 0.91, true);
  arch(s, -150, gold, "THE VAULT");
  arch(s, -186, cyan, "EXIT   /   CHASM");
  for (const k of [-1, 1]) {
    box(s, basalt, k * 32, 4, -150, 22, 8, 0.72);
    l.wall(k * 32, -150, 22, 0.9);
    l.wall(k * 5.8, -285, 1, 98);
    l.wall(k * 12, -191, 1, 10);
    box(s, basalt, k * 12, 1, -191, 1, 2, 10);
  }
  l.wall(0, -334, 12, 1);
}
export function doors(l, dt) {
  const p = l.camera.position;
  for (const { p: o, b, phase } of l.gates) {
    const under =
      Math.abs(p.x - b.x) < b.w / 2 + 0.65 &&
      Math.abs(p.z - b.z) < b.d / 2 + 0.65;
    const up = (under && b.open) || Math.sin(l.time * 1.23 + phase) > -0.1;
    o.position.y = clamp(o.position.y + (up ? 1 : -1) * dt * 5, 0, 4.2);
    b.open = o.position.y > 3.25;
  }
}
export function bridge(l) {
  const s = l.scene;
  l.planks = [];
  l.crates = [];
  for (let j = 0; j < 4; j++) {
    const z = -201 - j * 10,
      x = rand(-0.63, 0.63);
    cyl(s, basalt, x, -15, z, 1.3, 28.8, 7);
    const p = group(s, x, 0, z);
    box(p, 0x704657, 0, -0.39, 0, 4.7, 0.78, 8.1);
    for (const k of [-1, 1]) {
      box(p, gold, k * 2.19, 0.01, 0, 0.08, 0.026, 8);
      box(p, cyan, 0, 0.01, k * 3.91, 4.3, 0.026, 0.13);
      for (let i = 0; i < 3; i++)
        box(
          p,
          cyan,
          k * 0.24,
          0.02,
          1 - i * 0.78,
          0.65,
          0.02,
          0.11,
        ).rotation.y = -k * 0.56;
    }

    const pad = ring(
      p,
      gold,
      rand(0.8, 1.37) * (j % 2 ? 1 : -1),
      0.055,
      1.94,
      0.72,
      0.082,
    );
    pad.rotation.x = -pi / 2;
    const gate = l.wall(x, z - 3.62, 10, 0.28),
      bars = group(s, x, 0, z - 3.62);
    for (const k of [-1, 1]) box(bars, steel, k * 2.31, 2, 0, 0.26, 7, 0.36);
    for (let i = 0; i < 9; i++)
      box(bars, red, 0, i * 0.55 - 0.8, 0, 4.64, 0.079, 0.13);
    l.planks.push({ p, velocity: 0, pad, bars, gate, stable: 0 });
  }
  for (const t of l.planks) {
    const { x, z } = t.p.position;
    const p = (t.crate = group(s, x - t.pad.position.x, 0.53, z - 0.8));
    box(p, steel, 0, 0, 0, 1, 1, 1);
    for (const k of [-1, 1])
      for (const y of [-0.44, 0.44]) {
        box(p, cyan, k * 0.45, y, 0, 0.08, 0.1, 1.05);
        box(p, cyan, 0, y, k * 0.47, 1, 0.1, 0.09);
      }
    for (const k of [-1, 1])
      box(p, cyan, 0, 0, k * 0.52, 0.48, 0.48, 0.05).rotation.z = pi / 4;
    box(p, cyan, 0, 0.68, 0, 0.14, 0.44, 0.14);
    l.crates.push(p);
    l.target(
      p,
      "Carry counterweight",
      () => {
        if (l.onPlank(l.camera.position.x, l.camera.position.z) !== t)
          return l.game.hud.message("Land on the slab first");
        l.carry = p;
        l.camera.add(p);
        p.position.set(0.52, -0.38, -1);
        p.scale.setScalar(0.33);
        l.audio.tone(490);
      },
      2,
    );
  }
}
export function balance(l, dt) {
  const pos = l.camera.position;
  for (const t of l.planks) {
    const p = t.p,
      { x, z } = p.position;
    let torque = -1.32;
    if (t.loaded && !t.gate.open) {
      t.stable = Math.abs(p.rotation.x) < 0.119 ? t.stable + dt : 0;
      if (t.stable > 0.36) {
        t.gate.open = true;
        t.pad.material = mat(green);
        l.audio.tone(470, 0.45, 1090);
      }
    }
    if (t.gate.open)
      t.bars.position.y = Math.min(6, t.bars.position.y + dt * 8);
    if (l.onPlank(pos.x, pos.z) === t && pos.y <= l.floor(pos.x, pos.z) + 1.84)
      torque += (pos.z - z) * (l.carry ? 1.6 : 1);
    for (const o of l.crates)
      if (o !== l.carry && l.onPlank(o.position.x, o.position.z) === t)
        torque += (o.position.z - z) * 0.68;
    t.velocity +=
      (torque * (t.gate.open ? 0.55 : 1.06) -
        10 * p.rotation.x -
        4.6 * t.velocity) *
      dt;
    p.rotation.x = clamp(p.rotation.x + t.velocity * dt, -0.4, 0.4);
    if (l.stage === 2 && l.onPlank(pos.x, pos.z) === t) {
      l.status =
        (t.gate.open ? "CLEAR" : t.loaded ? "CENTER YOUR WEIGHT" : "LOAD PAD") +
        " · TILT " +
        Math.round((Math.abs(p.rotation.x) * 180) / pi) +
        "°";
      if (Math.abs(p.rotation.x) > 0.29 && pos.y <= l.floor(pos.x, pos.z) + 1.8)
        pos.z += Math.sign(p.rotation.x) * dt * 3.1;
      if (!t.gate.open) pos.z = Math.max(pos.z, t.gate.z + 0.461);
    }
  }
  for (const o of l.crates)
    if (o !== l.carry)
      o.position.y = l.floor(o.position.x, o.position.z) + 0.53;
}
export function canyon(l) {
  const s = l.scene;
  // Three 3 m lanes with continuous outer guardrails.
  for (const k of [-1, 1]) {
    box(s, gold, 1.5 * k, 0.026, -285, 0.085, 0.044, 98);
    box(s, steel, 4.58 * k, 0.56, -285, 0.24, 1.12, 98);
    box(s, cyan, 4.58 * k, 1.13, -285, 0.24, 0.05, 98);
    l.wall(4.58 * k, -285, 0.24, 98);
  }
  l.lane = 0;
  l.drops = [];
  l.cooldown = 0.2;
  for (let i = 0; i < 2; i++) {
    const p = group(s);
    const rock = mesh(p, new T.DodecahedronGeometry(1.46), 0x4e3034);
    const warn = ring(p, red, 0, 0.07, 0, 1.91, 0.083);
    warn.rotation.x = -pi / 2;
    const halo = glow(p, red, 0, 0.12, 0, 4.2, 1.2);
    p.visible = false;
    l.drops.push({ p, rock, warn, halo });
  }
  arch(s, -326, green, "EXTRACTION", 4.58);
  cyl(s, green, 0, 24, -327, 0.13, 48);
  for (let i = 0; i < 5; i++)
    ring(s, green, 0, 0.06, -326, 2 + i * 0.48).rotation.x = pi / 2;
  for (let i = 0; i < 10; i++)
    for (const k of [-1, 1]) {
      const x = k * 4.86,
        z = -246 - i * 9;
      box(s, basalt, x, 1.5, z, 0.55, 3, 0.55);
      box(s, gold, x, 2.6, z, 0.58, 0.36, 0.58);
    }
}
