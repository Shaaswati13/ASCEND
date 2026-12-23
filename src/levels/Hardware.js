import * as T from "three";
import {
  box,
  cyl,
  group,
  label,
  ring,
  glow,
  mesh,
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
} from "../core/Helpers";
const partKeys = ["J", "K", "L", "N"];
const specs = [
  ["LiOH CO₂ scrubber cartridge", "Life Support", "AIR FILTRATION", [-14, 6]],
  [
    "Control moment gyroscope (CMG) actuator",
    "Cockpit",
    "ATTITUDE CONTROL",
    [4, -18.6],
  ],
  ["Solid-state power bus regulator", "Power Bay", "DISTRIBUTION", [9, 1.1]],
  ["S-band telemetry transponder", "Avionics", "TELEMETRY", [9, -8.5]],
];
const spots = [
  [-13, 8],
  [-6, 8],
  [-13, 4],
  [-2, 1],
  [2, -2],
  [2, 8],
  [-4, -17],
  [-4, -12],
  [4, -12],
  [6, 2],
  [13, 2],
  [13, 8],
  [6, 8],
  [6, -8],
  [13, -8],
  [13, -2],
  [6, -2],
];
function model(p, i) {
  const copper = 0xda7531;
  if (i === 0) {
    cyl(p, white, 0, 0, 0, 0.228, 0.72);
    for (let j = -5; j <= 5; j++) cyl(p, steel, 0, j * 0.052, 0, 0.249, 0.022);
    for (const k of [-1, 1]) {
      cyl(p, steel, 0, k * 0.36, 0, 0.26, 0.091);
      cyl(p, gold, 0, k * 0.289, 0, 0.25, 0.055);
      for (let j = 0; j < 12; j++) {
        const a = group(p);
        a.rotation.y = (j * pi) / 6;
        box(a, dark, 0, k * 0.289, 0.25, 0.05, 0.059, 0.015).rotation.z = 0.48;
      }
    }
  } else if (i === 1) {
    mesh(p, new T.SphereGeometry(0.233), white);
    for (const k of [-1, 1]) {
      box(p, dark, k * 0.37, 0, 0, 0.073, 0.8, 0.24);
      box(p, dark, 0, k * 0.37, 0, 0.78, 0.07, 0.24);
    }
    return ring(p, 0xe4b057, 0, 0, 0, 0.306, 0.044);
  } else if (i === 2) {
    box(p, steel, 0, 0, 0, 0.75, 0.54, 0.32);
    for (let j = 0; j < 10; j++)
      box(p, white, j * 0.073 - 0.33, 0, 0.19, 0.032, 0.48, 0.11);
    for (const k of [-1, 1]) {
      box(p, copper, 0, k * 0.15, 0.26, 0.82, 0.056, 0.05);
      cyl(p, dark, k * 0.19, 0.32, 0, 0.109, 0.24);
    }
  } else {
    box(p, 0xe5a325, 0, 0, 0, 0.72, 0.51, 0.44);
    for (let j = -3; j <= 3; j++)
      box(p, 0xffcf52, j * 0.089, 0, 0.226, 0.025, 0.48, 0.028).rotation.z =
        0.09;
    cyl(p, steel, 0.17, 0.32, 0, 0.099, 0.16);
    cyl(p, white, 0.17, 0.44, 0, 0.043, 0.14);
  }
}
export class Hardware {
  // Four belt slots, one per required system.
  capacity = 4;
  belt = [];
  count = 0;

  constructor(l) {
    this.l = l;
    const pool = spots.slice();
    for (const [x, z] of pool) {
      l.wall(x, z, 1.1, 1);
      box(l.scene, dark, x, 0.5, z, 1.1, 1, 1);
      for (const y of [0.1, 0.96])
        box(l.scene, steel, x, y, z, 1.14, 0.1, 1.04);
      for (const k of [-1, 1])
        box(l.scene, steel, x + k * 0.38, 0.49, z, 0.08, 0.85, 1.04);
    }
    this.parts = specs.map(([name, bayName, rack, bay], i) => {
      const [x, z] = pool.splice(int(0, pool.length - 1), 1)[0],
        body = group(l.scene, x, 1.44, z);
      const rotor = model(body, i);
      const led = glow(body, gold, 0, 0.52, 0, 0.68);
      mesh(body, new T.SphereGeometry(0.05), gold, 0, 0.52, 0);
      const mount = group(l.scene, bay[0], 1.54, bay[1]);
      if (i === 0) {
        mount.rotation.y = pi / 2;
        l.wall(...bay, 1.18, 2.12);
      } else l.wall(...bay, 2.12, 1.18);
      box(mount, steel, 0, 0.18, -0.28, 2.1, 3.44, 0.46);
      box(mount, dark, 0, 0, 0, 1.87, 2.4, 0.17);
      label(mount, rack, 0, 1.52, 0.03, 2.1);
      const light = box(mount, red, 0, -0.98, 0.13, 1.34, 0.066, 0.06);
      const halo = ring(mount, cyan, 0, 0, 0.31, 0.72, 0.029);
      const ghost = group(mount, 0, 0, 0.38);
      model(ghost, i);
      const holo = new T.MeshBasicMaterial({
        transparent: true,
        opacity: 0.25,
        color: cyan,
        wireframe: true,
      });
      ghost.traverse((o) => {
        if (o.isMesh) o.material = holo;
      });
      const part = {
        body,
        led,
        rotor,
        light,
        halo,
        mount,
        ghost,
        name,
        key: partKeys[i],
        bayName,
        bay,
      };
      return part;
    });
  }
  // Only the matching letter works, and only within reach of the physical part or rack.
  inReach(item) {
    const p = this.l.camera.position,
      q = item.body.position;
    // A nearby crate on the other side of a bulkhead is out of reach.
    return (
      p.distanceTo(q) < 2.15 &&
      this.l.rooms.some(([x, z, w, d]) =>
        [p, q].every(
          (v) => Math.abs(v.x - x) <= w / 2 && Math.abs(v.z - z) <= d / 2,
        ),
      )
    );
  }
  nearby() {
    const p = this.l.camera.position;
    return (
      this.parts.find(
        (item) =>
          !item.installed && !this.belt.includes(item) && this.inReach(item),
      ) ||
      this.parts.find(
        (item) => !item.installed && p.distanceTo(item.mount.position) < 2.35,
      )
    );
  }
  prompt() {
    const item = this.nearby();
    if (!item) return "";
    if (this.belt.includes(item))
      return "[" + item.key + "] Install " + item.name;
    if (this.inReach(item)) return "[" + item.key + "] Collect " + item.name;
    return item.bayName + " · Find " + item.name;
  }
  use(code) {
    const item = this.nearby();
    if (!item || code !== "Key" + item.key) return;
    const { body, ghost, halo, light, mount, led } = item;
    if (!this.belt.includes(item)) {
      if (this.belt.length >= this.capacity || !this.inReach(item)) return;
      this.belt.push(item);
      body.visible = false;

      this.l.audio.tone(550, 0.26, 1080);
      return;
    }
    this.belt.splice(this.belt.indexOf(item), 1);
    item.installed = true;
    this.count++;
    ghost.visible = false;
    halo.material = light.material = mat(green);
    mount.add(body);
    body.visible = true;
    body.position.set(0, 0, 1);
    led.visible = false;
    this.l.audio.tone(310, 0.35, 55, "triangle", 0.2);
  }
  hint() {
    return this.belt.length
      ? "Match each letter to its rack on the map. Use the same key to install."
      : "Search the crates for amber lights. Move close and press the part’s letter.";
  }
  update(dt) {
    const l = this.l;
    let locking = false;
    for (const part of this.parts) {
      const { body, rotor, halo, led } = part;
      if (rotor) rotor.rotation.y += dt * 2;
      if (this.belt.includes(part)) continue;
      if (part.installed) {
        if (body.position.z > 0.38) {
          body.position.z = Math.max(0.38, body.position.z - dt * 1.6);
          body.rotation.z = (body.position.z - 0.38) * 0.7;
          if (body.position.z === 0.38)
            l.audio.tone(132, 0.23, 49, "square", 0.09);
          else locking = true;
        }
        continue;
      }
      halo.scale.setScalar(1 + 0.04 * Math.sin(l.time * 4));
      led.material.opacity = 0.64 + 0.36 * Math.sin(l.time * 4);
    }
    if (l.stage !== 1) return;
    l.status = this.count + " / 4 Systems Assembled";
    if (this.count === this.parts.length && !locking) l.finishTask(1);
  }
}
