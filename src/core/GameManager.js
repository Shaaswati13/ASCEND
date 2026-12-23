import * as T from "three";
import FPSController from "./FPSController";
import InputManager from "./InputManager";
import AudioManager from "./AudioManager";
import Level1 from "../levels/level1";
import Level2 from "../levels/level2";

import HUD, { el } from "../ui/HUD";
import { shipSeconds } from "./Timing";
import Menus from "../ui/Hub";
export default class GameManager {
  camera = new T.PerspectiveCamera(72, innerWidth / innerHeight, 0.045, 700);
  fps = new FPSController(this.camera);
  audio = new AudioManager();
  hud = new HUD();
  planet = false;
  done = new Set();
  create(stage) {
    return this.planet ? new Level2(this, stage) : new Level1(this, stage);
  }

  constructor(canvas) {
    this.canvas = canvas;
    this.input = new InputManager(this, canvas);
    this.menu = new Menus(this);
  }
  toggle() {
    this.audio.start();
    this.audio.enabled = !this.audio.enabled;
    if (!this.audio.enabled) this.audio.stopEngine();
    localStorage.ascendSound = this.audio.enabled ? "on" : "off";
    this.audio.tone();
  }
  load(stage = 0, planet = false) {
    this.planet = planet;
    this.startRun(stage);
    this.resume();
  }
  startRun(stage) {
    this.audio.stopEngine();
    this.done.clear();
    this.level?.dispose();
    this.level = this.create(stage);
    this.level.spawn();
    this.duration = this.planet ? 180 : shipSeconds[stage];
    this.remaining = this.duration;
    this.last = performance.now();
    this.input.keys = {};
    this.hud.map.el.classList.remove("big");
    el("#breach").textContent = "";
    el("#damage").classList.remove("flash");
    this.hud.message("");
  }
  get hull() {
    const l = this.level;
    return this.planet ? (l.stage === 0 ? l.hull : l.suit) : l.health;
  }
  get elapsed() {
    return Math.round(this.duration - this.remaining);
  }
  resume() {
    this.last = performance.now();
    this.audio.start();
    this.input.keys = {};
    this.hud.map.el.classList.remove("big");
    el("main").hidden = true;
    el("#hud").hidden = false;
    this.playing = true;
    this.canvas
      .requestPointerLock()
      ?.catch(() => this.hud.message("Hold right mouse to look around", 4500));
  }
  pause(screen = "pause") {
    if (!this.playing) return;
    this.audio.stopEngine();
    this.playing = false;
    this.input.keys = {};
    document.exitPointerLock();
    el("main").hidden = false;
    el("#hud").hidden = true;
    this.menu.show(screen);
  }
  reset() {
    this.startRun(this.level.stage);
    if (!this.playing) this.resume();
  }
  fail(reason) {
    if (!this.playing) return;
    this.reason = reason;
    this.audio.finish(false);
    this.pause("failed");
  }
  get locked() {
    return this.level?.warp || this.level?.wreck;
  }
  win() {
    if (!this.playing) return;
    const l = this.level;
    if (!this.planet && l.stage === 3 && !l.warp) return;
    this.done.add(l.stage);
    this.audio.finish(true);
    this.pause("complete");
  }
  update(dt) {
    const now = performance.now(),
      l = this.level;
    const elapsed = (now - this.last) / 1000;
    if (!this.locked)
      this.remaining = Math.max(0, this.remaining - elapsed);
    this.last = now;
    if (!this.remaining) return this.fail("Time expired");
    // Catch up slow ship frames without letting a physics step tunnel through obstacles.
    const span = this.planet ? dt : Math.min(0.25, elapsed);
    const steps = Math.max(1, Math.ceil(span / 0.04));
    for (let i = 0; i < steps && this.playing; i++) {
      if (!l.remote) this.fps.update(span / steps, this.input.keys, l);
      l.update(span / steps, this.input.keys);
    }
    if (this.playing && this.hull <= 0 && !l.wreck)
      return this.fail("Hull lost");
    if (this.playing) this.hud.update(this);
  }
}
