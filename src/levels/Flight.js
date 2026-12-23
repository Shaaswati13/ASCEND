import { prepare, hit, physics, warp, surge } from "./Impact";
import * as T from "three";
import {
  V,
  box,
  group,
  mesh,
  put,
  stars,
  ring,
  glow,
  label,
  mat,
  red,
  cyan,
  gold,
  steel,
  dark,
  white,
  green,
  pi,
  rand,
  int,
  clamp,
} from "../core/Helpers";
export function flight(l) {
  l.remote = "flight";
  l.space = new T.Scene();
  const s = l.space;
  l.game.fps.spawn(0, 0);
  l.camera.position.y = 0;
  s.background = new T.Color(0x03071a);
  l.stars = group(s);
  stars(l.stars);
  s.add(new T.HemisphereLight(0xe5dcff, 0x534162, 1.65));
  put(s, new T.DirectionalLight(0xffddb0, 3), -5, 6, -2);
  const cockpit = (l.pod = group(s));
  for (const k of [-1, 1]) {
    box(cockpit, steel, k * 1.55, 0, -1.72, 0.16, 3.9, 0.34).rotation.z =
      k * 0.25;
    box(cockpit, cyan, k * 1.47, 0, -1.53, 0.026, 3.9, 0.03).rotation.z =
      k * 0.25;
    for (let i = 0; i < 11; i++)
      box(
        cockpit,
        i < 8 ? cyan : gold,
        k * (0.6 + i * 0.065),
        -0.815,
        -1.38,
        0.045,
        0.074,
        0.05,
      );
  }
  box(cockpit, dark, 0, -1.23, -1.5, 5, 1, 0.27);
  box(cockpit, steel, 0, 1.45, -1.7, 5, 0.49, 0.4);
  label(cockpit, "ASCEND   /   01", 0, -0.83, -1.35, 0.87);
  l.gate = group(s, 0, 0, -330);
  for (let i = 0; i < 6; i++)
    ring(l.gate, i % 2 ? cyan : steel, 0, 0, -i, 6 + i * 0.25, 0.23);
  glow(l.gate, "#168cff", 0, 0, -4, 31);
  l.rocks = [];
  for (let i = 0; i < 13; i++) {
    const lane = int(-1, 1);
    for (let j = -2; j <= 2; j++) {
      if (j === lane) continue;
      const r = rand(1.45, 2.2),
        geo = new T.IcosahedronGeometry(r, 1);
      const a = geo.attributes.position;
      for (let n = 0; n < a.count; n++) {
        const f = 1 + 0.16 * Math.sin(4 * a.getX(n) + a.getY(n) * 3);
        a.setXYZ(n, a.getX(n) * f, a.getY(n) * f, a.getZ(n) * f);
      }
      geo.computeVertexNormals();
      const rock = mesh(
        s,
        geo,
        0x796f72,
        j * 5,
        rand(-4, 4),
        -30 - i * 22 + rand(-3, 3),
      );
      rock.radius = r;
      l.rocks.push(rock);
    }
  }
  l.delay = 3;
  l.flash = 0;
  l.bank = 0;
  prepare(l);
  l.shot = group(s);
  for (const x of [-0.75, 0.75]) box(l.shot, red, x, 0, 0, 0.075, 0.075, 52);
  ring(l.shot, red, 0, 0, -9, 1.1, 0.04);
  l.shot.visible = false;

}
export function fly(l, dt, k) {
  if (l.warp) return surge(l, dt);
  if (l.wreck) {
    physics(l, dt);
    if (performance.now() >= l.wreck) l.game.fail("Hull lost");
    return;
  }
  const p = l.position;
  const speed = k.ShiftLeft || k.ShiftRight ? 24 : 14;
  p.z -= dt * speed;
  p.x = clamp(p.x + dt * 10 * (!!k.KeyD - !!k.KeyA), -11, 11);
  p.y = clamp(p.y + dt * 10 * (!!k.KeyW - !!k.KeyS), -6, 6);
  l.bank = clamp(l.bank + dt * (!!k.KeyQ - !!k.KeyF), -0.42, 0.42);
  physics(l, dt);
  l.audio.engine(speed * 4);
  l.flash -= dt;
  for (const r of l.rocks) {
    r.rotation.x += 0.32 * dt;
    if (p.distanceTo(r.position) < r.radius + 0.52) hit(l, r.position);
  }
  l.delay -= dt;
  if (l.delay < 1.15 && !l.shot.visible) {
    l.shot.position.copy(p);
    l.shot.visible = true;

    l.game.hud.message("Laser lock   /   Move!", 900);
  }
  if (l.shot.visible) l.shot.position.z = p.z;
  if (l.delay <= 0) {
    if (Math.hypot(p.x - l.shot.position.x, p.y - l.shot.position.y) < 1.6)
      hit(l, l.shot.position);
    l.shot.visible = false;
    l.delay = rand(3, 4.5);
    l.audio.tone(1200, 0.3, 60, "sawtooth");
  }
  l.status = Math.ceil(330 + p.z) + " m";
  if (l.health <= 0) return;
  if (p.z <= -330) {
    if (Math.hypot(p.x, p.y) < 6) warp(l);
    else l.game.fail("Missed the gate");
  }
}
