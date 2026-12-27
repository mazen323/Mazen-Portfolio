import React, { useEffect, useRef, useState } from "react";

/**
 * An empty field that shows it can be written in: example questions type
 * themselves out, one after another, with a caret. It sits over the input
 * (never inside it, so nothing is submitted by accident) and steps aside the
 * moment the visitor focuses the field.
 *
 * It only runs while it is on screen and the tab is visible, and it keeps
 * its ticking to itself: the chat around it does not re-render.
 */
const TYPE_MS = 46;
const ERASE_MS = 18;
const HOLD_MS = 1700;

function GhostPrompt({ lines }) {
  const ref = useRef(null);
  const [text, setText] = useState(lines[0]);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const el = ref.current;
    let seen = false;
    let timer = 0;
    let line = 0;
    let at = lines[0].length;
    let dir = -1;
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      setLive(seen);
    });
    io.observe(el);
    const step = () => {
      let wait = dir > 0 ? TYPE_MS : ERASE_MS;
      if (!seen || document.hidden) wait = 600;
      else if (dir > 0 && at >= lines[line].length) {
        dir = -1;
        wait = HOLD_MS;
      } else if (dir < 0 && at <= 0) {
        dir = 1;
        line = (line + 1) % lines.length;
        wait = 320;
      } else {
        at += dir;
        setText(lines[line].slice(0, at));
      }
      timer = setTimeout(step, wait);
    };
    // the first example is already written out: hold it, then start the round
    timer = setTimeout(step, HOLD_MS + 1200);
    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
  }, [lines]);

  return (
    <span className={`volt-ghost ${live ? "is-live" : ""}`} ref={ref} aria-hidden="true">
      <span>{text}</span>
      <i />
    </span>
  );
}

export default GhostPrompt;
