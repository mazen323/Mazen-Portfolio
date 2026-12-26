import React, { useEffect, useRef } from "react";
import Blueprint from "./Blueprint";

const clamp = (v) => Math.min(1, Math.max(0, v));

/**
 * A breathing space between sections. A technical drawing of what comes next
 * is plotted stroke by stroke as you scroll through it, then a real command
 * types itself and prints its output.
 */
function ChapterBreak({ command, output, figure, n, total }) {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    const svg = root && root.querySelector(".bp");
    if (!svg) return undefined;
    const marks = Array.from(svg.querySelectorAll("[data-s]")).map((el) => ({
      el,
      s: Number(el.dataset.s),
      d: Number(el.dataset.d) || 0.35,
      fade: el.hasAttribute("data-fade"),
    }));
    const pen = svg.querySelector("[data-pen]");
    const readout = svg.querySelector("[data-readout]");
    const paint = (p) => {
      let tip = null; // the stroke being drawn right now
      marks.forEach((m) => {
        const t = clamp((p - m.s) / m.d);
        if (m.fade) {
          m.el.style.opacity = t;
        } else {
          m.el.style.strokeDashoffset = 1 - t;
          // a zero-length round dash still shows as a dot: hide until it starts
          m.el.style.opacity = t > 0 ? 1 : 0;
          if (t > 0 && t < 1 && (!tip || m.s > tip.m.s)) tip = { m, t };
        }
      });
      if (tip) {
        if (!tip.m.len) tip.m.len = tip.m.el.getTotalLength();
        const pt = tip.m.el.getPointAtLength(tip.t * tip.m.len);
        pen.setAttribute("transform", `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      }
      pen.style.opacity = tip ? 1 : 0;
      readout.textContent = p >= 1 ? "plotted" : `plot ${String(Math.round(p * 100)).padStart(3, "0")}%`;
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      paint(1);
      return undefined;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      // 0 as the drawing enters at the bottom, 1 once it sits in the upper third
      paint(clamp((vh * 0.96 - svg.getBoundingClientRect().top) / (vh * 0.62)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    // only follow the scroll while this break is near the screen
    const io = new IntersectionObserver(
      ([entry]) => {
        root.classList.toggle("is-near", entry.isIntersecting);
        if (entry.isIntersecting) {
          window.addEventListener("scroll", onScroll, { passive: true });
          onScroll();
        } else {
          window.removeEventListener("scroll", onScroll);
        }
      },
      { rootMargin: "20% 0px" }
    );
    paint(0);
    io.observe(root);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="chapter-break" aria-hidden="true" ref={ref} lang="en" dir="ltr">
      <div className="chapter-stack">
        {figure && <Blueprint name={figure} n={n} total={total} />}
        <div className="chapter-caption reveal" style={{ "--n": command.length }}>
          <span className="chapter-cmd">
            <span className="chapter-prompt">$</span>
            <span className="chapter-cmd-text">{command}</span>
            <span className="chapter-caret" />
          </span>
          <span className="chapter-output">{output}</span>
        </div>
      </div>
    </div>
  );
}

export default ChapterBreak;
