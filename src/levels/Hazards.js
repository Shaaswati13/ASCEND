import * as T from "three";
import {
  box,
  group,
  cyl,
  mesh,
  glow,
  ring,
  mat,
  cyan,
  green,
  red,
  gold,
  steel,
  rand,
  int,
  clamp,
  pi,
} from "../core/Helpers";

export function damage(l, amount, vehicle) {
  const key = vehicle ? "hull" : "suit";
  l[key] = Math.max(0, l[key] - amount);
  l.audio.tone(145, 0.48, 23, "triangle", 0.48);
  l.audio.tone(312, 0.21, 58, "sawtooth", 0.09);
  const v = document.querySelector("#damage");
  clearTimeout(v.timer);
  v.classList.add("flash");
  v.timer = setTimeout(() => v.classList.remove("flash"), 350);
  l.game.hud.message(
    (vehicle ? "CHASSIS" : "SUIT") + " IMPACT  −" + amount + "%",
    950,
  );
}

export function obstacles(l) {
  l.hull = 100;
  l.risk = 0;
  l.lean = 0;
  l.spin = 0;
  l.rocks = [];
  // Keep a low-speed line through each rock field while forcing lateral changes.
  for (let i = 0; i < 7; i++) {
    const z = -24 - 16 * i;
    if (l.route.some((w) => Math.abs(w.z - z) < 6)) continue;
    const gap = i === 0 ? rand(-3, 3) : rand(-9, 9);
    for (let x = -17; x <= 18; x += rand(4, 7)) {
      if (Math.abs(x - gap) < 4.7 || (!i && Math.abs(x) > 10)) continue;
      const r = rand(0.88, 1.79),
        b = z + rand(-1.7, 1.7);
      const o = mesh(
        l.scene,
        new T.DodecahedronGeometry(r),
        0x69372b,
        x,
        l.surface(x, b) + r * 0.21,
        b,
      );
      o.rotation.set(rand(0, 2), rand(0, 3), 0.35);
      l.rocks.push({ x, z: b, r });
      l.wall(x, b, r * 1.6, r * 1.6);
    }
  }
}

export function traction(l, dt, steer, oldX, oldZ, height) {
  const { position: p, rotation: r } = l.car;
  let impulse = 0;
  for (const b of l.rocks) {
    const dx = p.x - b.x,
      dz = p.z - b.z,
      d = Math.hypot(dx, dz);
    if (d >= 1.65 + b.r || d >= Math.hypot(oldX - b.x, oldZ - b.z)) continue;
    const speed = Math.abs(l.speed);
    p.x = oldX;
    p.z = oldZ;
    l.speed *= -0.32;
    if (speed > 0.8 && (!b.hit || l.time - b.hit > 0.6)) {
      damage(l, Math.ceil(6 + speed * 1.9), true);
      b.hit = l.time;
      impulse = Math.sign(dx || 1) * speed * 0.29;
    }
    break;
  }
  const slope = Math.atan2(height(1.3, 0) - height(-1.3, 0), 2.6);
  const pitch = Math.atan2(height(0, -1.6) - height(0, 1.6), 3.2);
  const speed = Math.abs(l.speed);
  const rut = Math.abs(height(0, 0) - (height(0, -1.6) + height(0, 1.6)) * 0.5);
  const load = steer * l.speed * 0.029;
  l.spin += impulse + ((slope - load - l.lean) * 32 - l.spin * 6.5) * dt;
  l.lean += l.spin * dt;
  r.z = l.lean;
  r.x += (pitch - r.x) * (1 - Math.exp(-9 * dt));
  const stress =
    Math.abs(l.lean) * clamp(0.68 + speed * 0.036, 0.68, 1.14) +
    Math.abs(load) * 0.52 +
    rut * speed * 0.034 +
    Math.abs(r.x) * speed * 0.022;
  l.risk = clamp(
    l.risk + dt * (stress > 0.79 ? (stress - 0.72) * 6 : -1.45),
    0,
    1,
  );
  if (l.risk >= 1 || Math.abs(l.lean) > 1.12 || !l.hull) {
    l.wreck = { age: 0, roll: l.hull ? Math.sign(l.lean || 1) : 0, start: r.z };
    l.audio.tone(180, 1, 22, "sawtooth", 0.16);
    l.game.hud.message(
      l.hull
        ? "ROVER OVERTURNED — MISSION FAILED"
        : "CHASSIS DESTROYED — MISSION FAILED",
      2000,
    );
  }
}
export function overturn(l, dt) {
  const w = l.wreck;
  w.age += dt;
  const t = clamp(w.age / 0.85, 0, 1);
  l.car.rotation.z = w.start + (w.roll * pi - w.start) * t * t * (3 - 2 * t);
  l.camera.rotation.z = l.car.rotation.z;
  l.camera.position.y =
    l.car.position.y + 2.34 - 1.27 * t + 0.14 * Math.sin(t * pi * 6);
  if (w.age >= (l.hull ? 1.2 : 0)) {
    l.game.fail(w.roll ? "Rover overturned" : "Chassis destroyed");
  }
}

export function vault(l) {
  l.traces = [];
  for (let x = -18; x <= 18; x += 6)
    for (let z = -153; z >= -183; z -= 6) {
      const t = ring(l.scene, "#ffc164", x, 0.035, z, 1.04, 0.044);
      t.rotation.x = -pi / 2;
      t.visible = false;
      l.traces.push(t);
    }
  l.seals = [];
  l.sealCount = 0;
  const colors = [gold, "#df85ff", cyan];
  const side = int(0, 1) ? 1 : -1;
  for (const [x, z] of [
    [side * 12, -159],
    [-side * 12, -171],
    [side * 12, -177],
  ]) {
    const p = group(l.scene, x, 0, z),
      i = l.seals.length;
    cyl(p, steel, 0, 0.65, 0, 0.56, 1.3, 6);
    const core = mesh(p, new T.OctahedronGeometry(0.64), colors[i], 0, 1.86, 0);
    const beam = cyl(p, colors[i], 0, 5, 0, 0.054, 6);
    glow(p, colors[i], 0, 1.8, 0, 2.6);
    for (let n = 0; n <= i; n++)
      cyl(p, colors[i], 0, 0.38 + n * 0.22, 0, 0.58, 0.06, 8);
    l.wall(x, z, 1, 1);
    l.seals.push({ p, core, beam });
    l.target(
      p,
      "Activate seal " + (i + 1),
      () => {
        if (i !== l.sealCount)
          return l.game.hud.message(
            "Find seal " + (l.sealCount + 1) + " first",
          );
        core.material = beam.material = mat(green);
        delete p.userData.target;
        l.sealCount++;
        l.audio.tone(360 + i * 150, 0.6, 1100);
        for (const t of l.traces) t.visible = false;
        for (const gate of l.gates) gate.phase += pi;
        l.game.hud.message(
          l.sealCount === 3
            ? "Portal unsealed"
            : "Seal linked · Walls shifting",
        );
      },
      1,
    );
  }
  l.lock = box(l.scene, 0x673d54, 0, 2.8, -186, 5.9, 5.6, 0.6);
  l.lockWall = l.wall(0, -186, 6, 0.6);
  for (let i = 0; i < 3; i++)
    box(l.lock, colors[i], (i - 1) * 0.16, 0, 0.53, 0.04, 0.62, 0.05);
}
export function navigate(l, dt) {
  const p = l.camera.position;
  for (const t of l.traces)
    if (!t.visible && Math.hypot(p.x - t.position.x, p.z - t.position.z) < 2.9)
      t.visible = true;
  for (const { core } of l.seals) core.rotation.y += dt;
  const goal = l.seals[l.sealCount];
  if (!goal) {
    l.lock.position.y = Math.min(9, l.lock.position.y + dt * 4);
    l.lockWall.open = l.lock.position.y > 6;
  }
  const x = goal ? goal.p.position.x : 0,
    z = goal ? goal.p.position.z : -186;
  const d = Math.hypot(x - p.x, z - p.z);
  l.status =
    (goal ? ["AMBER I", "VIOLET II", "CYAN III"][l.sealCount] : "EXIT") +
    " · " +
    Math.ceil(d) +
    " m";
  if (l.lockWall.open && Math.abs(p.x) < 2.4 && p.z <= -185.65) l.game.win();
}
export function slide(l, dt) {
  const p = l.camera.position;
  // Snap to -3, 0 or +3. Even at the walls the player stays inside a lane.
  const k = l.game.input.keys,
    dir = Number(!!k.KeyD) - Number(!!k.KeyA);
  if (dir !== l.lastDir && dir) l.lane = clamp(l.lane + dir, -1, 1);
  l.lastDir = dir;
  p.x = clamp(p.x + clamp(l.lane * 3 - p.x, -11 * dt, 11 * dt), -3, 3);
  if ((l.cooldown -= dt) <= 0 && !l.drops.some((d) => d.p.visible)) {
    // A wave owns at most two distinct lanes until both boulders despawn.
    const first = Math.random() < 0.72 ? l.lane : int(-1, 1);
    const lanes = [first];
    if (Math.random() < 0.58)
      lanes.push([-1, 0, 1].filter((x) => x !== first)[int(0, 1)]);
    l.cooldown = 2.42;
    l.game.hud.message(
      lanes.map((i) => ["LEFT", "CENTER", "RIGHT"][i + 1]).join(" + ") +
        " · INCOMING",
      1050,
    );
    lanes.forEach((lane, i) => {
      const d = l.drops[i];
      const speed = clamp(-l.game.fps.v.z, 4, 7);
      d.p.position.set(3 * lane, 0, clamp(p.z - speed * 1.12, -326, -243));
      d.radius = 1.04;
      d.rock.scale.setScalar(d.radius / 1.46);
      d.hit = false;
      d.age = 0;
      d.vx = 0;
      d.vz = 2;
      d.p.visible = d.warn.visible = d.halo.visible = true;
      d.warn.scale.setScalar(0.72);
      d.band ??= box(
        d.p,
        new T.MeshBasicMaterial({
          color: red,
          transparent: true,
          opacity: 0.38,
        }),
        0,
        0.034,
        0,
        2.85,
        0.04,
        8,
      );
      d.band.visible = true;
    });
  }
  for (const d of l.drops)
    if (d.p.visible) {
      d.age += dt;
      const q = d.p.position,
        r = d.radius,
        t = d.age - 1.04;
      d.rock.rotation.z -= ((d.vx || 3) * dt) / r;
      if (d.warn.visible)
        d.halo.material.opacity = 0.6 + 0.36 * Math.sin(18 * d.age);
      if (t < 0) d.rock.position.y = r + 13.5 - 13.5 * (d.age / 1.04) ** 2;
      else {
        if (d.warn.visible) {
          d.warn.visible = d.halo.visible = d.band.visible = false;
          l.audio.tone(96, 0.4, 24, "triangle", 0.29);
        }
        q.x += d.vx * dt;
        q.z += d.vz * dt;
        if (Math.abs(q.x) > 5 - r) {
          q.x = Math.sign(q.x) * (5 - r);
          d.vx *= -0.65;
        }
        d.rock.position.y =
          r + Math.abs(Math.sin(t * 7)) * 1.21 * Math.exp(-t * 2);
        if (t > 0.84) d.rock.position.y -= 5 * (t - 0.84);
        if (t > 1.26) {
          d.p.visible = false;
          continue;
        }
      }
      // Sphere against the vertical capsule spanning the boots and helmet.
      const y = d.rock.position.y,
        dy = y - clamp(y, p.y - 1.32, p.y + 0.06);
      const dx = p.x - q.x,
        dz = p.z - q.z;
      if (!d.hit && Math.hypot(dx, dy, dz) < r + 0.36) {
        d.hit = true;
        damage(l, t < 0.12 ? 48 : 32, false);
        l.game.fps.v.x += Math.sign(dx || 1) * 8;
        l.game.fps.v.z += Math.sign(dz || 1) * 7;
        if (!l.suit) return l.game.fail("Suit breached");
      }
    }
  l.status = Math.ceil(326 + p.z) + " m to extraction";
  if (p.z <= -326) l.game.win();
}
