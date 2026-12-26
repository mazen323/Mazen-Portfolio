import React from "react";
import { Container } from "react-bootstrap";
import { AiFillGithub } from "react-icons/ai";
import { FaLinkedinIn } from "react-icons/fa";
import { FiArrowDown } from "react-icons/fi";
import { FiArrowDownRight, FiArrowUpRight } from "../ui/Dir";
import VoltCard from "./VoltCard";
import Ticker from "./Ticker";
import useCairoTime from "../../hooks/useCairoTime";
import CountUp from "../ui/CountUp";
import { PROFILE } from "../../data/profile";
import { L } from "../../i18n";
import cvThumb from "../../Assets/cv-preview.webp";

function scrollTo(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth" });
}

function Home() {
  const time = useCairoTime();

  return (
    <div className="hero">
      {/* signature name — first in the DOM for SEO; placed visually by CSS order */}
      <h1 className="hero-name" aria-label={`${PROFILE.name}, ${PROFILE.role}`}>
        <span className="hero-name-row" aria-hidden="true">
          <span className="hero-name-solid">{L("Mazen", "مازن")}</span>
          <span className="hero-name-outline">{L("Ahmed", "أحمد")}</span>
          <a
            className="hero-name-arrow"
            href="#about"
            tabIndex={-1}
            onClick={(e) => {
              e.preventDefault();
              scrollTo("about");
            }}
          >
            <FiArrowUpRight />
          </a>
        </span>
      </h1>

      {/* phones: the role as a full-width tape under the name (the h1 already says it for screen readers) */}
      <p className="hero-role" aria-hidden="true">
        <span>{PROFILE.role}</span>
      </p>

      <Container className="hero-inner">
        {/* status bar */}
        <div className="hero-meta hero-anim">
          <span className="hero-meta-item">
            <span className="hero-badge-dot" />
            <span>
              <span className="hide-sm">{L("Front-End Developer @ ", "مطوّر واجهات أمامية في ")}</span>
              {PROFILE.company}
            </span>
          </span>
          <span className="hero-meta-item hero-meta-time">
            <span>
              {L("Cairo", "القاهرة")}
              <span className="hide-sm">{L(", Egypt", "، مصر")}</span> ·{" "}
              <span dir="ltr">
                <time>{time}</time>
                <span className="hide-sm"> GMT+2</span>
              </span>
            </span>
          </span>
        </div>

        <div className="hero-grid">
          <div className="hero-copy">
            <p className="hero-kicker hero-anim" lang="en" dir="ltr">
              React.js <span>/</span> Next.js <span>/</span> Magento 2
            </p>
            <p className="hero-statement hero-anim">
              {L("I build storefronts and platforms that", "أبني متاجر ومنصات")}{" "}
              <em className="hero-hl">{L("load fast", "سريعة التحميل")}</em>
              {L(", read well and", "، سهلة القراءة،")}{" "}
              <em className="hero-hl hero-hl--alt">{L("ship to production.", "وجاهزة لبيئة الإنتاج.")}</em>
            </p>
            <ul className="hero-proof hero-anim" aria-label={L("Highlights", "أبرز الأرقام")}>
              <li>
                <strong>
                  <CountUp value={2} suffix="+" />
                </strong>
                <span>{L(`years at ${PROFILE.company}`, `سنوات في ${PROFILE.company}`)}</span>
              </li>
              <li>
                <strong>
                  <CountUp value={6} />
                </strong>
                <span>{L("apps in production", "تطبيقات على بيئة الإنتاج")}</span>
              </li>
              <li>
                <strong className="is-accent">
                  <CountUp value={98} />
                </strong>
                <span>{L("top Lighthouse score", "أعلى نتيجة Lighthouse")}</span>
              </li>
            </ul>

            <div className="hero-cta-row hero-anim">
              <button type="button" className="btn-gradient btn-lg" data-magnetic onClick={() => scrollTo("projects")}>
                {L("See the work", "شاهد الأعمال")} <FiArrowDownRight />
              </button>
              <button
                type="button"
                className="cv-teaser"
                onClick={() => scrollTo("resume")}
                aria-label={L("Jump to résumé section", "الانتقال إلى قسم السيرة الذاتية")}
              >
                <span className="cv-teaser-paper" aria-hidden="true">
                  <img src={cvThumb} alt="" width="820" height="1160" />
                </span>
                <span className="cv-teaser-text">
                  <strong>{L("My résumé", "سيرتي الذاتية")}</strong>
                  <span>{L("1 page · PDF · ATS-friendly", "صفحة واحدة · PDF · متوافقة مع ATS")}</span>
                </span>
                <span className="cv-teaser-go" aria-hidden="true">
                  <FiArrowDown />
                </span>
              </button>
              <div className="hero-social">
                <a href={PROFILE.github} target="_blank" rel="noreferrer" aria-label="GitHub">
                  <AiFillGithub />
                </a>
                <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                  <FaLinkedinIn />
                </a>
              </div>
            </div>
          </div>

          <div className="hero-audit hero-anim">
            <VoltCard />
          </div>
        </div>
      </Container>


      <Ticker />
    </div>
  );
}

export default Home;
