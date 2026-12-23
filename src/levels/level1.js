import * as T from "three";
import BaseLevel from "../core/BaseLevel";
import {
  V,
  box,
  group,
  mesh,
  cyl,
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
import { build, animate } from "./Ship";
import { flight, fly } from "./Flight";
import { Manifold } from "./Manifold";
import { Hardware } from "./Hardware";
export const tasks = [
  "Oxygen pipe connection",
  "Critical Hardware Recovery and Assembly",
  "Optical sensor alignment",
  "Space pursuit",
];
export const hints = [
  "E rotates pipes. Route LOX through REG to both feeds. Seal all leaks.",
  "Match the amber parts to their marked racks.",
  "Observatory · E turns a mirror. Q adjusts tilt. Level the beam through all three mirrors.",
  "Press E to enter the pilot seat and reach the jump gate.",
];
export default class Level1 extends BaseLevel {
  points = [
    [-9, 1],
    [9, 1],
    [-9, -5],
    [0, -16],
  ];
  constructor(g, stage) {
    super(g);
    this.stage = stage;
    build(this);
    this.panel = new Manifold(this);
    if (stage === 1) this.hardware = new Hardware(this);
    else this.panel.update(0);
    this.optics();
    this.cockpit();
  }
  health = 100;
  finishTask(stage) {
    if (this.stage !== stage || stage >= 3) return;
    this.game.win();
  }
  spawn() {
    // Face the active station, or begin in the hub for the scavenger hunt.
    const starts = [
      [-9, 4.35],
      [0, 8],
      [-10, -1],
      [0, -13.5],
    ];
    this.game.fps.spawn(...starts[this.stage]);
    this.scene.updateMatrixWorld(true);
  }
  optics() {
    const p = group(this.scene, -9, 0, -5);
    label(p, "03   /   OBSERVATORY", 0, 3, -4.66, 5, red);
    for (const [x, z] of [
      [-4, -2],
      [0.3, 3.6],
      [4.8, -3.4],
    ]) {
      this.wall(x - 9, z - 5, 1, 1);
      cyl(p, dark, x, 1.4, z, 0.55, 2.8, 7).rotation.z = 0.15;
      for (let i = 0; i < 6; i++)
        box(
          p,
          steel,
          x + rand(-0.42, 0.42),
          0.25,
          z + rand(-0.4, 0.4),
          0.45,
          0.55,
          0.48,
        ).rotation.x = rand(0, 3);
    }
    box(p, dark, -5, 1, 1.6, 0.86, 2, 0.84);
    this.wall(-14, -3.4, 1, 1);
    glow(p, red, -4.5, 1.55, 1.6, 1.2);
    this.crystal = mesh(p, new T.OctahedronGeometry(0.53), gold, 2, 1.55, 2.9);
    cyl(p, steel, 2, 0.54, 2.9, 0.52, 1.08);
    this.wall(-7, -2.1, 1, 1);
    this.mirrors = [
      [-2, 1.6, 1],
      [-2, -2, 1],
      [2, -2, 3],
    ].map(([x, z, goal], i) => {
      const base = group(p, x, 0, z);
      this.wall(x - 9, z - 5, 1.22, 1.22);
      cyl(base, steel, 0, 0.47, 0, 0.43, 0.94);
      cyl(base, cyan, 0, 0.9, 0, 0.46, 0.06);
      const o = group(base, 0, 1.55, 0);
      box(o, 0xb0e5ff, 0, 0, 0, 1.48, 1.17, 0.11);
      for (const k of [-1, 1]) box(o, cyan, 0, 0.58 * k, 0, 1.5, 0.045, 0.16);
      // Keep both axes solvable by discrete turns, with a fresh pair on retry.
      const previous = (this.game.opticalStarts ??= []);
      const choices = [-2, -1, 1, 2]
        .flatMap((tilt) =>
          [1, 2, 3].map((turn) => ({ tilt, n: (goal + turn) % 4 })),
        )
        .filter((v) => v.n !== previous[i]?.n && v.tilt !== previous[i]?.tilt);
      const initial = (previous[i] = choices[int(0, choices.length - 1)]);
      const m = { o, goal, ...initial };
      this.target(
        base,
        "Rotate mirror 0" + (i + 1),
        () => {
          m.n = (m.n + 1) % 4;
          this.reflect();
          this.audio.tone(810);
        },
        2,
      );
      const target = base.userData.target;
      target.tilt = () => {
        m.tilt = m.tilt === 2 ? -2 : m.tilt + 1;
        this.reflect();
        this.audio.tone(510);
      };
      m.target = target;
      return m;
    });
    this.beams = Array.from({ length: 4 }, () =>
      box(p, red, 0, 1.55, 0, 0.036, 0.036, 1),
    );
    for (const beam of this.beams) beam.userData.ignore = true;
    this.reflect();
  }
  reflect() {
    for (const m of this.mirrors) {
      m.o.rotation.set((m.tilt * pi) / 15, (m.n * pi) / 4, 0, "YXZ");
      m.target.name = "Turn mirror · Q tilt " + m.tilt * 12 + "°";
    }
    const pos = new V(-4.55, 1.55, 1.6),
      dir = new V(1, 0, 0);
    let aligned = true;
    for (let i = 0; i < 4; i++) {
      const beam = this.beams[i];
      beam.visible = aligned;
      if (!aligned) continue;
      const length = [2.55, 3.6, 4, 4.5][i];
      let dist = length;
      if (
        i &&
        (this.mirrors[i - 1].tilt ||
          this.mirrors[i - 1].goal !== this.mirrors[i - 1].n)
      ) {
        aligned = false;
        dist = Math.min(
          ...["x", "y", "z"].map((k, j) => {
            if (Math.abs(dir[k]) < 0.001) return Infinity;
            const edge = dir[k] > 0 ? [5.7, 4.8, 4.68][j] : [-5.7, 0, -4.68][j];
            return (edge - pos[k]) / dir[k];
          }),
        );
      }
      beam.scale.z = dist;
      beam.position.copy(pos).addScaledVector(dir, dist / 2);
      beam.quaternion.setFromUnitVectors(new V(0, 0, 1), dir);
      pos.addScaledVector(dir, dist);
      if (i < 3)
        dir.reflect(new V(0, 0, 1).applyEuler(this.mirrors[i].o.rotation));
    }
    if (aligned && this.stage === 2) {
      this.crystal.material = mat(green);
      this.finishTask(2);
    }
  }
  cockpit() {
    const p = group(this.scene, 0, 0, -16);
    this.wall(0, -16, 1.6, 1.8);
    cyl(p, steel, 0, 0.4, 0, 0.63, 0.8);
    box(p, dark, 0, 1, 0, 1.45, 0.31, 1.2);
    box(p, steel, 0, 1.55, 0.55, 1.38, 1.42, 0.29);
    label(p, "PILOT", 0, 1.82, 0.71, 1.8, gold);
    for (const k of [-1, 1]) {
      box(p, white, 0.74 * k, 1.22, 0, 0.17, 0.41, 1.4);
      box(p, gold, k * 0.47, 1.55, 0.71, 0.065, 1.31, 0.03);
    }
    this.target(p, "Enter pilot seat", () => flight(this), 3);
  }
  update(dt, k) {
    this.time += dt;
    if (this.remote) return fly(this, dt, k);
    animate(this, dt);
    if (this.stage === 0) this.panel.update(dt);
    if (this.stage === 1) this.hardware.update(dt);
  }
}
