import React, { useEffect, useRef } from "react";

/** Volt, the little robot: one drawing shared by the hero console and the page guide. */
function VoltBot() {
  const ref = useRef(null);

  // blink on a timer instead of an endless CSS animation: animating a shape
  // inside an SVG makes the browser redo style and layout on every frame
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let open = 0;
    const every = setInterval(() => {
      const el = ref.current;
      if (!el || document.hidden) return;
      el.classList.add("is-blink");
      open = setTimeout(() => el.classList.remove("is-blink"), 140);
    }, 4400 + Math.random() * 1200);
    return () => {
      clearInterval(every);
      clearTimeout(open);
    };
  }, []);

  return (
    <svg ref={ref} viewBox="0 0 76 76" aria-hidden="true" focusable="false">
      <path className="guide-ink-line guide-out-line" d="M34 14V6" />
      <circle className="guide-antenna" cx="34" cy="5" r="3.5" />
      <rect className="guide-ink guide-out" x="5" y="30" width="7" height="13" rx="2.5" />
      <rect className="guide-ink guide-out" x="56" y="30" width="7" height="13" rx="2.5" />
      <rect className="guide-ink guide-out" x="21" y="55" width="26" height="14" rx="5" />
      <g className="guide-arm">
        <path className="guide-ink-line guide-out-line guide-arm-line" d="M47 62L58 52" />
        <circle className="guide-hand" cx="60" cy="50" r="4" />
      </g>
      <rect className="guide-head" x="11" y="14" width="46" height="42" rx="11" />
      <rect className="guide-ink" x="17" y="22" width="34" height="22" rx="8" />
      <g className="guide-eyes">
        <circle className="guide-eye" cx="27" cy="33" r="4.2" />
        <circle className="guide-eye" cx="41" cy="33" r="4.2" />
      </g>
      <path className="guide-ink-line" d="M29 49q5 3.5 10 0" />
    </svg>
  );
}

export default VoltBot;
