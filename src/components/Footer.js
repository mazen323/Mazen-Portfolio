import React, { useEffect, useRef, useState } from "react";
import { Container } from "react-bootstrap";
import { FiArrowUp, FiArrowUpRight, FiDownload } from "react-icons/fi";
import { CV_FILE, CV_FILE_NAME, NAV_LINKS, PROFILE } from "../data/profile";
import useCairoTime from "../hooks/useCairoTime";
import Logo from "./Logo";
import VoltBot from "./ui/VoltBot";

// the library sits between About and Experience on the page, so it does here too
const LINKS = [NAV_LINKS[0], { id: "library", label: "Library" }, ...NAV_LINKS.slice(1)];

function go(e, id) {
  e.preventDefault();
  if (id === "home") window.scrollTo({ top: 0, behavior: "smooth" });
  else {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }
}

function Footer() {
  const year = new Date().getFullYear();
  const time = useCairoTime();
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  // Volt waves goodbye when the footer comes into view (not forever, off screen)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.2 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <footer className={`footer foot ${seen ? "is-seen" : ""}`} ref={ref}>
      <Container>
        {/* Volt signs off: the guide's last line lives here, where the tour ends */}
        <div className="foot-bye">
          <span className="foot-bot" aria-hidden="true">
            <VoltBot />
          </span>
          <p>
            <strong>That's the whole tour.</strong> Thanks for reading all the way down.
          </p>
          <a className="foot-top" href="#home" onClick={(e) => go(e, "home")}>
            Back to top <FiArrowUp aria-hidden="true" />
          </a>
        </div>

        <div className="foot-grid">
          <div className="foot-brand">
            <Logo size={40} animated={false} />
            <div>
              <h3 className="foot-name">{PROFILE.fullName}</h3>
              <p>
                {PROFILE.role} at {PROFILE.company}
              </p>
              <p className="foot-where">
                <span className="foot-dot" aria-hidden="true" />
                {PROFILE.location} · <time>{time}</time> local
              </p>
            </div>
          </div>

          <nav className="foot-col" aria-label="Footer">
            <h4>On this page</h4>
            <ul className="foot-links">
              {LINKS.map((l, i) => (
                <li key={l.id}>
                  <a href={`#${l.id}`} onClick={(e) => go(e, l.id)}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="foot-col">
            <h4>Reach me</h4>
            <ul className="foot-reach">
              <li>
                <a className="foot-mail" href={`mailto:${PROFILE.email}`}>
                  {PROFILE.email}
                </a>
              </li>
              <li>
                <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">
                  LinkedIn <FiArrowUpRight aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href={PROFILE.github} target="_blank" rel="noopener noreferrer">
                  GitHub <FiArrowUpRight aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href={CV_FILE} download={CV_FILE_NAME}>
                  Résumé (PDF) <FiDownload aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </Container>

      {/* the hero wordmark, fill and outline swapped: the page closes the way it opened */}
      <p className="foot-mark" aria-hidden="true">
        <span className="hero-name-outline">Mazen</span> <span>Ahmed</span>
      </p>

      <Container>
        <div className="foot-base">
          <p>© {year} Mazen Ahmed. All rights reserved.</p>
          <p>
            Hand-built with React &amp; Three.js
            <span className="footer-kbd">
              {" "}
              · press <kbd>Ctrl</kbd> <kbd>K</kbd>
            </span>
          </p>
        </div>
      </Container>
    </footer>
  );
}

export default Footer;
