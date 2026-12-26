import React, { useEffect, useRef, useState } from "react";
import { FiArrowRight, FiX } from "react-icons/fi";
import useMediaQuery from "../hooks/useMediaQuery";
import VoltBot from "./ui/VoltBot";

// one short, true line per stop on the page
const STOPS = [
  { id: "home", label: "Intro", line: "Hi, I'm Volt. I can walk you through Mazen's work, one section at a time." },
  { id: "about", label: "About", line: "This is Mazen: a front-end developer in Cairo, at CrocoIT since May 2024." },
  { id: "library", label: "Library", line: "Pull any book off the shelf. Each one opens a product he shipped, and you can turn its pages." },
  { id: "experience", label: "Experience", line: "Six products, all live. The ruler counts every month on the job." },
  { id: "projects", label: "Work", line: "Each case study shows its real mobile Lighthouse scores, good and bad." },
  { id: "skills", label: "Skills", line: "Pick a skill with a number on it to see which products used it." },
  { id: "resume", label: "Resume", line: "Short on time? The whole story fits on one page." },
  { id: "contact", label: "Contact", line: "That's the tour. Email is the fastest way to reach him." },
];
const CLOSED_KEY = "guide-closed";

function goTo(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = id === "home" ? 0 : el.getBoundingClientRect().top + window.pageYOffset - 70;
  window.scrollTo({ top, behavior: "smooth" });
}

/**
 * Volt: a small scripted guide. It greets the visitor, watches the pointer,
 * and offers the next section. Not a chat bot; every line is written by hand.
 */
function Guide() {
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [away, setAway] = useState(false);
  // the welcome sign: "idle" until Volt is first seen, "on" while it is held up, then "done"
  const [greet, setGreet] = useState("idle");
  const [docked, setDocked] = useState(false);
  const small = useMediaQuery("(max-width: 991px)");
  const botRef = useRef(null);
  const closedRef = useRef(false);

  // arrive once the preloader is gone, and say hello
  useEffect(() => {
    try {
      closedRef.current = window.sessionStorage.getItem(CLOSED_KEY) === "1";
    } catch (e) {
      closedRef.current = false;
    }
    const t = setTimeout(() => setReady(true), 1700);
    return () => clearTimeout(t);
  }, []);

  // which section is on screen; eyes glance the way the page is moving
  useEffect(() => {
    let raf = 0;
    let lastY = window.scrollY;
    let settle = 0;
    let look = 0;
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
      // (the page is one screen tall while the preloader holds it, so never at the very top)
      setAway(window.scrollY > 400 && window.scrollY + window.innerHeight > doc.scrollHeight - 160);
      // same line the mobile dock appears at (the hero is behind): there Volt rides in the dock
      const home = document.getElementById("home");
      const pastHero = home ? home.getBoundingClientRect().bottom < window.innerHeight * 0.6 : window.scrollY > 320;
      setDocked(pastHero);
      const bot = botRef.current;
      if (bot) {
        const dy = window.scrollY - lastY;
        // write the look direction only when it changes, not on every frame
        const dir = dy > 0 ? 1 : dy < 0 ? -1 : 0;
        if (dir && dir !== look) {
          look = dir;
          bot.style.setProperty("--ey", `${dir * 2.5}px`);
        }
        clearTimeout(settle);
        settle = setTimeout(() => {
          look = 0;
          bot.style.setProperty("--ey", "0px");
        }, 260);
      }
      lastY = window.scrollY;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(settle);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // eyes follow a mouse pointer
  useEffect(() => {
    let raf = 0;
    let last = null;
    const apply = () => {
      raf = 0;
      const bot = botRef.current;
      if (!bot || !last) return;
      const r = bot.getBoundingClientRect();
      const dx = last.clientX - (r.left + r.width / 2);
      const dy = last.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 240) * 3;
      bot.style.setProperty("--ex", `${((dx / d) * k).toFixed(2)}px`);
      bot.style.setProperty("--ey", `${((dy / d) * k).toFixed(2)}px`);
    };
    const onMove = (e) => {
      if (e.pointerType !== "mouse") return;
      last = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  // a new section: speak up again, unless the visitor asked for quiet
  // (wide screens only: on a phone the tip would sit on the content, so it opens on tap)
  // (and only once the welcome sign is back down)
  useEffect(() => {
    if (ready && greet === "done" && !closedRef.current && !small) setOpen(true);
  }, [at, ready, small, greet]);

  // on small screens an opened tip steps aside by itself, and when the section changes
  useEffect(() => {
    if (!small || !open) return undefined;
    const t = setTimeout(() => setOpen(false), 8000);
    return () => clearTimeout(t);
  }, [small, open]);
  const seenAt = useRef(0);
  useEffect(() => {
    if (small && seenAt.current !== at) setOpen(false);
    seenAt.current = at;
  }, [small, at]);

  const remember = (closed) => {
    closedRef.current = closed;
    try {
      window.sessionStorage.setItem(CLOSED_KEY, closed ? "1" : "0");
    } catch (e) {
      /* private mode: the choice just lasts for this page view */
    }
  };
  const close = () => {
    remember(true);
    setOpen(false);
  };
  const toggle = () => {
    if (open) close();
    else {
      remember(false);
      setGreet("done");
      setOpen(true);
    }
  };

  // wide screens: Volt lives in the hero console first, and steps out once the visitor scrolls on
  // (on phones it arrives together with the dock, once the hero is behind)
  const gone = away || (small ? !docked : at === 0);

  // the first time Volt is on screen it holds up a welcome sign for a few seconds
  useEffect(() => {
    if (ready && !gone && greet === "idle") setGreet("on");
  }, [ready, gone, greet]);
  useEffect(() => {
    if (greet !== "on") return undefined;
    const t = setTimeout(() => setGreet("done"), 4600);
    return () => clearTimeout(t);
  }, [greet]);
  const stop = STOPS[at];
  const next = STOPS[at + 1];

  return (
    <aside
      className={`guide ${ready ? "is-ready" : ""} ${open && !gone ? "is-open" : ""} ${gone ? "is-away" : ""} ${
        at === 0 ? "is-hero" : ""
      } ${greet === "on" && !gone ? "is-greet" : ""} ${small && docked ? "is-docked" : ""}`}
      aria-label="Page guide"
      inert={gone ? "" : undefined}
    >
      <div className="guide-bubble" role="status" aria-live="polite" inert={open && !gone ? undefined : ""}>
        <button type="button" className="guide-close" onClick={close} aria-label="Hide the guide's tips">
          <FiX aria-hidden="true" />
        </button>
        {/* re-keyed so each new line rises in */}
        <p className="guide-line" key={at}>
          {stop.line}
        </p>
        <button type="button" className="guide-next" onClick={() => goTo(next ? next.id : "home")}>
          {at === 0 ? "Start the tour" : next ? `Next: ${next.label}` : "Back to the top"}
          <FiArrowRight aria-hidden="true" />
        </button>
      </div>

      <span className="guide-sign" role="status">
        <strong>Welcome!</strong>
        <span>{small ? "I'm Volt. Tap me for a tour" : "I'm Volt, your guide here"}</span>
      </span>

      <button
        type="button"
        className="guide-bot"
        ref={botRef}
        onClick={toggle}
        aria-expanded={open}
        aria-label={open ? "Volt, the page guide. Hide tips" : "Volt, the page guide. Show tips"}
      >
        <VoltBot />
      </button>
    </aside>
  );
}

export default Guide;
