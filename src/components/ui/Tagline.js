import React, { useEffect, useRef } from "react";
import { L } from "../../i18n";

const LINES = L(
  [
    { text: "I take a storefront from the first component" },
    { text: "to production, then I measure the launch" },
    { text: "so the numbers do the talking", accent: 2 },
  ],
  [
    { text: "أبني المتجر من أول مكوّن" },
    { text: "حتى بيئة الإنتاج، ثم أقيس نتائج الإطلاق" },
    { text: "لتتحدث الأرقام عن نفسها", accent: 2 },
  ]
);

/**
 * One large statement between sections. Every word starts muted and switches
 * to full ink as it crosses a trigger line while the page scrolls.
 */
function Tagline() {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const words = Array.from(root.querySelectorAll(".tagline-w"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      words.forEach((w) => w.classList.add("is-on"));
      return undefined;
    }

    let next = 0; // words light up in reading order and stay lit
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.72;
      while (next < words.length && words[next].getBoundingClientRect().top < line) {
        words[next].classList.add("is-on");
        next += 1;
      }
      if (next >= words.length) stop();
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const stop = () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
    // only listen to scroll while the statement is on screen
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
      } else {
        window.removeEventListener("scroll", onScroll);
      }
    });
    io.observe(root);
    return () => {
      cancelAnimationFrame(raf);
      stop();
    };
  }, []);

  let n = 0;
  return (
    <section className="tagline" aria-label={L("How I work", "طريقتي في العمل")}>
      <p className="tagline-text container" ref={ref}>
        {LINES.map((line, li) => {
          const parts = line.text.split(" ");
          return (
            <span className="tagline-line" key={li}>
              {parts.map((word, wi) => {
                const accent = line.accent && wi >= parts.length - line.accent - 1;
                const i = n++;
                return (
                  <React.Fragment key={wi}>
                    <span
                      className={`tagline-w${accent ? " tagline-w--accent" : ""}`}
                      style={{ "--i": i % 4 }}
                    >
                      {word}
                    </span>{" "}
                  </React.Fragment>
                );
              })}
            </span>
          );
        })}
      </p>
    </section>
  );
}

export default Tagline;
