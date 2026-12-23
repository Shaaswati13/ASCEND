import { V, clamp, pi } from "./Helpers";
export default class FPSController {
  v = new V();
  step = 0;
  constructor(camera) {
    this.c = camera;
    camera.rotation.order = "YXZ";
  }
  spawn(x, z, yaw = 0) {
    this.c.position.set(x, 1.65, z);
    this.c.rotation.set(0, yaw, 0);
    this.v.set(0, 0, 0);
    this.dx = this.dy = 0;
  }
  look(x, y) {
    // Suppress pointer-lock spikes and accumulate only a small pending turn.
    if (Math.abs(x) > 360 || Math.abs(y) > 360) return;
    const filter = (n) => (Math.abs(n) < 0.45 ? 0 : clamp(n, -66, 66));
    this.dx = clamp(this.dx - filter(x) * 0.00146, -0.29, 0.29);
    this.dy = clamp(this.dy - filter(y) * 0.00108, -0.14, 0.14);
  }
  update(dt, k, l) {
    // Exponential damping and a 15-degree pitch limit keep the horizon stable.
    const r = this.c.rotation,
      alpha = 1 - Math.exp(-15 * dt),
      pitch = pi / 12;
    r.y += this.dx * alpha;
    r.x = clamp(r.x + this.dy * alpha, -pitch, pitch);
    this.dx *= 1 - alpha;
    this.dy *= 1 - alpha;
    const c = this.c,
      p = c.position,
      v = this.v,
      s = k.ShiftLeft || k.ShiftRight ? 7 : 4;
    const oldFloor = l.floor?.(p.x, p.z) ?? 0;
    const move = new V(+!!k.KeyD - !!k.KeyA, 0, +!!k.KeyS - !!k.KeyW)
      .normalize()
      .multiplyScalar(s)
      .applyAxisAngle(new V(0, 1, 0), c.rotation.y);
    if (l.lane !== undefined && l.stage === 3) {
      move.x = 0;
      move.z = (!!k.KeyS - !!k.KeyW) * s;
      v.x = 0;
    }
    for (const axis of ["x", "z"]) {
      v[axis] += (move[axis] - v[axis]) * (1 - Math.exp(-14 * dt));
      p[axis] += v[axis] * dt;
      for (const b of l.walls)
        if (
          !b.open &&
          Math.abs(p.x - b.x) < b.w / 2 + 0.32 &&
          Math.abs(p.z - b.z) < b.d / 2 + 0.32
        ) {
          p[axis] =
            b[axis] +
            Math.sign(p[axis] - b[axis]) *
              ((axis === "x" ? b.w : b.d) / 2 + 0.321);
          v[axis] = 0;
        }
    }
    const floor = (l.floor?.(p.x, p.z) ?? 0) + 1.65;
    const grounded =
      (l.floor ? Math.abs(p.y - 1.65 - oldFloor) < 0.16 : p.y === 1.65) &&
      v.y <= 0;
    if (k.Space && grounded) v.y = 5.6;
    else if (grounded && Math.abs(floor - p.y) < 0.32) p.y = floor;
    v.y -= 15 * dt;
    p.y =
      l.floor && p.y < floor - 1.18
        ? p.y + v.y * dt
        : Math.max(floor, p.y + v.y * dt);
    if (p.y === floor) {
      v.y = 0;
      this.step -= dt * Math.hypot(v.x, v.z);
      if (this.step < 0) {
        this.step = 1.85;
        l.audio.tone(86, 0.14, 29, "triangle");
      }
    }
  }
}
