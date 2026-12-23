import React, { useState } from "react";
import { roster, Portrait, questions } from "./Roster";
import { Signal } from "./CrewSky";
const LIMIT = 12;
const initial = Object.keys(questions)[0];
const first = (c) => Object.keys(questions[c])[0];
export function Crew({ audio, back }) {
  const [target, setTarget] = useState(() =>
      Math.floor(Math.random() * roster.length),
    ),
    [out, setOut] = useState([]),
    [log, setLog] = useState([]),
    [early, setEarly] = useState(false),
    [category, setCategory] = useState(initial),
    [q, setQ] = useState(first(initial)),
    [result, setResult] = useState(""),
    [player, setPlayer] = useState(1);
  const [round, setRound] = useState(0);
  const secret = roster[target],
    remaining = roster.filter((p) => !out.includes(p.i));
  const left = LIMIT - log.length,
    final = early || left === 0,
    one = remaining.length === 1,
    empty = remaining.length === 0;
  function reset(next = false) {
    setTarget(
      (target + 1 + Math.floor(Math.random() * (roster.length - 1))) %
        roster.length,
    );
    setPlayer(player + Number(next));
    setRound((n) => n + 1);
    setOut([]);
    setLog([]);
    setCategory(initial);
    setQ(first(initial));
    setResult("");
    setEarly(false);
    audio.tone();
    document.querySelector("main").scrollTop = 0;
  }
  function highlight() {
    document.querySelector("main").scrollTop = 0;
  }
  function ask() {
    if (final || result || empty) return;
    const yes = questions[category][q](secret);
    setLog((old) => (old.length >= LIMIT ? old : [{ q, yes }, ...old]));
    audio.answer(yes);
    if (left === 1) highlight();
  }
  function evaluate(i) {
    if (result || out.includes(i)) return;
    const win = i === target;
    setResult(win ? "MISSION ACCOMPLISHED" : "MISSION FAILED");
    audio.answer(win, true);
  }
  const won = result === "MISSION ACCOMPLISHED";
  function select(i) {
    if (final) return evaluate(i);
    audio.tone(450);
    if (one && !out.includes(i)) evaluate(i);
    else
      setOut((previous) =>
        previous.includes(i)
          ? previous.filter((n) => n !== i)
          : [...previous, i],
      );
  }
  return (
    <div className="match">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
        <div className="flex items-baseline gap-3 flex-wrap">
          <h1 className="crew-heading">Crew Match</h1>
          <span className={final ? "accent" : "muted"}>
            {empty
              ? "Click a card to restore it"
              : final
                ? "Select your final suspect on the board"
                : "Personnel archive"}
          </span>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button className="chip" onClick={back}>
            ← Back to Hub
          </button>
          <button
            className="chip"
            disabled={final || !!result}
            onClick={() => {
              setOut(empty ? [] : roster.map((p) => p.i));
              audio.tone(empty ? 660 : 390);
            }}
          >
            {empty ? "Restore All" : "Exclude All"}
          </button>
          <button className="chip" onClick={() => reset(true)}>
            Next Player
          </button>
        </div>
      </div>
      <div className="board" inert={!!result}>
        {/* Always five columns by six rows in archive order. */}
        <div
          key={round}
          className={
            "cards grid grid-cols-5 grid-rows-6 " + (final ? "guessing" : "")
          }
        >
          {roster.map((p) => (
            <button
              key={p.i}
              className={"face " + (out.includes(p.i) ? "out" : "")}
              aria-pressed={out.includes(p.i)}
              aria-label={p.name}
              disabled={final && out.includes(p.i)}
              onClick={() => select(p.i)}
            >
              <span className="front">
                <Portrait scientist={p} />
                <b>{p.name}</b>
              </span>
              <span className="reverse">Excluded</span>
              <span className="tip">
                {p.tags.join(" • ")}
                <span>{p.milestone}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="panel flex flex-col gap-3">
          <strong className="questionCount" aria-live="polite">
            Questions Left: {left} / {LIMIT}
          </strong>
          <div className="flex justify-between">
            <strong>{remaining.length} remaining</strong>
            <span className="accent">Player {player}</span>
          </div>
          <p className={final ? "accent" : "muted"} role="status">
            {empty
              ? "Restore a candidate to continue, or choose Restore All."
              : final
                ? "Guess mode. Click an open portrait to submit your answer."
                : one
                  ? "One candidate remains. Confirm below or restore a card."
                  : "Ask about the secret dossier. Click a card to exclude or restore it."}
          </p>
          <fieldset disabled={final || empty} className="grid gap-2">
            <label>
              Question category
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setQ(first(e.target.value));
                }}
              >
                {Object.keys(questions).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            <label>
              {category === "Milestones"
                ? "Which milestone?"
                : "Does this clue match?"}
              <select value={q} onChange={(e) => setQ(e.target.value)}>
                {Object.keys(questions[category]).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            {category === "Milestones" && <p className="fact">{q}</p>}
            <button className="chip" onClick={ask}>
              Ask flight bot
            </button>
          </fieldset>
          <div className="log" aria-live="polite">
            {log.length ? (
              log.map(({ q, yes }, i) => (
                <p key={i}>
                  {q}?{" "}
                  <strong style={{ color: yes ? "#a7daba" : "#ffa790" }}>
                    {yes ? "Yes" : "No"}
                  </strong>
                </p>
              ))
            ) : (
              <p>Flight bot ready. One of the 30 dossiers is selected.</p>
            )}
          </div>
          {one ? (
            <button
              className="primary"
              onClick={() => evaluate(remaining[0].i)}
            >
              Confirm Guess: {remaining[0].name}
            </button>
          ) : !final ? (
            <button
              className="primary"
              disabled={empty}
              onClick={() => {
                setEarly(true);
                highlight();
              }}
            >
              Make Final Guess
            </button>
          ) : left > 0 ? (
            <button className="chip" onClick={() => setEarly(false)}>
              Cancel Guess
            </button>
          ) : null}
        </div>
      </div>
      {result && (
        <div className={"veil crew-finish " + (won ? "hit" : "miss")}>
          <div
            className="panel dialog"
            role="dialog"
            aria-modal="true"
            aria-label={result}
          >
            <Signal won={won} />
            <h2>{result}</h2>
            <p className="crew-reply">
              {won
                ? "You found the mystery crew member!"
                : "Good try, explorer! The mystery crew member was…"}
            </p>
            <Portrait key={secret.i} scientist={secret} />
            <h3>{secret.name}</h3>
            <p className="fact">{secret.milestone}</p>
            <p className="muted">
              {log.length} of {LIMIT} questions used
            </p>
            <button autoFocus className="primary" onClick={() => reset()}>
              Play Again
            </button>
            <button className="chip" onClick={() => reset(true)}>
              Next Player
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
