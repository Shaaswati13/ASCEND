import * as T from "three";
import { V } from "./Helpers";
export default class BaseLevel {
  scene = new T.Scene();
  walls = [];
  targets = [];
  rooms = [];
  time = 0;
  constructor(game) {
    this.game = game;
    this.camera = game.camera;
    this.audio = game.audio;
  }
  wall(x, z, w, d) {
    const b = { x, z, w, d };
    this.walls.push(b);
    return b;
  }
  target(mesh, name, action, stage) {
    mesh.userData.target = { name, action, stage };
    this.targets.push(mesh);
  }
  dispose() {
    for (const scene of [this.scene, this.space])
      scene?.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        if (o.geometry && !o.isSprite) o.geometry.dispose();
        if (o.material?.map && !o.isSprite) {
          o.material.map.dispose();
          o.material.dispose();
        }
      });
  }
}
