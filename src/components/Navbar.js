import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { BsSunFill, BsMoonStarsFill } from "react-icons/bs";
import { FiCommand, FiFileText } from "react-icons/fi";
import { FiArrowUpRight, FiArrowRight } from "./ui/Dir";
import { AiFillGithub } from "react-icons/ai";
import { FaLinkedinIn } from "react-icons/fa";

import { useTheme } from "../context/ThemeContext";
import { NAV_LINKS, PROFILE } from "../data/profile";
import cvThumb from "../Assets/cv-preview.webp";
import { OPEN_PALETTE_EVENT } from "./CommandPalette";
import Logo from "./Logo";
import { L, RTL, switchLang } from "../i18n";

/** Both languages side by side, each in its own script; the marker sits on
    the current one and a press takes you to the other. */
function LangSwitch({ section, block }) {
  return (
    <button
      type="button"
      className={`lang-switch ${block ? "lang-switch--block" : ""} ${RTL ? "is-ar" : ""}`}
      onClick={() => switchLang(section)}
      aria-label={L("عرض الموقع بالعربية", "View this site in English")}
      lang={RTL ? "en" : "ar"}
      dir="ltr"
    >
      <span className="lang-thumb" aria-hidden="true" />
      <span className={`lang-opt ${RTL ? "" : "is-on"}`} lang="en" aria-hidden="true">
        {block ? "English" : "EN"}
      </span>
      <span className={`lang-opt ${RTL ? "is-on" : ""}`} lang="ar" aria-hidden="true">
        {block ? "العربية" : "ع"}
      </span>
    </button>
  );
}

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.pageYOffset - (id === "home" ? 0 : 80);
  window.scrollTo({ top, behavior: "smooth" });
}

function ThemeSwitch({ theme, toggleTheme }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={theme === "light"}
      className={`theme-toggle ${theme === "light" ? "is-light" : ""}`}
      onClick={toggleTheme}
      aria-label={
        theme === "dark" ? L("Switch to light mode", "التبديل إلى الوضع الفاتح") : L("Switch to dark mode", "التبديل إلى الوضع الداكن")
      }
    >
      <span className="theme-toggle-icon theme-toggle-moon">
        <BsMoonStarsFill />
      </span>
      <span className="theme-toggle-icon theme-toggle-sun">
        <BsSunFill />
      </span>
      <span className="theme-toggle-thumb" aria-hidden="true" />
    </button>
  );
}

/** The same two-sided control as the language toggle, for the theme. It
    lives in the mobile menu, where the bar has no room for it. */
function ThemeSeg({ theme, toggleTheme }) {
  const dark = theme === "dark";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      className={`lang-switch lang-switch--block ${dark ? "is-end" : ""}`}
      onClick={toggleTheme}
      aria-label={L("Dark mode", "الوضع الداكن")}
      dir="ltr"
    >
      <span className="lang-thumb" aria-hidden="true" />
      <span className={`lang-opt ${dark ? "" : "is-on"}`} aria-hidden="true">
        <BsSunFill /> {L("Light", "فاتح")}
      </span>
      <span className={`lang-opt ${dark ? "is-on" : ""}`} aria-hidden="true">
        <BsMoonStarsFill /> {L("Dark", "داكن")}
      </span>
    </button>
  );
}

/** Floating "island" navigation with a sliding active pill + full-screen mobile menu. */
function NavBar() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");
  const progressRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pill, setPill] = useState({ left: 0, width: 0, visible: false });
  const linkRefs = useRef({});
  const menuBtnRef = useRef(null);
  const { theme, toggleTheme } = useTheme();

  // scroll state: shrink, progress, active section
  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      setScrolled(window.scrollY > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      // written straight to the DOM: a state update here re-rendered the
      // whole navbar on every scroll frame
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      }
      let current = "home";
      NAV_LINKS.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (!el) return;
        // a section "starts" at its chapter break, if it has one
        const prev = el.previousElementSibling;
        const start = prev && prev.classList.contains("chapter-break") ? prev : el;
        if (start.getBoundingClientRect().top <= window.innerHeight * 0.35) current = id;
      });
      setActive(current);
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // sliding pill under the active link
  const measure = useCallback(() => {
    const el = linkRefs.current[active];
    if (!el) {
      setPill((p) => ({ ...p, visible: false }));
      return;
    }
    setPill({ left: el.offsetLeft, width: el.offsetWidth, visible: true });
  }, [active]);

  useLayoutEffect(() => {
    measure();
  }, [measure, scrolled]);

  useEffect(() => {
    window.addEventListener("resize", measure);
    // fonts can change link widths after first paint
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  // mobile menu: lock scroll, close on Escape, restore focus
  useEffect(() => {
    if (!menuOpen) return undefined;
    const btn = menuBtnRef.current;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      if (btn) btn.focus();
    };
  }, [menuOpen]);

  const go = (id) => {
    setMenuOpen(false);
    // let the overlay close before scrolling so the body is scrollable again
    setTimeout(() => scrollToSection(id), menuOpen ? 220 : 0);
  };

  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

  return (
    <>
      <header className={`site-nav ${scrolled ? "is-scrolled" : ""} ${menuOpen ? "is-open" : ""}`}>
        <div className="nav-island">
          <a
            href="#home"
            className="nav-brand"
            onClick={(e) => {
              e.preventDefault();
              go("home");
            }}
            aria-label={L("Mazen Ahmed, back to top", "مازن أحمد، العودة إلى الأعلى")}
          >
            <Logo size={36} />
            <span className="brand-cap" aria-hidden="true">
              <strong>{PROFILE.name}</strong>
              <span>{L("Front-End Dev", "مطوّر واجهات")}</span>
            </span>
          </a>

          <nav className="nav-links" aria-label={L("Primary", "التنقل الرئيسي")}>
            <span
              className="nav-pill"
              aria-hidden="true"
              style={{
                transform: `translateX(${pill.left}px)`,
                width: pill.width,
                opacity: pill.visible ? 1 : 0,
              }}
            />
            {NAV_LINKS.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                ref={(el) => (linkRefs.current[id] = el)}
                className={`nav-link-item ${active === id ? "is-active" : ""}`}
                aria-current={active === id ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  go(id);
                }}
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="cmdk-trigger"
              dir="ltr"
              onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}
              aria-label={L("Open command palette", "فتح لوحة الأوامر")}
            >
              <FiCommand className="cmdk-trigger-icon" />
              <kbd>{isMac ? "⌘" : "Ctrl"}</kbd>
              <kbd>K</kbd>
            </button>
            <LangSwitch section={active} />
            <ThemeSwitch theme={theme} toggleTheme={toggleTheme} />
            <a
              href="#resume"
              className="nav-cv"
              onClick={(e) => {
                e.preventDefault();
                go("resume");
              }}
            >
              <FiFileText /> <span>{L("Résumé", "السيرة")}</span>
            </a>
            <button
              type="button"
              ref={menuBtnRef}
              className={`burger ${menuOpen ? "is-open" : ""}`}
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? L("Close menu", "إغلاق القائمة") : L("Open menu", "فتح القائمة")}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
        <span ref={progressRef} className="scroll-progress" style={{ transform: "scaleX(0)" }} aria-hidden="true" />
      </header>

      <div
        id="mobile-menu"
        className={`mobile-menu ${menuOpen ? "is-open" : ""}`}
        aria-hidden={!menuOpen}
        inert={menuOpen ? undefined : ""}
      >
        <nav aria-label={L("Mobile", "قائمة الموبايل")}>
          <ol className="mobile-links">
            {NAV_LINKS.map(({ id, label }, i) => (
              <li key={id} style={{ transitionDelay: menuOpen ? `${80 + i * 60}ms` : "0ms" }}>
                <a
                  href={`#${id}`}
                  className={active === id ? "is-active" : ""}
                  aria-current={active === id ? "true" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    go(id);
                  }}
                >
                  <span className="mobile-n">0{i + 1}</span>
                  {label}
                  {active === id ? (
                    <span className="mobile-here">{L("You are here", "أنت هنا")}</span>
                  ) : (
                    <FiArrowUpRight className="mobile-arrow" aria-hidden="true" />
                  )}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="mobile-foot">
          <button type="button" className="cv-teaser cv-teaser--block" onClick={() => go("resume")}>
            <span className="cv-teaser-paper" aria-hidden="true">
              <img src={cvThumb} alt="" width="820" height="1160" />
            </span>
            <span className="cv-teaser-text">
              <strong>{L("View my résumé", "اطّلع على سيرتي الذاتية")}</strong>
              <span>{L("1 page · PDF · ATS-friendly", "صفحة واحدة · PDF · متوافقة مع ATS")}</span>
            </span>
            <FiArrowRight className="cv-teaser-arrow" aria-hidden="true" />
          </button>
          <div className="mobile-prefs">
            <div className="mobile-pref">
              <span className="mobile-pref-label">{L("Language", "اللغة")}</span>
              <LangSwitch section={active} block />
            </div>
            <div className="mobile-pref">
              <span className="mobile-pref-label">{L("Theme", "المظهر")}</span>
              <ThemeSeg theme={theme} toggleTheme={toggleTheme} />
            </div>
          </div>
          <div className="mobile-social">
            <a href={PROFILE.github} target="_blank" rel="noreferrer" aria-label="GitHub">
              <AiFillGithub />
            </a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <FaLinkedinIn />
            </a>
            <a href={`mailto:${PROFILE.email}`} className="mobile-mail">
              {PROFILE.email}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}

export default NavBar;
