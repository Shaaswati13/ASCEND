import React from "react";
import { formatTime } from "../core/Timing";
import "../debrief.css";

const commendations = [
  "Both oxygen feeds are stable. The crew can breathe safely again.",
  "All four systems are back online. Excellent repair work.",
  "Beam locked on target. Outstanding precision.",
  "Jump gate cleared. You brought the ship through the asteroid field.",
  "All four waypoints reached. Excellent driving.",
  "Three seals linked. You found a way through the shifting ruins.",
  "Crossing secured. Your counterweights held the bridge steady.",
  "Extraction reached. You outran the rockfalls.",
];

function Insignia({ failed }) {
  return (
    <svg
      className="insignia"
      viewBox="0 0 480 150"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="metal" x2="0" y2="1">
          <stop stopColor={failed ? "#ffded4" : "#fffce0"} />
          <stop offset=".56" stopColor={failed ? "#ff665e" : "#ffcd61"} />
          <stop offset="1" stopColor={failed ? "#fb213f" : "#cc792c"} />
        </linearGradient>
      </defs>
      <g transform="translate(240 75)">
        <circle
          className="orbitMarks"
          r="69"
          stroke="currentColor"
          strokeDasharray="1 6.225"
          strokeWidth="5"
        />
        <circle r="61" stroke="currentColor" opacity=".55" />
        {[-1, 1].map((side) => (
          <g key={side} transform={"scale(" + side + " 1)"}>
            <path
              d="M76 0H224M76 -24H196M76 24H196"
              stroke="currentColor"
              opacity=".32"
            />
            {failed ? (
              [0, 1, 2, 3].map((i) => (
                <path
                  key={i}
                  transform={"translate(" + i * 33 + " 0)"}
                  d="M112 -23L92 0 112 23H96L76 0 96 -23Z"
                  fill="url(#metal)"
                  opacity={1 - i * 0.2}
                />
              ))
            ) : (
              <g fill="url(#metal)">
                <path d="M70 -25H198L178 -9H74Z" />
                <path d="M74 -3H160L142 11H73Z" opacity=".86" />
                <path d="M72 17H125L108 29H67Z" opacity=".68" />
                <path d="M144 -53L147 -43 157 -40 147 -37 144 -27 141 -37 131 -40 141 -43Z" />
              </g>
            )}
          </g>
        ))}
        {failed ? (
          <g stroke="url(#metal)" strokeWidth="7" strokeLinejoin="round">
            <path d="M0 -49L49 36H-49Z" fill="#5f0c1a" />
            <path
              d="M0 -17V6M0 19V20"
              strokeLinecap="round"
              stroke="#fff1e8"
              strokeWidth="9"
            />
          </g>
        ) : (
          <>
            <path
              d="M0 -54L46 -27V23L0 55 -46 23V-27Z"
              fill="#122d40"
              stroke="url(#metal)"
              strokeWidth="3"
            />
            <path
              d="M0 -37L10 -12 37 -10 16 7 23 33 0 18 -23 33 -16 7 -37 -10 -10 -12Z"
              fill="url(#metal)"
            />
            <path
              d="M0 -37V1L-10 -12ZM37 -10L0 1 16 7ZM23 33L0 1V18ZM-23 33L0 1 -16 7ZM-37 -10L0 1 -10 -12Z"
              fill="#fff"
              opacity=".34"
            />
          </>
        )}
      </g>
    </svg>
  );
}
export default function Debrief({ g, screen, title, category, home }) {
  const paused = screen === "pause",
    failed = screen === "failed",
    i = g.level.stage;
  return (
    <section className={"dialog panel report " + screen}>
      <div className="eyebrow">{title}</div>
      {paused ? (
        <>
          <h1>Paused</h1>
          <p>
            WASD or arrows to move · Mouse to look · Shift to sprint · Space to
            jump
          </p>
          <p>
            {g.planet
              ? g.level.hint()
              : [
                  "E rotates a pipe",
                  "J K L N · Collect and install matching parts",
                  "E turns the mirror · Q adjusts tilt",
                  "E boards · Q/F roll · Shift boosts",
                ][i]}
          </p>
          <button className="primary" onClick={() => g.resume()}>
            Resume
          </button>
        </>
      ) : (
        <>
          <Insignia failed={failed} />
          <h1>{failed ? "MISSION FAILED" : "Mission Accomplished"}</h1>
          <p>{failed ? g.reason : commendations[i + (g.planet ? 4 : 0)]}</p>
          <div className="stats">
            <div>
              Time Taken<strong>{formatTime(g.elapsed)}</strong>
            </div>
            <div>
              Time Left<strong>{formatTime(g.duration - g.elapsed)}</strong>
            </div>
            <div>
              Hull Remaining<strong>{g.hull}%</strong>
            </div>
          </div>
        </>
      )}
      <button className={paused ? "chip" : "primary"} onClick={() => g.reset()}>
        {screen === "complete" ? "Play Again" : "Retry"}
      </button>
      <div className="returnButtons">
        <button className="chip" onClick={category}>
          Back to Category
        </button>
        <button className="chip" onClick={home}>
          Back to Hub
        </button>
      </div>
    </section>
  );
}
