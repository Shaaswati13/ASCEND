import { planetTasks } from "../levels/level2";
import { manifest } from "./Manifest";
import Minimap from "../core/Minimap";
import { tasks, hints } from "../levels/level1";
export const clock = (t) =>
  [Math.floor(Math.ceil(t) / 60), Math.ceil(t) % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
export const el = (s) => document.querySelector(s);
export default class HUD {
  map = new Minimap();
  message(s, ms = 2300) {
    clearTimeout(this.timer);
    el("#notice").textContent = s;
    this.timer = setTimeout(() => (el("#notice").textContent = ""), ms);
  }
  update(g) {
    const l = g.level,
      i = l.stage;
    const hint = g.planet
      ? l.hint()
      : l.remote === "flight"
        ? "WASD steer · Q/F roll · Shift boost · Dodge red locks and center on the gate."
        : i === 1
          ? l.hardware.hint()
          : hints[i];
    el("#clock").textContent = clock(g.remaining);
    el("#clock").classList.toggle("urgent", g.remaining < 20);
    const title =
      "<small>ASCEND</small><h2>" +
      (g.planet ? planetTasks : tasks)[i] +
      "</h2>" +
      hint;
    if (this.title !== title) {
      this.title = title;
      el("#task").innerHTML = title;
    }
    el("#meter").textContent =
      "HULL " + g.hull + "%" + (l.status ? "  ·  " + l.status : "");
    el("#meter").style.setProperty("--hull", g.hull + "%");
    const t =
      l.remote === "rover" || (!g.planet && i === 1)
        ? null
        : !l.remote &&
          (l.carry ? { name: "Place counterweight" } : g.input.focus(l));
    const belt = !g.planet && i === 1 ? l.hardware : null;
    const prompt = belt ? belt.prompt() : t ? "[ E ]  " + t.name : "";
    el("#dot").classList.toggle("active", !!prompt);
    el("#prompt").textContent = prompt;
    const blind = g.planet && i === 1;
    this.map.el.hidden = blind;
    const inventory = el("#inventory");
    inventory.hidden = !belt;
    if (belt) {
      const html = manifest(belt);
      if (this.manifest !== html) {
        this.manifest = html;
        inventory.innerHTML = html;
      }
    }
    el("#shortcuts").textContent =
      "B  Back to Category    H  Back to Hub    V  SFX " +
      (g.audio.enabled ? "On" : "Off");
    el("footer").hidden = blind;
    if (!blind) this.map.draw(l);
  }
}
