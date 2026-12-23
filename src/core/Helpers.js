import * as T from "three";
export const V = T.Vector3,
  pi = Math.PI,
  rand = (a, b) => a + Math.random() * (b - a),
  int = (a, b) => Math.floor(rand(a, b + 1)),
  clamp = T.MathUtils.clamp;
export const steel = 0x485c72,
  dark = 0x101c2e,
  white = 0xc1d2dc,
  cyan = "#48efff",
  gold = "#ffc05c",
  green = "#55ff90",
  red = "#ff483b";
const mats = new Map(),
  geo = new T.BoxGeometry();
export function mat(c) {
  if (c.isMaterial) return c;
  if (!mats.has(c))
    mats.set(
      c,
      typeof c === "string"
        ? new T.MeshBasicMaterial({ color: c })
        : new T.MeshStandardMaterial({
            color: c,
            metalness: 0.38,
            roughness: 0.45,
          }),
    );
  return mats.get(c);
}
export function put(p, o, x = 0, y = 0, z = 0) {
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
export const group = (p, ...pos) => put(p, new T.Group(), ...pos),
  mesh = (p, g, c, ...pos) => put(p, new T.Mesh(g, mat(c)), ...pos);
export function box(p, c, x, y, z, w, h, d) {
  const o = mesh(p, geo, c, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
export function cyl(p, c, x, y, z, r, h, n = 24) {
  return mesh(p, new T.CylinderGeometry(r, r, h, n), c, x, y, z);
}
export function ring(p, c, x, y, z, r, t = 0.04) {
  return mesh(p, new T.TorusGeometry(r, t, 8, 48), c, x, y, z);
}
export const light = (p, c, x, y, z, power = 10, d = 9) =>
  put(p, new T.PointLight(c, power, d), x, y, z);
export function label(p, s, x, y, z, w, c = cyan) {
  const a = document.createElement("canvas");
  a.width = 1024;
  a.height = 128;
  const ctx = a.getContext("2d");
  ctx.fillStyle = c;
  ctx.font = "bold 82px Arial";
  ctx.textAlign = "center";
  ctx.fillText(s, 512, 95, 1000);
  const map = new T.CanvasTexture(a);
  map.colorSpace = T.SRGBColorSpace;
  return mesh(
    p,
    new T.PlaneGeometry(w, w / 8),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    x,
    y,
    z,
  );
}
export function stars(p) {
  const points = [];
  for (let i = 0; i < 6000; i++)
    points.push(...new V().randomDirection().multiplyScalar(440).toArray());
  p.add(
    new T.Points(
      new T.BufferGeometry().setAttribute(
        "position",
        new T.Float32BufferAttribute(points, 3),
      ),
      new T.PointsMaterial({ size: 0.75, color: 0xcaeaff, fog: false }),
    ),
  );
}
let texture;
export function glow(p, c, x, y, z, w, h = w) {
  if (!texture) {
    const a = document.createElement("canvas");
    a.width = a.height = 128;
    const ctx = a.getContext("2d"),
      g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "white");
    g.addColorStop(0.15, "#ffffff80");
    g.addColorStop(1, "#ffffff00");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    texture = new T.CanvasTexture(a);
  }
  const o = put(
    p,
    new T.Sprite(
      new T.SpriteMaterial({
        map: texture,
        color: c,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    ),
    x,
    y,
    z,
  );
  o.scale.set(w, h, 1);
  return o;
}
