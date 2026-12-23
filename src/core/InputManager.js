import * as T from "three";
export default class InputManager {
  active = {};
  physical = {};
  ray = new T.Raycaster(undefined, undefined, 0, 4);
  constructor(g, canvas) {
    const act = () => {
      if (!g.playing || g.locked || (!g.planet && g.level.stage === 1)) return;
      if (g.level.remote === "rover") return g.level.exit();
      if (g.level.carry) return g.level.place();
      if (!g.level.remote) this.focus(g.level)?.action();
    };
    addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      const k = e.code;
      if (g.playing && (k.startsWith("Arrow") || k === "Space" || k === "Tab"))
        e.preventDefault();
      if (e.repeat) return;
      if (k === "Escape") {
        if (g.playing) g.pause();
        else g.menu.back();
        return;
      }
      if (!g.playing) {
        const screen = g.menu.screen;
        if (k === "KeyV")
          return document.querySelector("header [aria-pressed]")?.click();
        if (k === "KeyH") return g.menu.show("home");
        if (["pause", "complete", "failed"].includes(screen)) {
          if (k === "KeyR") return g.reset();
          if (k === "KeyB") return g.menu.show(g.planet ? "planet" : "ship");
        } else if (k === "KeyB") g.menu.show("home");
        else if (k === "KeyR" && screen === "crew") g.menu.show("crew");
        return;
      }
      if (g.locked) return;
      this.physical[k] = this.keys[k] = true;
      this.syncMovement();
      if (!g.planet && g.level.stage === 1 && /^Key[JKLN]$/.test(k))
        return g.level.hardware.use(k);
      if (!g.planet && g.level.stage === 2 && k === "KeyQ")
        return this.focus(g.level)?.tilt?.();
      if (k === "KeyV") g.toggle();
      if (k === "KeyB" || k === "KeyH")
        return g.pause(k === "KeyH" ? "home" : g.planet ? "planet" : "ship");
      if (k === "KeyE") act();
      if (k === "KeyR") g.reset();
      if (!g.hud.map.el.hidden && (k === "KeyM" || k === "Tab"))
        g.hud.map.toggle();
    });
    addEventListener("keyup", (e) => {
      delete this.physical[e.code];
      delete this.keys[e.code];
      this.syncMovement();
    });
    canvas.addEventListener("mousedown", (e) => {
      if (e.button === 0) act();
    });
    addEventListener("mousemove", (e) => {
      if (
        g.playing &&
        !g.locked &&
        !g.level.remote &&
        (document.pointerLockElement || e.buttons === 2)
      )
        g.fps.look(e.movementX, e.movementY);
    });
    canvas.oncontextmenu = (e) => e.preventDefault();
    addEventListener("blur", () => g.pause());
    document.onpointerlockchange = () => {
      if (!document.pointerLockElement) g.pause();
    };
  }
  get keys() {
    return this.active;
  }
  set keys(value) {
    this.active = value;
    this.physical = {};
  }
  syncMovement() {
    for (const [dir, key] of Object.entries({
      Up: "W",
      Down: "S",
      Left: "A",
      Right: "D",
    }))
      this.active["Key" + key] = !!(
        this.physical["Key" + key] || this.active["Arrow" + dir]
      );
  }
  focus(l) {
    l.camera.updateMatrixWorld();
    this.ray.setFromCamera({ x: 0, y: 0 }, l.camera);
    const hits = this.ray.intersectObjects(l.scene.children, true);
    for (const { object } of hits) {
      if (
        !object.visible ||
        object.isSprite ||
        object.isPoints ||
        object.material.transparent ||
        object.userData.ignore
      )
        continue;
      let o = object;
      while (o && !o.userData.target) o = o.parent;
      const t = o?.userData.target;
      return t?.stage === l.stage ? t : null;
    }
  }
}
