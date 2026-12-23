import * as T from "three";
import {
  box,
  group,
  put,
  cyl,
  ring,
  light,
  glow,
  label,
  stars,
  cyan,
  gold,
  red,
  dark,
  steel,
  white,
  pi,
  rand,
  V,
} from "../core/Helpers";
export function build(l) {
  const scene = l.scene,
    p = group(scene);
  scene.background = new T.Color(0x010617);
  scene.fog = new T.FogExp2(0x0a1426, 0.026);
  scene.add(new T.HemisphereLight(0xc5e3ff, 0x6378af, 1.25));
  put(scene, new T.DirectionalLight(0xddeeff, 1.45), 3, 8, 4);
  stars(scene);
  l.alarm = light(scene, red, 0, 3, 2, 25);
  l.work = light(scene, cyan, 0, 3, 0, 14);
  l.doors = [];
  l.steam = [];
  function solid(x, z, w, d) {
    box(p, dark, x, 2.5, z, w, 5, d);
    l.wall(x, z, w, d);
    const n = Math.round(Math.max(w, d) / 2);
    for (let i = 0; i < n; i++) {
      const panel = group(
        p,
        x + (w > d ? w * ((i + 0.5) / n - 0.5) : 0),
        0,
        z + (w > d ? 0 : d * ((i + 0.5) / n - 0.5)),
      );
      if (d > w) panel.rotation.y = pi / 2;
      const a = Math.max(w, d) / n;
      box(panel, steel, 0, 2.5, 0, a - 0.04, 4.5, 0.32);
      box(panel, 0x273950, 0, 2.2, 0, a - 0.2, 2.85, 0.38);
      box(panel, dark, 0, 1.15, 0, a - 0.21, 0.52, 0.41);
      box(panel, white, 0, 3.95, 0, a - 0.18, 0.36, 0.39);
      box(panel, cyan, 0, 0.34, 0, a - 0.14, 0.036, 0.4);
      for (let j = 0; j < 4; j++)
        box(panel, steel, 0, 1 + j * 0.1, 0, a * 0.55, 0.046, 0.44);
    }
  }
  function room(x, z, w, d, name, accent) {
    l.rooms.push([x, z, w, d, name]);
    box(p, dark, x, -0.14, z, w, 0.24, d);
    box(p, dark, x, 5, z, w, 0.2, d);
    for (let i = -w / 2 + 1; i < w / 2; i += 2)
      for (let j = -d / 2 + 1; j < d / 2; j += 2) {
        box(
          p,
          (i + j) % 4 ? 0x303f53 : 0x29384c,
          x + i,
          -0.052,
          z + j,
          1.965,
          0.1,
          1.965,
        );
        box(p, 0x263344, x + i, 4.89, z + j, 1.95, 0.1, 1.95);
      }
    for (const k of [-1, 1]) {
      box(p, accent, x + k * (w / 2 - 0.68), 0.008, z, 0.055, 0.01, d - 0.6);
      box(p, dark, x + k * w * 0.25, 4.7, z, 0.64, 0.33, d);
      for (let i = -d / 2 + 1; i < d / 2; i += 2)
        box(p, accent, x + k * w * 0.25, 4.52, z + i, 0.21, 0.04, 1.65);
      for (let j = -d / 2 + 1; j < d / 2; j += 4) {
        if (
          (x === 0 && w === 6 && Math.abs(z + j) === 5) ||
          (x !== 0 && k * x < 0 && j === 0)
        )
          continue;
        const a = x + k * (w / 2 - 0.34);
        box(p, steel, a, 2.6, z + j, 0.34, 4.8, 0.38);
        box(p, dark, a - k * 0.45, 4.3, z + j, 0.38, 1.95, 0.4).rotation.z =
          k * 0.83;
        box(p, accent, a - k * 0.18, 2.6, z + j, 0.04, 1.6, 0.18);
        l.wall(a, z + j, 0.35, 0.4);
      }
    }
  }
  function door(x, z, yaw, name, color) {
    const frame = group(p, x, 0, z);
    frame.rotation.y = yaw;
    const leaf = group(scene, x, 0, z);
    leaf.rotation.y = yaw;
    for (const k of [-1, 1]) {
      box(frame, steel, k * 1.56, 1.8, 0, 0.28, 3.6, 0.68);
      box(frame, color, k * 1.44, 1.8, 0, 0.08, 2.8, 0.71);
      box(leaf, steel, k * 0.72, 1.7, 0, 1.42, 3.4, 0.2);
      box(leaf, dark, k * 0.72, 1.7, 0, 1.16, 2.98, 0.24);
      box(leaf, color, k * 0.19, 1.7, 0, 0.044, 1.1, 0.26);
      const sign = group(frame);
      if (k < 0) sign.rotation.y = pi;
      label(
        sign,
        k === 1 ? name : "CENTRAL HUB",
        0,
        3.83,
        0.41,
        3.6,
        k === 1 ? color : cyan,
      );
    }
    box(frame, dark, 0, 4.2, 0, 3.4, 1.6, 0.74);
    box(frame, color, 0, 3.43, 0, 2.85, 0.06, 0.76);
    l.doors.push({ leaf, b: l.wall(x, z, yaw ? 0.26 : 3, yaw ? 3 : 0.26) });
  }
  room(0, 0, 6, 20, "HUB", cyan);
  room(0, -15, 12, 10, "COCKPIT", gold);
  solid(0, 10, 6, 0.26);
  for (const k of [-1, 1]) {
    solid(k * 6, -15, 0.26, 10);
    solid(k * 3.75, -10, 4.5, 0.26);
    solid(k * 15, 0, 0.26, 20);
    for (const z of [0, 10]) solid(k * 9, z, 12, 0.26);
    for (const z of [-8.25, 8.25, 0]) solid(k * 3, z, 0.26, z === 0 ? 7 : 3.5);
  }
  solid(-9, -10, 12, 0.26);
  for (const [x, z, name, color] of [
    [-9, 5, "LIFE SUPPORT", cyan],
    [9, 5, "POWER BAY", gold],
    [-9, -5, "OBSERVATORY", red],
    [9, -5, "AVIONICS", cyan],
  ]) {
    room(x, z, 12, 10, name, color);
    door(x / 3, z, (-Math.sign(x) * pi) / 2, name, color);
  }
  door(0, -10, 0, "COCKPIT", gold);
  for (const [x, z] of [
    [0, -20],
    [9, -10],
  ]) {
    l.wall(x, z, 12, 0.3);
    for (let i = -2; i <= 2; i++)
      if (i !== 0) box(p, dark, x + i * 2.75, 2.5, z, 0.17, 5, 0.4);
    for (const y of [0.36, 4.65]) box(p, steel, x, y, z, 12, 0.72, 0.55);
    box(p, cyan, x, 0.75, z, 12, 0.04, 0.58);
  }
  for (const k of [-1, 1]) {
    box(p, white, k * 1.56, 0.005, 0, 0.065, 0.01, 19);
    for (let i = -9; i < 10; i += 2)
      box(p, gold, k * 1.36, 0.01, i, 0.1, 0.01, 0.58);
    for (let i = -8; i <= 8; i += 4) {
      box(p, red, k * 2.5, 3.7, i, 0.12, 0.26, 0.5);
      glow(scene, red, k * 2.37, 3.7, i, 1.5);
    }
    for (let i = 0; i < 24; i++)
      l.steam.push(glow(scene, "#a3ceee", k * 2.3, rand(0, 3), k * 2, 1));
  }
  label(p, "A S C E N D", 0, 2.75, 9.72, 4).rotation.y = pi;
  // Batch repeated structural panels into one draw call per finish.
  p.updateMatrixWorld(true);
  const batches = new Map();
  p.traverse((o) => {
    if (!o.isMesh || o.geometry.type !== "BoxGeometry") return;
    if (!batches.has(o.material)) batches.set(o.material, []);
    batches.get(o.material).push(o);
  });
  for (const [m, list] of batches) {
    const batch = new T.InstancedMesh(list[0].geometry, m, list.length);
    list.forEach((o, i) => {
      batch.setMatrixAt(i, o.matrixWorld);
      o.removeFromParent();
    });
    scene.add(batch);
  }
}
export function animate(l, dt) {
  const p = l.camera.position;
  l.alarm.intensity = 18;
  l.work.position.set(p.x, 3.3, p.z + 0.8);
  for (const o of l.steam) {
    o.position.y = (o.position.y + dt * 0.88) % 3;
    o.material.opacity = 0.12 * (3 - o.position.y);
  }
  for (const { leaf, b } of l.doors) {
    const near = Math.hypot(p.x - b.x, p.z - b.z) < 2.4;
    if (near && !leaf.position.y) l.audio.tone(95, 0.44, 390, "triangle");
    leaf.position.y = T.MathUtils.clamp(
      leaf.position.y + (near ? 1 : -1) * dt * 7,
      0,
      3.5,
    );
    b.open = leaf.position.y > 2.6;
  }
}
