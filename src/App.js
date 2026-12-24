import React, { Suspense, lazy, useState, useEffect } from "react";
import Preloader from "./components/Pre";
import Navbar from "./components/Navbar";
import Home from "./components/Home/Home";
import About from "./components/About/About";
import Experience from "./components/Experience/Experience";
import Library from "./components/Library/Library";
import Projects from "./components/Projects/Projects";
import Skills from "./components/Skills/Skills";
import Resume from "./components/Resume/ResumeNew";
import Contact from "./components/Contact/Contact";
import Footer from "./components/Footer";
import CommandPalette from "./components/CommandPalette";
import MobileDock from "./components/MobileDock";
import Guide from "./components/Guide";
import ChapterBreak from "./components/ui/ChapterBreak";
import Tagline from "./components/ui/Tagline";
import { BrowserRouter as Router } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import "bootstrap/dist/css/bootstrap.min.css";
import "./style.css";
import "./sections.css";

// three.js is most of the bundle: load the background scene in its own chunk
// so the text and layout paint first
const ParticleField = lazy(() => import("./components/three/ParticleField"));

function App() {
  const [load, updateLoad] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => updateLoad(false), 900);
    return () => clearTimeout(timer);
  }, []);

  // Reveal sections on scroll.
  useEffect(() => {
    if (load) return undefined;

    const els = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [load]);

  // Spotlight glow: cards with .spotlight track the pointer via CSS vars.
  useEffect(() => {
    // at most one layout read + style write per frame
    let last = null;
    let raf = 0;
    const apply = () => {
      raf = 0;
      const card = last.target.closest && last.target.closest(".spotlight");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${last.clientX - r.left}px`);
      card.style.setProperty("--my", `${last.clientY - r.top}px`);
    };
    const onMove = (e) => {
      if (e.pointerType !== "mouse") return; // no hover glow on touch
      last = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  // Magnetic buttons: [data-magnetic] leans toward a mouse pointer.
  useEffect(() => {
    if (
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }
    const els = Array.from(document.querySelectorAll("[data-magnetic]"));
    const move = (e) => {
      const el = e.currentTarget;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.3;
      const y = (e.clientY - r.top - r.height / 2) * 0.4;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    };
    const leave = (e) => {
      e.currentTarget.style.transform = "";
    };
    els.forEach((el) => {
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
    });
    return () =>
      els.forEach((el) => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      });
  }, []);

  return (
    <Router basename={process.env.PUBLIC_URL}>
      <Preloader load={load} />
      <Suspense fallback={null}>
        <ParticleField />
      </Suspense>
      <CommandPalette />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="App" id={load ? "no-scroll" : "scroll"}>
        <Navbar />
        <ScrollToTop />

        <main id="main">
          <section id="home" aria-label="Intro">
            <Home />
          </section>
          <ChapterBreak n={1} total={7} figure="about" command="whoami" output="mazen-ahmed · front-end developer · cairo" />
          <section id="about" className="page-section" aria-label="About">
            <About />
          </section>
          <Tagline />
          <ChapterBreak n={2} total={7} figure="library" command="ls ~/library" output="6 products · 4 volumes about me" />
          <section id="library" className="page-section" aria-label="Library">
            <Library />
          </section>
          <ChapterBreak n={3} total={7} figure="experience" command="git log --graph" output="may 2024 → present · 6 products shipped" />
          <section id="experience" className="page-section" aria-label="Experience">
            <Experience />
          </section>
          <ChapterBreak n={4} total={7} figure="projects" command="ls ~/projects" output="6 client products · 6 personal projects" />
          <section id="projects" className="page-section" aria-label="Selected work">
            <Projects />
          </section>
          <ChapterBreak n={5} total={7} figure="skills" command="npm ls --depth=0" output="react · next · magento2 · graphql · typescript" />
          <section id="skills" className="page-section" aria-label="Skills">
            <Skills />
          </section>
          <ChapterBreak n={6} total={7} figure="resume" command="open resume.pdf" output="1 page · pdf · ats-friendly" />
          <section id="resume" className="page-section" aria-label="Resume">
            <Resume />
          </section>
          <ChapterBreak n={7} total={7} figure="contact" command="mail mazen" output="→ mazen.ahmed.dev@gmail.com" />
          <section id="contact" className="page-section" aria-label="Contact">
            <Contact />
          </section>
        </main>

        <Footer />
        <MobileDock />
        <Guide />
      </div>
    </Router>
  );
}

export default App;
