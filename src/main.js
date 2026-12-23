import * as T from "three";
import "./hub.css";
import "./style.css";
import GameManager from "./core/GameManager";

const canvas = document.querySelector("#view");
const renderer = new T.WebGLRenderer({ canvas, antialias: true });
const game = new GameManager(canvas);
function resize() {
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
  renderer.setSize(innerWidth, innerHeight);
  game.camera.aspect = innerWidth / innerHeight;
  game.camera.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();
let last = 0;
renderer.setAnimationLoop((ms) => {
  const dt = Math.min(0.04, (ms - last) / 1000);
  last = ms;
  if (game.playing) {
    game.update(dt);
    const l = game.level;
    renderer.shadowMap.enabled = game.planet;
    renderer.render(l.remote === "flight" ? l.space : l.scene, game.camera);
  }
});
import "./archive.css";
import "./crew.css";
import "./mission.css";
