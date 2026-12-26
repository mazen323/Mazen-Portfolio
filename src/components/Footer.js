import React, { useEffect, useRef, useState } from "react";
import { Container } from "react-bootstrap";
import { FiArrowUp, FiDownload } from "react-icons/fi";
import { FiArrowUpRight } from "./ui/Dir";
import { CV_FILE, CV_FILE_NAME, NAV_LINKS, PROFILE } from "../data/profile";
import useCairoTime from "../hooks/useCairoTime";
import Logo from "./Logo";
import VoltBot from "./ui/VoltBot";
import { L } from "../i18n";

// the library sits between About and Experience on the page, so it does here too
const LINKS = [NAV_LINKS[0], { id: "library", label: L("Library", "المكتبة") }, ...NAV_LINKS.slice(1)];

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
            <strong>{L("That's the whole tour.", "انتهت الجولة.")}</strong>{" "}
            {L("Thanks for reading all the way down.", "شكرًا لأنك قرأت حتى النهاية.")}
          </p>
          <a className="foot-top" href="#home" onClick={(e) => go(e, "home")}>
            {L("Back to top", "العودة إلى الأعلى")} <FiArrowUp aria-hidden="true" />
          </a>
        </div>

        <div className="foot-grid">
          <div className="foot-brand">
            <Logo size={44} animated={false} />
            <div>
              <h3 className="foot-name">{PROFILE.fullName}</h3>
              <p>
                {PROFILE.role} {L("at", "في")} {PROFILE.company}
              </p>
              <p className="foot-where">
                <span className="foot-dot" aria-hidden="true" />
                {PROFILE.location} · <time>{time}</time> {L("local", "بالتوقيت المحلي")}
              </p>
            </div>
          </div>

          <nav className="foot-col" aria-label={L("Footer", "روابط التذييل")}>
            <h4>{L("On this page", "في هذه الصفحة")}</h4>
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
            <h4>{L("Reach me", "تواصل معي")}</h4>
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
                  {L("Résumé (PDF)", "السيرة الذاتية (PDF)")} <FiDownload aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </Container>

      {/* the hero wordmark, fill and outline swapped: the page closes the way it opened */}
      <p className="foot-mark" aria-hidden="true">
        <span className="hero-name-outline">{L("Mazen", "مازن")}</span> <span>{L("Ahmed", "أحمد")}</span>
      </p>

      <Container>
        <div className="foot-base">
          <p>{L(`© ${year} Mazen Ahmed. All rights reserved.`, `© ${year} مازن أحمد. جميع الحقوق محفوظة.`)}</p>
          <p>
            {L("Hand-built with React & Three.js", "بُني يدويًا باستخدام React و Three.js")}
            <span className="footer-kbd">
              {" "}
              · {L("press", "اضغط")}{" "}
              <span dir="ltr">
                <kbd>Ctrl</kbd> <kbd>K</kbd>
              </span>
            </span>
          </p>
        </div>
      </Container>
    </footer>
  );
}

export default Footer;
