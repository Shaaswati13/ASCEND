import * as T from "three";
import {
  group,
  put,
  box,
  mesh,
  cyl,
  ring,
  label,
  glow,
  rand,
  int,
  pi,
  clamp,
  steel,
  dark,
  white,
  cyan,
  gold,
} from "../core/Helpers";

export function landscape(l) {
  const s = l.scene;
  s.background = new T.Color(0xffb27a);
  s.fog = new T.FogExp2(0xf19a64, 0.012);
  s.add(new T.HemisphereLight(0xffe6d1, 0xc5775b, 1.85));
  const sun = (l.sun = put(
    s,
    new T.DirectionalLight(0xffe0b4, 3.1),
    -35,
    45,
    16,
  ));
  s.add(sun.target);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -34,
    right: 34,
    top: 34,
    bottom: -34,
    near: 1,
    far: 135,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.0004;
  const sky = (l.sky = group(s));
  mesh(
    sky,
    new T.SphereGeometry(490, 48, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 v;void main(){
vec3 d=normalize(v);
float t=smoothstep(-.08,.72,d.y);
vec3 c=mix(vec3(1.,.66,.41),vec3(.18,.12,.32),pow(t,.55));
float sun=distance(d,normalize(vec3(-.54,.29,-1.)));
c+=vec3(1.,.74,.42)*(.36*exp(-sun*5.)+.66*exp(-sun*21.)+1.-smoothstep(.066,.069,sun));
gl_FragColor=vec4(c,1.);}`,
    }),
  );
  const giant = group(sky, 95, 69, -230);
  giant.rotation.z = 0.32;
  mesh(
    giant,
    new T.SphereGeometry(42, 64, 48),
    new T.ShaderMaterial({
      vertexShader:
        "varying vec3 v;void main(){v=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 v;void main(){float h=v.y+.01*sin(16.*v.x);
float light=smoothstep(-.8,.75,dot(v,vec3(-1.,.35,.3)));
vec3 col=mix(vec3(.31,.17,.3),vec3(.95,.68,.49),light)+.026*(sin(h*33.)+sin(h*68.)+sin(h*162.));
gl_FragColor=vec4(col,1.);}`,
    }),
  );
  for (const [r, w] of [
    [47, 4],
    [52, 10],
    [64, 2],
    [67, 1],
  ])
    mesh(
      giant,
      new T.RingGeometry(r, r + w, 100),
      new T.MeshBasicMaterial({
        color: 0xffdbaf,
        side: T.DoubleSide,
        fog: false,
        transparent: true,
        opacity: 0.43,
      }),
    ).rotation.x = -1.38;

  const phase = rand(0, 8);
  l.craters = Array.from({ length: 9 }, () => [
    rand(-32, 32),
    rand(-116, -31),
    rand(4, 8),
  ]);
  l.surface = (x, z) => {
    if (z >= -7) return 3;
    if (z >= -17) return (z + 17) * 0.3;
    const blend = clamp(Math.min(-17 - z, z + 135) / 14, 0, 1);
    if (!blend) return 0;
    let h =
      2.75 * Math.sin(0.24 * x + phase) * Math.cos(z * 0.13) +
      1.46 * Math.sin(z * 0.32 + x * 0.14) +
      0.46 * Math.cos(0.74 * z);
    for (const [a, b, r] of l.craters) {
      const d = Math.hypot(a - x, b - z) / r;
      h += 1.12 * Math.exp(-22 * (d - 1) ** 2) - 2.2 * Math.exp(-2 * d * d);
    }
    return h * blend;
  };
  const terrain = new T.PlaneGeometry(130, 172, 130, 172)
    .rotateX(-pi / 2)
    .translate(0, 0, -64);
  const a = terrain.attributes.position,
    colors = [];
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      z = a.getZ(i),
      h = l.surface(x, z);
    a.setY(i, h);
    const c = new T.Color(0xc4744b).multiplyScalar(
      0.9 + 0.055 * h + 0.065 * Math.sin(z * 1.5 + x * 0.2) + rand(-0.06, 0.06),
    );
    colors.push(...c.toArray());
  }
  terrain.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  terrain.computeVertexNormals();
  mesh(
    s,
    terrain,
    new T.MeshStandardMaterial({
      vertexColors: true,
      flatShading: true,
      roughness: 1,
    }),
  );
  const scenery = group(s);
  function mesa(x, z, r, h, y = -5) {
    const tower = group(scenery, x, y, z);
    tower.rotation.y = rand(0, pi);
    for (let j = 0; j < 5; j++) {
      const width = r * (1 - j * 0.08) * rand(0.95, 1.09);
      const o = cyl(
        tower,
        [0x69363b, 0x874334, 0xad5636, 0x874337, 0xc47948][j],
        0,
        h * (0.1 + j * 0.2),
        0,
        width,
        h * 0.21,
        7,
      );
      o.scale.x = rand(0.88, 1.1);
      o.rotation.z = rand(-0.048, 0.048);
      o.rotation.y = rand(-0.19, 0.19);
      o.position.x = rand(-0.39, 0.39);
    }
  }
  for (const k of [-1, 1]) {
    for (let i = 0; i < 35; i++)
      mesa(k * rand(47, 73), 12 - i * 9, rand(6, 15), rand(11, 47));
    for (let i = 0; i < 18; i++) {
      const x = k * rand(23, 37),
        z = rand(-134, -23);
      mesa(x, z, rand(2, 6), rand(5, 16), l.surface(x, z) - 2);
      l.wall(x, z, 6, 6);
    }
    for (let i = 0; i < 28; i++) {
      const z = -240 - i * 3.6;
      mesa(k * rand(10, 12), z, 5.6, rand(15, 28));
    }
    for (let i = 0; i < 10; i++)
      mesa(k * rand(14, 24), -196 - i * 4, 6, rand(21, 39), -32);
  }
  for (let i = 0; i < 180; i++) {
    const k = i % 2 ? 1 : -1,
      z = rand(-333, -241),
      x = k * rand(3.4, 6.2);
    const o = mesh(
      scenery,
      new T.DodecahedronGeometry(rand(0.08, 0.54)),
      i % 3 ? 0x933f28 : 0x602e29,
      x,
      0,
      z,
    );
    o.scale.y = rand(0.34, 1.21);
    o.rotation.y = rand(0, pi);
  }
  for (let i = 0; i < 135; i++) {
    const x = rand(-42, 42),
      z = rand(-141, -19),
      h = l.surface(x, z);
    if (Math.abs(x) < 3) continue;
    const rock = mesh(
      scenery,
      new T.DodecahedronGeometry(rand(0.09, 0.26)),
      0x854432,
      x,
      h - 0.16,
      z,
    );
    rock.scale.y = 0.67;
    if (i % 8 === 0)
      for (let j = -1; j <= 1; j++) {
        const shard = mesh(
          scenery,
          new T.OctahedronGeometry(0.38),
          new T.MeshStandardMaterial({ color: 0x269fb5, emissive: 0x096476 }),
          x + j * 0.36,
          h + 0.5,
          z,
        );
        shard.scale.y = rand(2, 4);
        shard.rotation.z = -j * 0.35;
      }
  }
  // Bake distant layered formations by material.
  const batches = new Map();
  scenery.updateMatrixWorld(true);
  scenery.traverse((o) => {
    if (o.geometry?.type !== "CylinderGeometry") return;
    if (!batches.has(o.material)) batches.set(o.material, []);
    batches.get(o.material).push(o);
  });
  for (const [m, items] of batches) {
    const batch = new T.InstancedMesh(
      new T.CylinderGeometry(1, 1, 1, 7),
      m,
      items.length,
    );
    items.forEach((o, i) => {
      const { radiusTop: r, height: h } = o.geometry.parameters;
      batch.setMatrixAt(i, o.matrixWorld.clone().scale(new T.Vector3(r, h, r)));
      o.geometry.dispose();
      o.removeFromParent();
    });
    s.add(batch);
  }
}
export function garage(l) {
  const s = l.scene;
  box(s, steel, 0, 2.89, 2, 16, 0.25, 18);
  for (let j = 0; j < 18; j++)
    box(s, dark, 0, 3.017, j - 6.5, 16, 0.006, 0.029);
  box(s, dark, 0, 10, 2, 16, 0.6, 18);
  box(s, dark, 0, 6.5, 11, 16, 7, 0.5);
  l.wall(0, 11, 16, 0.5);
  for (const k of [-1, 1]) {
    box(s, dark, k * 8, 6.5, 2, 0.5, 7, 18);
    l.wall(k * 8, 2, 0.5, 18);
    for (let j = -6; j <= 10; j += 4) {
      box(s, steel, k * 7.4, 6.5, j, 0.7, 7, 0.76);
      box(s, cyan, k * 7.01, 6.5, j, 0.1, 4, 0.13);
      box(s, steel, k * 5.87, 8.9, j, 4, 0.61, 0.79).rotation.z = -k * 0.43;
      box(s, steel, k * 5.6, 4, j + 1.5, 1.66, 2, 1.8);
      for (const y of [3.2, 4.8])
        box(s, dark, k * 5.6, y, j + 1.5, 1.73, 0.17, 1.87);
      box(s, gold, k * 5.6, 4, j + 2.41, 0.84, 0.11, 0.05);
      l.wall(k * 5.6, j + 1.5, 1.66, 1.8);
    }
    box(s, cyan, k * 2.4, 9.65, 2, 0.21, 0.08, 17);
    box(s, gold, k * 2.8, 3.024, 2, 0.096, 0.01, 18);
    box(s, steel, k * 4.9, 1.55, -12, 0.25, 0.28, 10.5).rotation.x =
      -Math.atan(0.3);
    box(s, gold, k * 4.9, 1.71, -12, 0.09, 0.03, 10.5).rotation.x =
      -Math.atan(0.3);
  }
  box(s, steel, 0, 1.43, -12, 9.8, 0.19, 10.46).rotation.x = -Math.atan(0.3);
  for (let i = 0; i < 20; i++)
    box(s, dark, 0, 3.035 - 0.15 * i, -7 - 0.5 * i, 9.4, 0.035, 0.08);
  box(s, dark, 0, 9, -6.9, 16, 1.7, 0.44);
  label(s, "02   /   A R E S     •     SURFACE BAY", 0, 9, -6.66, 10);
}
export function rover(l) {
  const p = (l.car = group(l.scene, 0, 3.04, 1));
  box(p, dark, 0, 0.89, 0, 2.45, 0.53, 4.35);
  box(p, white, 0, 1.24, 0, 2.56, 0.54, 4.62);
  for (let j = 0; j < 9; j++)
    box(p, dark, j * 0.119 - 0.48, 1.16, 2.32, 0.064, 0.21, 0.036);
  box(p, 0xd84e16, 0, 1.38, 0, 2.6, 0.16, 4.65);
  box(p, dark, 0, 1.99, 1.52, 2.4, 1.16, 0.36);
  box(p, white, 0, 2.94, 0.91, 2.62, 0.18, 1.96);
  box(p, dark, 0, 2.84, 0.91, 2.5, 0.07, 1.84);
  box(p, steel, 0, 1.53, -1.36, 2.34, 0.38, 1.46);
  box(p, dark, 0, 1.68, -1, 2.14, 0.42, 0.28);
  box(p, steel, 0, 1.49, -0.8, 2.21, 0.08, 0.28);
  box(p, cyan, 0, 1.84, -0.85, 1.94, 0.018, 0.022);
  label(p, "S U R F A C E    /    0 2", 0, 1.67, -0.847, 1.52);
  label(p, "R O V E R   02", 0, 2.11, 1.71, 2.2);
  l.wheels = [];
  for (const k of [-1, 1]) {
    for (const z of [-1.16, 1.23])
      box(p, steel, k * 1.13, 2.23, z, 0.13, 1.46, 0.15);
    box(p, cyan, k * 0.91, 1.91, 1.72, 0.32, 0.09, 0.09);
    box(p, gold, k * 0.85, 1.3, -2.33, 0.54, 0.17, 0.09);
    for (let i = 0; i < 4; i++)
      box(
        p,
        i === 3 ? gold : cyan,
        k * (0.55 + i * 0.11),
        1.68,
        -0.85,
        0.064,
        0.098,
        0.043,
      );
    for (const z of [-1.64, 0, 1.64]) {
      const wheel = group(p, k * 1.35, 0.65, z);
      l.wheels.push(wheel);
      cyl(wheel, 0x171725, 0, 0, 0, 0.62, 0.55, 20).rotation.z = pi / 2;
      for (let j = 0; j < 12; j++) {
        const a = group(wheel);
        a.rotation.x = (j * pi) / 6;
        box(a, dark, 0, 0.61, 0, 0.59, 0.11, 0.18);
      }
      cyl(wheel, steel, k * 0.28, 0, 0, 0.42, 0.08, 12).rotation.z = pi / 2;
      cyl(wheel, 0xff7722, k * 0.35, 0, 0, 0.21, 0.09, 8).rotation.z = pi / 2;
    }
  }
  l.carWall = l.wall(0, 1, 3.22, 4.65);
  l.target(
    p,
    "Board six-wheel rover",
    () => {
      l.remote = "rover";
      l.speed = 0;
      l.audio.tone(90, 0.6, 275);
      l.drive(0, {});
    },
    0,
  );
}
