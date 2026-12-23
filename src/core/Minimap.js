export default class Minimap {
  constructor() {
    this.el = document.querySelector("#radar");
    this.c = this.el.getContext("2d");
  }
  toggle() {
    this.el.classList.toggle("big");
  }
  draw(l) {
    if (l.radar) return l.radar(this.c, this.el.classList.contains("big"));
    const c = this.c,
      p = l.camera.position,
      flight = l.remote === "flight";
    c.clearRect(0, 0, 520, 520);
    c.save();
    c.translate(260, 260);
    function rect(x, z, w, d, color) {
      c.fillStyle = color;
      c.fillRect(x * 16 - w * 8, z * 12 - d * 6, w * 16, d * 12);
    }
    function text(s, x, z, color, size = 25) {
      c.font = "bold " + size + "px monospace";
      c.textAlign = "center";
      c.fillStyle = color;
      c.fillText(s, x * 16, z * 12 + 7);
    }
    let x = p.x,
      z = p.z;
    if (flight) {
      x = p.x;
      z = 15;
      rect(0, 0, 24, 36, "#142f42");
      for (const o of l.rocks)
        if (o.position.z < p.z)
          text(
            "•",
            o.position.x,
            15 + (o.position.z - p.z) * 0.19,
            "#ff544b",
            35,
          );
      text("★", 0, -15, "#ffd753", 38);
    } else {
      for (const r of l.rooms) {
        rect(...r.slice(0, 4), "#183549");
        if (this.el.classList.contains("big"))
          text(r[4], r[0], r[1] + 2, "#b3cee0", 14);
      }
      for (const b of l.walls)
        if (!b.open)
          rect(b.x, b.z, Math.max(0.2, b.w), Math.max(0.25, b.d), "#7799ae");
      l.points.forEach(([a, b], i) => {
        if (i === 1) {
          if (l.stage === 1 && l.hardware.belt.length)
            for (const part of l.hardware.belt) {
              const [x, z] = part.bay;
              text(part.key, x, z, "#ffcf53", 38);
            }
          return;
        }
        if (l.stage === i)
          text("★", a, b, "#ffd35b", 35 + 6 * Math.sin(l.time * 4));
        else if (l.game.done.has(i)) text("✓", a, b, "#66ff9c", 32);
      });
    }
    c.translate(x * 16, z * 12);
    c.rotate(-l.camera.rotation.y);
    for (const [shape, color] of [
      ["M0 0L-51 -68H51Z", "#46ebff44"],
      ["M0 -17L12 12L0 7L-12 12Z", "#5cffff"],
    ]) {
      c.fillStyle = color;
      c.fill(new Path2D(shape));
    }
    c.restore();
  }
}
