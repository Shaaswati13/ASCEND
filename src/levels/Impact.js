import * as T from "three";
import {
  V,
  box,
  group,
  put,
  light,
  mat,
  cyan,
  gold,
  red,
  rand,
  clamp,
} from "../core/Helpers";
export function prepare(l) {
  l.velocity = new V();
  l.offset = new V();
  l.spring = new V();
  l.spin = new V();
  l.angle = new V();
  l.position = new V();
  l.alert = light(l.pod, red, 0, 0, -0.5, 3, 4);
  l.cracks = [-1, 1].map((k) => {
    const points = [];
    for (let j = 0; j < 8; j++) {
      let x = k * 0.92,
        y = -0.23;
      for (let i = 0; i < 6; i++) {
        points.push(x, y, -1.12);
        x -= k * rand(0.025, 0.13);
        y += 0.038 * (j - 3) + rand(-0.07, 0.07);
        points.push(x, y, -1.12);
      }
    }
    const lines = new T.LineSegments(
      new T.BufferGeometry().setAttribute(
        "position",
        new T.Float32BufferAttribute(points, 3),
      ),
      new T.LineBasicMaterial({
        color: 0xd5faff,
        transparent: true,
        opacity: 0.38,
      }),
    );
    l.pod.add(lines);
    lines.visible = false;
    return lines;
  });
  l.sparks = Array.from({ length: 42 }, () => {
    const o = box(l.pod, gold, 0, 0, 0, 0.012, 0.012, 0.09);
    o.visible = false;
    return o;
  });
}
export function hit(l, source) {
  if (l.flash > 0) return;
  l.health -= 25;
  l.flash = 1;
  const side = source.x >= l.position.x ? 1 : -1,
    up = source.y >= l.position.y ? 1 : -1;
  l.velocity.add(new V(-side * 6, -up * 4, 4));
  l.spring.set(-side * 2.7, -up * 3, 1);
  l.spin.set(-up * 1.9, 0, side * 3.7);
  for (const o of l.sparks) {
    o.position.set(side * 1.27, 0.27 * up, -1.48);
    o.v = new V(-side * rand(0.6, 4), rand(-2, 2), rand(0.15, 1));
    o.life = rand(0.18, 0.58);
    o.visible = true;
    o.lookAt(o.position.clone().add(o.v));
  }
  l.cracks[0].visible = l.health < 60;
  l.cracks[1].visible = l.health < 30;
  l.audio.tone(104, 0.62, 22, "triangle", 0.46);
  l.audio.tone(370, 0.26, 51, "sawtooth", 0.09);
  const b = document.querySelector("#breach"),
    v = document.querySelector("#damage");
  b.textContent = "HULL BREACHED";
  v.classList.add("flash");
  clearTimeout(b.timer);
  clearTimeout(v.timer);
  b.timer = setTimeout(() => (b.textContent = ""), 500);
  v.timer = setTimeout(() => v.classList.remove("flash"), 300);
  if (!l.health) l.wreck = performance.now() + 500;
}
function spring(x, v, k, d, dt) {
  v.addScaledVector(x, -k * dt).multiplyScalar(Math.exp(-d * dt));
  x.addScaledVector(v, dt);
}
export function physics(l, dt) {
  l.velocity.multiplyScalar(Math.exp(-5 * dt));
  l.position.addScaledVector(l.velocity, dt);
  spring(l.offset, l.spring, 460, 12, dt);
  spring(l.angle, l.spin, 138, 8, dt);
  l.pod.position.copy(l.position);
  l.pod.rotation.set(l.angle.x, 0, l.bank + l.angle.z);
  l.camera.position.copy(l.position).add(l.offset);
  l.camera.rotation.copy(l.pod.rotation);
  l.stars.position.copy(l.position);
  for (const o of l.sparks)
    if (o.visible) {
      o.position.addScaledVector(o.v, dt);
      o.v.y -= dt * 3;
      o.life -= dt;
      o.visible = o.life > 0;
    }
}
export function warp(l) {
  l.audio.stopEngine();
  l.warp = 0.001;
  l.alert.color.set(cyan);
  l.alert.intensity = 7;
  l.shot.visible = false;
  l.audio.tone(68, 1.65, 1700, "triangle", 0.38);
  const p = [];
  for (let i = 0; i < 650; i++) {
    const x = rand(-35, 35),
      y = rand(-23, 23),
      z = rand(-55, -8);
    p.push(x, y, z, x, y, z - 0.3);
  }
  l.trails = new T.LineSegments(
    new T.BufferGeometry().setAttribute(
      "position",
      new T.Float32BufferAttribute(p, 3),
    ),
    new T.LineBasicMaterial({ color: 0x6ffaff }),
  );
  l.trails.position.copy(l.position);
  l.space.add(l.trails);
  l.status = "Warp engaged";
}
export function surge(l, dt) {
  l.warp += dt;
  const a = l.trails.geometry.attributes.position;
  for (let i = 1; i < a.count; i += 2) a.setZ(i, a.getZ(i - 1) - l.warp * 22);
  a.needsUpdate = true;
  l.trails.position.z += dt * 6;
  if (l.warp >= 1.45) l.game.win();
}
