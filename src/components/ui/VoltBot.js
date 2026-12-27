import React, { memo, useEffect, useRef } from "react";

/**
 * Volt, the robot: a dark head, two eyes that follow the pointer, and a voice
 * line for a mouth. One drawing shared by the hero console, the page
 * assistant and the footer.
 *
 * state   what it is doing, for as long as it does it
 *   idle    it blinks, and tilts its head once in a while
 *   listen  the visitor is writing: eyes wide, turned to the field
 *   think   the eyes narrow and scan, the antenna pings
 *   speak   the mouth moves like a voice
 * cue     a one-off reaction, written "kind:any-changing-value"
 *   nod     it was just opened
 *   yes     it finished an answer
 *   hm      it had to ask what was meant, or is handing the question on
 *   no      the question is outside its job
 *
 * Nothing here loops in CSS. The moving parts are transitions toward values
 * this component sets (a new mouth shape every beat, the eyes' next stop),
 * so changing state mid-move always eases from where things are: no snap.
 * It writes to the DOM directly and never re-renders to animate.
 */
const HOLD = { nod: 1000, yes: 700, hm: 1500, no: 800 };
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function VoltBot({ state = "idle", cue = "" }) {
  const ref = useRef(null);

  // the looping part of a state: speaking and searching
  useEffect(() => {
    const el = ref.current;
    if (!el || still() || (state !== "speak" && state !== "think")) return undefined;
    const bars = el.querySelectorAll(".bot-mouth i");
    const eyes = el.querySelector(".bot-eyes");
    let side = 1;
    const beat =
      state === "speak"
        ? () => bars.forEach((b) => b.style.setProperty("--h", (0.22 + Math.random() * 0.78).toFixed(2)))
        : () => {
            side = -side;
            eyes.style.setProperty("--sx", `${side * 10}%`);
            // the hum leans to the side the eyes are on
            const left = side < 0;
            bars.forEach((b, i) => b.style.setProperty("--h", (i < 2 ? left : !left) ? "0.55" : "0.2"));
          };
    beat();
    const every = setInterval(beat, state === "speak" ? 130 : 480);
    return () => {
      clearInterval(every);
      // back to the resting shape set in the stylesheet, eased by its transition
      bars.forEach((b) => b.style.removeProperty("--h"));
      eyes.style.removeProperty("--sx");
    };
  }, [state]);

  // at rest: a blink, and every third time a tilt of the head
  useEffect(() => {
    const el = ref.current;
    if (!el || still() || (state !== "idle" && state !== "listen")) return undefined;
    let off = 0;
    let n = 0;
    const every = setInterval(() => {
      if (document.hidden) return;
      n += 1;
      const move = state === "idle" && n % 3 === 0 ? "is-nod" : "is-blink";
      el.classList.add(move);
      off = setTimeout(() => el.classList.remove(move), move === "is-nod" ? HOLD.nod : 140);
    }, 3600 + Math.random() * 1200);
    return () => {
      clearInterval(every);
      clearTimeout(off);
      el.classList.remove("is-blink");
    };
  }, [state]);

  // one-off reactions
  useEffect(() => {
    const el = ref.current;
    const kind = cue.split(":")[0];
    if (!el || !HOLD[kind] || still()) return undefined;
    const cls = `is-${kind}`;
    el.classList.remove("is-nod", "is-yes", "is-hm", "is-no");
    // restart the move if the same reaction is asked for twice in a row
    void el.offsetWidth;
    el.classList.add(cls);
    const off = setTimeout(() => el.classList.remove(cls), HOLD[kind]);
    return () => clearTimeout(off);
  }, [cue]);

  return (
    <span className="bot" data-state={state} ref={ref} aria-hidden="true">
      <span className="bot-in">
        <span className="bot-antenna">
          <i />
        </span>
        <span className="bot-ear" />
        <span className="bot-ear" />
        <span className="bot-head">
          <span className="bot-eyes">
            <i />
            <i />
          </span>
          <span className="bot-mouth">
            <i />
            <i />
            <i />
            <i />
          </span>
        </span>
      </span>
    </span>
  );
}

export default memo(VoltBot);
