import React from "react";
import "./orbital.css";

// Each hemisphere is anchored to the viewport edge. All tracking marks are decorative.
function Hemisphere({ east }) {
  const id = east ? "outer" : "inner";
  return (
    <svg className={"hemisphere " + id} viewBox="0 0 500 500" fill="none">
      <defs>
        <radialGradient id={id + "-shade"} cx=".36" cy=".63" r=".686">
          <stop offset=".45" stopColor="#070d18" />
          <stop offset=".78" stopColor="currentColor" stopOpacity=".08" />
          <stop offset=".94" stopColor="currentColor" stopOpacity=".19" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".62" />
        </radialGradient>
        <linearGradient id={id + "-rim"} x1="0" y1="1" x2=".8" y2=".1">
          <stop stopColor="currentColor" stopOpacity="0" />
          <stop offset=".72" stopColor="currentColor" stopOpacity=".2" />
          <stop offset="1" stopColor="#effaff" />
        </linearGradient>
        <clipPath id={id + "-disc"}>
          <circle r="172" />
        </clipPath>
      </defs>
      <g transform="translate(250 250)">
        <circle r="172" fill={"url(#" + id + "-shade)"} />
        <g
          stroke="currentColor"
          strokeWidth=".85"
          clipPath={"url(#" + id + "-disc)"}
          transform="rotate(19)"
          opacity=".27"
        >
          {[20, 50, 80, 110, 140, 160, 170].map((r) => (
            <ellipse key={r} rx={r} ry="172" />
          ))}
          {Array.from({ length: 13 }, (_, i) => (
            <path key={i} d={"M-180 " + (i * 26 - 170) + " q180 55 360 0"} />
          ))}
        </g>
        <circle
          r="172"
          stroke={"url(#" + id + "-rim)"}
          strokeWidth="2.2"
          className="limb"
        />
        <g stroke="currentColor">
          <circle
            r="186"
            opacity=".53"
            strokeDasharray="1 7.116"
            strokeWidth="7"
          />
          <circle r="202" opacity=".29" />
          <circle r="235" opacity=".21" strokeDasharray="6 6" />
          <g className="sweep">
            <circle r="202" strokeDasharray="75 1194" strokeWidth="2" />
            <circle cx="202" r="5" fill="#e5f9ff" className="limb" />
            <circle cx="202" r="11" opacity=".6" />
          </g>
          <g transform="rotate(-31)">
            <ellipse rx="315" ry="52" opacity=".52" />
            <circle cx="252" cy="31" r="3.5" fill="currentColor" />
            <path d="M252 16v30m-15-15h30" opacity=".66" />
          </g>
        </g>
      </g>
    </svg>
  );
}

function StarChart({ variant }) {
  const points = {
    home: [
      [18, 132],
      [81, 94],
      [124, 105],
      [148, 63],
      [211, 79],
      [239, 27],
      [278, 41],
    ],
    ship: [
      [20, 93],
      [61, 109],
      [126, 50],
      [146, 89],
      [207, 108],
      [238, 55],
      [273, 28],
    ],
    planet: [
      [13, 125],
      [88, 63],
      [136, 80],
      [153, 35],
      [204, 51],
      [246, 110],
      [284, 121],
    ],
    crew: [
      [20, 96],
      [57, 44],
      [129, 78],
      [178, 51],
      [193, 122],
      [254, 84],
      [286, 91],
    ],
  }[variant];
  return (
    <svg
      viewBox="0 0 300 165"
      className="star-chart"
      fill="none"
      stroke="currentColor"
    >
      <path d="M7 79H299M170 3V160" strokeDasharray="2 6" opacity=".35" />
      <polyline points={points.join(" ")} opacity=".48" strokeWidth=".9" />
      {points.map(([x, y], i) => (
        <g key={i} transform={"translate(" + x + " " + y + ")"}>
          <circle r={i === 3 ? 3 : 1.8} fill="#e2f5ff" className="limb" />
          {i === 3 && (
            <>
              <circle r="12" opacity=".6" />
              <path d="M0 -21v13M0 8v13M-21 0h13M8 0h13" opacity=".78" />
            </>
          )}
        </g>
      ))}
    </svg>
  );
}
export function OrbitalFrame({ variant }) {
  return (
    <div className={"orbital-frame " + variant} aria-hidden="true">
      <Hemisphere />
      <Hemisphere east />
      <StarChart variant={variant} />
      <svg
        className="tracking-lines"
        viewBox="0 0 160 210"
        fill="none"
        stroke="currentColor"
      >
        <path d="M20 2V105L84 169H154M30 48V99L89 158H119" opacity=".44" />
        <path d="M20 10V45M96 169h21" strokeWidth="2" />
        <circle cx="20" cy="105" r="4" fill="currentColor" />
        <circle cx="20" cy="105" r="10" />
        {Array.from({ length: 14 }, (_, i) => (
          <path
            key={i}
            d={"M" + (14 + i * 8) + " 188v" + (i % 4 ? 5 : 12)}
            opacity=".65"
          />
        ))}
      </svg>
    </div>
  );
}
