import {
  obstacles,
  traction,
  overturn,
  vault,
  navigate,
  slide,
} from "./Hazards";
import BaseLevel from "../core/BaseLevel";
import {
  box,
  group,
  cyl,
  ring,
  label,
  glow,
  mat,
  cyan,
  green,
  gold,
  red,
  steel,
  dark,
  rand,
  pi,
  clamp,
  V,
} from "../core/Helpers";
import { garage, landscape, rover } from "./Planet";
import { ruins, doors, bridge, balance, canyon } from "./Ruins";

export const planetTasks = [
  "Rover expedition",
  "Shifting labyrinth",
  "Chasma Crossing",
  "Landslide canyon",
];
export default class Level2 extends BaseLevel {
  route = [];
  index = 0;
  suit = 100;

  points = [
    [0, -143],
    [0, -186],
    [0, -238],
    [0, -326],
  ];
  constructor(g, stage) {
    super(g);
    this.stage = stage;
    landscape(this);
    garage(this);
    rover(this);
    ruins(this);
    bridge(this);
    canyon(this);
    this.scene.add(this.camera);
    for (const [x, z] of [
      [rand(-8, 8), -35],
      [rand(7, 14), -69],
      [rand(-15, -8), -102],
      [0, -143],
    ]) {
      const o = group(this.scene, x, this.surface(x, z), z);
      for (const k of [-1, 1]) {
        cyl(o, steel, k * 4.8, 2.6, 0, 0.16, 5.2);
        box(o, gold, k * 4.8, 4.3, 0, 0.41, 1.96, 0.42);
      }
      const halo = ring(o, gold, 0, 1.94, 0, 4.69, 0.097);
      label(
        o,
        "WAYPOINT    /    0" + (this.route.length + 1),
        0,
        5.52,
        0.2,
        5,
        gold,
      );
      this.route.push({ o, halo, x, z });
    }
    obstacles(this);
    vault(this);
    this.scene.traverse((o) => {
      if (
        o.isMesh &&
        !o.material.isMeshBasicMaterial &&
        !o.material.isShaderMaterial
      ) {
        o.receiveShadow = true;
        o.castShadow = true;
      }
    });
  }
  dispose() {
    this.sun.shadow.dispose();
    if (this.carry) this.scene.add(this.carry);
    this.camera.removeFromParent();
    super.dispose();
  }
  spawn() {
    const [x, z] = [
      [0, 6.4],
      [0, -146],
      [0, -191],
      [0, -239],
    ][this.stage];
    this.game.fps.spawn(x, z);
    this.camera.position.y = this.floor(x, z) + 1.65;
    this.camera.rotation.x = [-0.18, 0, -0.26, -0.07][this.stage];
    this.scene.updateMatrixWorld(true);
  }
  onPlank(x, z) {
    return this.planks.find(
      ({ p }) =>
        Math.abs(z - p.position.z) < 4.05 && Math.abs(x - p.position.x) < 2.35,
    );
  }
  floor(x, z) {
    if (z >= -196 || z <= -236) return this.surface(x, z);
    const b = this.onPlank(x, z);
    return b ? -(z - b.p.position.z) * Math.tan(b.p.rotation.x) : -31;
  }
  hint() {
    return [
      this.remote
        ? "Gold rings · Hold Space for low gear on slopes. Avoid rocks and sharp turns."
        : "Board the rover in the garage. Aim at its hull and press E.",
      "Link three seals with E. Floor rings mark visited rooms. Follow the signal distance.",
      "On each slab, use E to move its cube onto the gold pad. Wait for green.",
      "A/D switch lanes. Dodge red lanes before impact.",
    ][this.stage];
  }
  place() {
    const p = this.camera.position,
      r = this.camera.rotation.y;
    const x = p.x - 1.45 * Math.sin(r),
      z = p.z - 1.45 * Math.cos(r);
    const t = this.planks.find((t) => t.crate === this.carry);
    const pad = t.pad.getWorldPosition(new V());
    if (this.onPlank(p.x, p.z) !== t || Math.hypot(pad.x - x, pad.z - z) > 1.6)
      return this.game.hud.message("Face the gold pad from one step away");
    const o = this.carry;
    this.scene.add(o);
    o.scale.setScalar(1);
    o.position.copy(pad);
    this.carry = null;
    delete o.userData.target;
    t.loaded = true;
    t.pad.material = mat(cyan);
    this.audio.tone(180, 0.22, 54);
  }
  exit() {
    this.audio.stopEngine();
    const { x, z } = this.car.position;
    this.remote = null;
    const side = x > 0 ? -1 : 1;
    this.game.fps.spawn(x + side * 2.85, z, (side * pi) / 2);
    this.camera.position.y = this.surface(x + side * 2.85, z) + 1.65;
    this.camera.rotation.x = -0.21;
    this.audio.tone(320);
  }
  drive(dt, k) {
    const p = this.car.position,
      r = this.car.rotation;
    if (this.wreck) return overturn(this, dt);
    const ox = p.x,
      oz = p.z;
    const throttle = !!k.KeyW - !!k.KeyS,
      steer = !!k.KeyA - !!k.KeyD;
    this.speed +=
      (throttle * (k.Space ? 4 : k.ShiftLeft || k.ShiftRight ? 21 : 13) -
        this.speed) *
      (1 - Math.exp(-(throttle ? 2 : 5) * dt));
    r.order = "YXZ";
    r.y += steer * dt * 1.53 * (this.speed < -0.3 ? -1 : 1);
    const f = Math.sin(r.y),
      c = Math.cos(r.y);
    const z = clamp(p.z - this.speed * c * dt, -146, 7.2);
    const limit = z >= -16 ? 3.12 : Math.min(19, 3.12 + (-16 - z) * 1.4);
    p.x = clamp(p.x - this.speed * f * dt, -limit, limit);
    p.z = z;
    const height = (dx, dz) =>
      this.surface(p.x + c * dx + f * dz, p.z - f * dx + c * dz);
    traction(this, dt, steer, ox, oz, height);
    p.y = height(0, 0) + 0.04;
    for (const w of this.wheels) w.rotation.x -= (this.speed * dt) / 0.65;
    this.camera.position
      .set(0, 2.46, 0.19)
      .applyQuaternion(this.car.quaternion)
      .add(p);
    this.camera.rotation.set(r.x * 0.56 - 0.055, r.y, r.z * 0.81);
    this.carWall.x = p.x;
    this.carWall.z = p.z;
    this.audio.engine(52 + Math.abs(this.speed) * 4);
    const wp = this.route[this.index];
    if (!wp) return;
    this.status =
      Math.round(Math.abs(this.speed) * 3.6) +
      " km/h · " +
      (this.risk > 0.26 ? "TIP RISK!" : this.index + "/4");
    if (this.wreck) return;
    if (Math.hypot(wp.x - p.x, wp.z - z) < 4.6) {
      wp.halo.material = mat(green);
      this.index++;
      this.audio.tone(430, 0.32, 975);
      if (this.index === 4) {
        this.remote = null;
        this.car.position.set(5, 0, -142);
        r.set(0, 0, 0);
        this.carWall.x = 5;
        this.carWall.z = -142;
        this.game.fps.spawn(0, -146);
        this.game.win();
      }
    }
  }
  update(dt, k) {
    this.time += dt;
    const p = this.camera.position;
    this.sky.position.copy(p);
    this.sun.position.set(p.x - 31, 42, p.z - 18);
    this.sun.target.position.set(p.x, 0, p.z - 12);
    doors(this, dt);
    if (this.stage === 0 && this.remote) return this.drive(dt, k);
    p.x = clamp(p.x, -41, 41);
    p.z = clamp(p.z, -333, 15);
    if (this.stage === 0 && p.z < -148) p.z = -148;
    if (this.stage === 3 && p.z > -236.5) p.z = -236.5;
    if (this.stage === 0) this.status = "ROVER  /  STANDBY";
    if (this.stage === 1) {
      navigate(this, dt);
      return;
    }
    if (this.stage === 2) {
      this.status = this.carry ? "WEIGHT HELD" : "CROSSING";
      balance(this, dt);
      if (p.y < -3) return this.game.fail("Lost footing");
      if (p.z <= -237 && p.y >= 1.64 && this.planks.every((t) => t.gate.open)) {
        if (this.carry) {
          this.scene.add(this.carry);
          this.carry.position.set(p.x + 1, 0.53, p.z);
          this.carry.scale.setScalar(1);
          this.carry = null;
        }
        this.game.win();
      }
    }
    if (this.stage === 3) slide(this, dt);
  }
  radar(c, big) {
    const { x, z } = this.camera.position;
    const scale =
      this.stage === 0
        ? big
          ? 2.6
          : 4.6
        : this.stage === 1
          ? 9
          : this.stage === 2
            ? 7
            : 5.2;
    const fixed =
      this.stage === 1 && Math.abs(z + 168) < 26 && Math.abs(x) < 25;
    const cx = fixed ? 0 : x,
      cz = fixed ? -168 : z - 154 / scale;
    const X = (a) => 260 + (a - cx) * scale,
      Z = (b) => 260 + (b - cz) * scale;
    c.clearRect(0, 0, 520, 520);
    c.save();
    function rect(x, z, w, d, color) {
      c.fillStyle = color;
      c.fillRect(X(x - w / 2), Z(z - d / 2), w * scale, d * scale);
    }
    function dot(x, z, r, color) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(X(x), Z(z), r, 0, 2 * pi);
      c.fill();
    }
    rect(0, -69, 86, 168, "#473038");
    rect(0, -173, 43, 46, "#183040");
    rect(0, -285, 11, 98, "#503137");
    for (const b of this.rocks) dot(b.x, b.z, b.r * scale, red);
    for (const [a, b, r] of this.craters) dot(a, b, r * scale, "#2a212c");
    for (const b of this.walls)
      if (!b.open) rect(b.x, b.z, b.w, b.d, "#89a6b8");
    for (const { b } of this.gates)
      rect(b.x, b.z, b.w, b.d, b.open ? "#39857c" : gold);
    for (const t of this.planks)
      rect(t.p.position.x, t.p.position.z, 4.7, 8.1, "#6ba7be");
    for (const d of this.drops)
      if (d.p.visible) dot(d.p.position.x, d.p.position.z, 11, red);
    let [a, b] = this.points[this.stage];
    if (this.stage === 0) {
      const nodes = [this.car.position, ...this.route.slice(this.index)];
      c.beginPath();
      for (const pt of nodes) {
        c.lineTo(X(pt.x), Z(pt.z));
        dotMarker(pt);
      }
      function dotMarker(pt) {
        c.fillStyle = gold;
        c.fillRect(X(pt.x) - 5, Z(pt.z) - 5, 10, 10);
      }
      c.strokeStyle = gold;
      c.setLineDash([8, 8]);
      c.lineWidth = 2;
      c.stroke();
      const dest = nodes[this.remote ? 1 : 0];
      a = dest.x;
      b = dest.z;
    }
    c.textAlign = "center";
    c.font = "bold 34px Arial";
    c.fillStyle = green;
    for (const i of this.game.done) {
      const [a, b] = this.points[i];
      c.fillText("✓", X(a), Z(b));
    }
    c.fillStyle = gold;
    c.font = "bold 42px Arial";
    c.fillText("★", clamp(X(a), 19, 501), clamp(Z(b), 39, 500));
    c.translate(X(x), Z(z));
    c.rotate(-this.camera.rotation.y);
    c.fillStyle = "#46ebff44";
    c.fill(new Path2D("M0 0L-46 -66H46Z"));
    c.fillStyle = cyan;
    c.fill(new Path2D("M0 -17L12 12L0 7L-12 12Z"));
    c.restore();
  }
}
