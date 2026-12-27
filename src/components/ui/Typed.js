import React, { useEffect, useMemo, useRef, useState } from "react";

/**
 * One answer being written: a short beat of searching, then the sentence
 * arrives a word at a time. Whole words, so Arabic letters never change
 * shape mid-word, and the pace follows the length: a short answer is not
 * slowed down and a long one never takes much more than a second.
 *
 * It owns its own ticking state, so the chat around it only re-renders when
 * the phase changes ("think" → "speak" → "idle"), not on every word.
 *
 * skipRef.current() finishes the sentence at once (the visitor tapped it).
 */
const THINK_MS = 340;
const TARGET_MS = 1300;

function Typed({ text, onPhase, onTick, skipRef }) {
  const words = useMemo(() => text.match(/\S+\s*/g) || [text], [text]);
  // how many words are on screen; -1 while searching
  const [n, setN] = useState(-1);
  const cb = useRef({});
  cb.current = { onPhase, onTick };

  useEffect(() => {
    const total = words.length;
    let wait = 0;
    let tick = 0;
    let alive = true;
    const phase = (p) => cb.current.onPhase && cb.current.onPhase(p);
    const finish = () => {
      if (!alive) return;
      alive = false;
      clearTimeout(wait);
      clearInterval(tick);
      setN(total);
      phase("idle");
    };
    if (skipRef) skipRef.current = finish;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return undefined;
    }
    setN(-1);
    phase("think");
    const step = Math.max(26, Math.min(64, TARGET_MS / total));
    wait = setTimeout(() => {
      let shown = 1;
      phase("speak");
      setN(shown);
      if (total <= 1) {
        finish();
        return;
      }
      tick = setInterval(() => {
        shown += 1;
        if (shown >= total) finish();
        else setN(shown);
      }, step);
    }, THINK_MS);
    return () => {
      alive = false;
      clearTimeout(wait);
      clearInterval(tick);
      if (skipRef) skipRef.current = null;
    };
  }, [words, skipRef]);

  // let the chat keep the newest words in view, without re-rendering it
  useEffect(() => {
    if (cb.current.onTick) cb.current.onTick();
  }, [n]);

  return (
    <>
      {/* the whole sentence for screen readers, the arriving words for the eye */}
      <span className="volt-sr">{text}</span>
      <span aria-hidden="true">
        {n < 0 ? (
          <span className="volt-dots">
            <i />
            <i />
            <i />
          </span>
        ) : (
          words.slice(0, n).map((w, i) => (
            // eslint-disable-next-line react/no-array-index-key
            <span className="typed-w" key={i}>
              {w}
            </span>
          ))
        )}
      </span>
    </>
  );
}

export default Typed;
