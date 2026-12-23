import { asset } from "./assets";
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { OrbitalFrame } from "./OrbitalFrame";
import { Crew } from "./Crew";
import { shipSeconds, formatTime } from "../core/Timing";
import Debrief from "./Debrief";
const covers = import.meta.glob("../covers/*.jpg", {
  eager: true,
  import: "default",
});
const categories = [
  "Spacecraft Emergency",
  "Planetary Exploration and Adventure",
  "Crew Match",
];
export const titles = [
  "Oxygen Pipe Connection",
  "Critical Hardware Recovery and Assembly",
  "Optical Sensor Alignment",
  "Space Pursuit",
  "Rover Expedition",
  "Shifting Labyrinth",
  "Chasma Crossing",
  "Landslide Canyon",
];
const tags = [
  "Navigate the rocky frontier",
  "Find the three hidden seals",
  "Balance the moving platforms",
  "Dodge falling boulders",
];
const accents = ["#d8e3ec", "#d8e3ec", "#d8e3ec"];
function Sound({ g }) {
  const [on, set] = useState(g.audio.enabled);
  return (
    <button
      className="chip flex gap-2 items-center"
      aria-pressed={on}
      onClick={() => {
        g.toggle();
        set(g.audio.enabled);
      }}
    >
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <path d="M3 9H7L12 5V19L7 15H3Z" />
        <path
          d={
            on ? "M16 8Q20 12 16 16M19 5Q26 12 19 19" : "M16 9L22 15M16 15L22 9"
          }
        />
      </svg>
      SFX {on ? "On" : "Off"}
    </button>
  );
}
function Cover({ cover }) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <svg
        aria-hidden="true"
        className="schematic"
        viewBox="0 0 300 220"
        stroke="#7991aa"
        strokeWidth="1.2"
        fill="none"
      >
        <g transform="rotate(-24 150 110)">
          <path d="M21 110H279M150 26V194M40 87H125V133H40ZM175 87H260V133H175ZM135 60H165V160H135ZM135 63L150 43L165 63M125 99H135M165 99H175M125 121H135M165 121H175" />
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={"M" + (52 + i * 20) + " 87v46M" + (186 + i * 20) + " 87v46"}
            />
          ))}
          <circle cx="150" cy="110" r="66" strokeDasharray="4 6" />
        </g>
      </svg>
    );
  return (
    <img
      alt=""
      src={cover.startsWith("/") ? asset(cover) : covers["../covers/" + cover]}
      onError={() => setFailed(true)}
    />
  );
}
function Tile({ title, tag, cover, color, click }) {
  return (
    <button className="tile" onClick={click} style={{ "--tint": color }}>
      <div className="cover">
        <Cover key={cover} cover={cover} />
        <span className="badge">
          <svg width="15" height="15" viewBox="0 0 20 20" fill="currentColor">
            <circle cx="10" cy="6" r="4" />
            <path d="M3 18Q3 11 10 11T17 18Z" />
          </svg>
          1P
        </span>
      </div>
      <div className="caption">
        <div>
          <h2>{title}</h2>
          <p>{tag}</p>
        </div>
        <span className="play">
          <svg width="21" height="21" viewBox="0 0 20 20">
            <path
              fill="currentColor"
              d="M5 3Q5 2 6 2.5L18 9.3Q19 10 18 10.7L6 17.5Q5 18 5 17Z"
            />
          </svg>
        </span>
      </div>
    </button>
  );
}
function Hub({ g, screen }) {
  React.useLayoutEffect(() => {
    document.querySelector("main").scrollTop = 0;
  }, [screen]);
  const home = () => g.menu.show("home"),
    cat = screen === "planet" ? 1 : 0;
  const sub = screen === "planet" || screen === "ship",
    root = screen === "home";
  const launch = (i) => g.load(i, !!cat);
  const category = () => g.menu.show(g.planet ? "planet" : "ship");
  return (
    <div className="shell">
      {(root || sub || screen === "crew") && <OrbitalFrame variant={screen} />}
      <header className="flex items-center justify-between">
        <button
          onClick={home}
          className="brand flex items-center gap-3"
          aria-label="ASCEND home"
        >
          <svg width="41" height="36" viewBox="0 0 41 36" fill="currentColor">
            <path d="M1 34L20 1L40 34H32L20 13L8 34ZM14 34L20 23L26 34Z" />
          </svg>
          <span>ASCEND</span>
        </button>
        <Sound key={screen + g.audio.enabled} g={g} />
      </header>
      {screen === "crew" ? (
        <Crew key={g.menu.round} audio={g.audio} back={home} />
      ) : root || sub ? (
        <div className="launcher">
          {sub && (
            <button className="chip back" onClick={home}>
              ← Back
            </button>
          )}
          {sub && <div className="eyebrow">ASCEND</div>}
          <h1>{root ? "ASCEND" : categories[cat]}</h1>
          <p className="intro">
            {root ? "Choose a mission category" : "Choose a mission"}
          </p>
          <div
            className={
              "shelf grid grid-cols-1 sm:grid-cols-2 " +
              (root ? "lg:grid-cols-3" : "lg:grid-cols-4")
            }
          >
            {root
              ? categories.map((title, i) => (
                  <Tile
                    key={i}
                    title={title}
                    cover={
                      "/assets/hub/" +
                      ["spacecraft-bay", "rover-surface", "crew-archive"][i] +
                      ".jpg"
                    }
                    tag={
                      [
                        "4 missions · Play in any order",
                        "4 missions · Surface exploration",
                        "Space scientists · Deduction",
                      ][i]
                    }
                    color={accents[i]}
                    click={() => g.menu.show(["ship", "planet", "crew"][i])}
                  />
                ))
              : [0, 1, 2, 3].map((i) => (
                  <Tile
                    key={i}
                    title={titles[4 * cat + i]}
                    cover={4 * cat + i + ".jpg"}
                    tag={
                      cat
                        ? tags[i]
                        : formatTime(shipSeconds[i]) +
                          " · " +
                          [
                            "Route oxygen",
                            "Install four parts",
                            "Align three mirrors",
                            "Reach the gate",
                          ][i]
                    }
                    color={accents[cat]}
                    click={() => launch(i)}
                  />
                ))}
          </div>
        </div>
      ) : (
        <Debrief
          g={g}
          screen={screen}
          title={titles[g.level.stage + (g.planet ? 4 : 0)]}
          category={category}
          home={home}
        />
      )}
    </div>
  );
}
export default class Menus {
  constructor(g) {
    this.g = g;
    this.root = createRoot(document.querySelector("main"));
    this.show("home");
  }
  round = 0;
  show(screen) {
    if (screen === "crew") this.round++;
    if (this.screen) {
      this.g.audio.start();
      if (!["failed", "complete"].includes(screen)) this.g.audio.tone();
    }
    this.screen = screen;
    this.root.render(<Hub g={this.g} screen={screen} />);
  }
  back() {
    if (this.screen === "pause") this.g.resume();
    else if (this.screen !== "home" && this.screen !== "crew")
      this.show("home");
  }
}
