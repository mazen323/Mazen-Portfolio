import React from "react";

/**
 * Brand mark: the "MA" tape.
 * Mazen Ahmed's initials cut in ink on a slanted volt label with a hard
 * shadow: the same tape that carries "Front-End Developer" in the hero.
 * The crossbar of the A is the signal-orange dot, and it blinks like a
 * caret in the navbar. Theme-aware via CSS variables; the blink is off
 * for reduced motion.
 */
function Logo({ size = 38, className = "", animated = true }) {
  return (
    <svg
      className={`brand-logo ${animated ? "brand-logo--live" : ""} ${className}`}
      width={(size * 84) / 48}
      height={size}
      viewBox="0 0 84 48"
      role="img"
      aria-label="Mazen Ahmed logo"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g transform="skewX(-8) translate(6 0)">
        <rect x="5" y="7" width="74" height="38" rx="7" style={{ fill: "var(--text-primary)" }} />
        <rect
          x="1.5"
          y="3.5"
          width="74"
          height="38"
          rx="7"
          strokeWidth="1.5"
          style={{ fill: "var(--accent-fill)", stroke: "var(--text-primary)" }}
        />
        <g fill="none" strokeWidth="5" strokeLinejoin="miter" strokeMiterlimit="8" style={{ stroke: "var(--on-accent)" }}>
          <path d="M13 34V11l9 12.5L31 11v23" />
          <path d="M38 34L47.5 11L57 34" />
        </g>
        <rect className="brand-caret" x="45.1" y="26.5" width="4.8" height="4.8" rx="1.1" style={{ fill: "var(--accent-2)" }} />
      </g>
    </svg>
  );
}

export default Logo;
