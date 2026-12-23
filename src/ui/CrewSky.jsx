import React from "react";

export function Signal({ won }) {
  return (
    <svg viewBox="0 0 240 68" className="crew-signal" aria-hidden="true">
      <g fill="currentColor">
        {[-1, 1].map((k) => (
          <g key={k} transform={"translate(120 34) scale(" + k + " 1)"}>
            {won ? (
              <path d="M35 -8H104L91 2H35ZM35 7H78L64 16H31ZM67 -29L70 -21 78 -18 70 -15 67 -7 64 -15 56 -18 64 -21Z" />
            ) : (
              [0, 1, 2].map((i) => (
                <path
                  key={i}
                  opacity={1 - i * 0.26}
                  transform={"translate(" + i * 22 + " 0)"}
                  d="M39 0L52 -14H63L50 0 63 14H52Z"
                />
              ))
            )}
          </g>
        ))}
      </g>
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {won ? (
          <>
            <circle cx="120" cy="34" r="28" />
            <path d="M107 34L116 43 134 24" strokeWidth="6" />
          </>
        ) : (
          <path d="M120 5L151 60H89ZM120 25V39M120 49V50" />
        )}
      </g>
    </svg>
  );
}
