import React, { useEffect, useState } from "react";
import { FiArrowDown, FiArrowUp } from "react-icons/fi";

// every stop on the page, in order
const STOPS = [
  { id: "home", label: "Intro" },
  { id: "about", label: "About" },
  { id: "library", label: "Library" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Work" },
  { id: "skills", label: "Skills" },
  { id: "resume", label: "Resume" },
  { id: "contact", label: "Contact" },
];

function goTo(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = id === "home" ? 0 : el.getBoundingClientRect().top + window.pageYOffset - 70;
  window.scrollTo({ top, behavior: "smooth" });
}

/**
 * Small screens only: a thumb-reach bar that says where you are on a long page
 * and steps to the previous or next section.
 */
function MobileDock() {
  const [at, setAt] = useState(0);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.4;
      let current = 0;
      STOPS.forEach(({ id }, i) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = i;
      });
      setAt(current);
      const doc = document.documentElement;
      // hidden over the hero and once the footer is reached
      const home = document.getElementById("home");
      const pastHero = home ? home.getBoundingClientRect().bottom < window.innerHeight * 0.6 : window.scrollY > 320;
      setShown(pastHero && window.scrollY > 320 && window.scrollY + window.innerHeight < doc.scrollHeight - 160);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const next = STOPS[at + 1];

  return (
    <nav className={`dock ${shown ? "is-shown" : ""}`} aria-label="Section steps" inert={shown ? undefined : ""}>
      <button
        type="button"
        className="dock-btn"
        onClick={() => goTo(STOPS[at - 1].id)}
        disabled={at === 0}
        aria-label="Previous section"
      >
        <FiArrowUp aria-hidden="true" />
      </button>
      <span className="dock-label" aria-live="polite">
        <span className="dock-n">{next ? `next · ${next.label}` : "last stop"}</span>
        {/* re-keyed so the name rolls in when the section changes */}
        <span className="dock-name" key={at}>
          {STOPS[at].label}
        </span>
        <span className="dock-track" aria-hidden="true">
          <span style={{ transform: `scaleX(${(at + 1) / STOPS.length})` }} />
        </span>
      </span>
      <button
        type="button"
        className="dock-btn"
        onClick={() => goTo(STOPS[at + 1].id)}
        disabled={at === STOPS.length - 1}
        aria-label="Next section"
      >
        <FiArrowDown aria-hidden="true" />
      </button>
    </nav>
  );
}

export default MobileDock;
