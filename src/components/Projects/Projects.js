import React, { useEffect, useRef, useState } from "react";
import { Container } from "react-bootstrap";
import { FiCheck, FiGithub, FiExternalLink, FiLock, FiChevronDown } from "react-icons/fi";
import { FiArrowUpRight } from "../ui/Dir";
import SectionHeader from "../ui/SectionHeader";
import LighthouseRing from "../ui/LighthouseRing";
import { CASE_STUDIES, SIDE_PROJECTS, lhLabel } from "../../data/profile";
import { L } from "../../i18n";

function BrowserShot({ project, index }) {
  return (
    <figure className="case-shot">
      <a
        className="browser"
        href={project.url}
        target="_blank"
        rel="noreferrer"
        dir="ltr"
        aria-label={L(`Visit ${project.name} (opens in a new tab)`, `زيارة ${project.name} (يفتح في تبويب جديد)`)}
      >
        <div className="browser-bar">
          <span className="terminal-dot red" />
          <span className="terminal-dot yellow" />
          <span className="terminal-dot green" />
          <span className="browser-url">
            <FiLock /> {project.domain}
          </span>
          <span className="browser-live" lang="en">
            <i aria-hidden="true" /> Live
          </span>
        </div>
        <div className="browser-view">
          <img src={project.image} alt={L(`${project.name} homepage`, `الصفحة الرئيسية لموقع ${project.name}`)} width="1200" height="558" loading="lazy" decoding="async" />
          <span className="browser-cta" dir={L("ltr", "rtl")}>
            {L("Visit live site", "زيارة الموقع")} <FiArrowUpRight />
          </span>
        </div>
      </a>
      <figcaption>
        <span>
          {L("Fig.", "شكل")} {String(index + 1).padStart(2, "0")}
        </span>
        {L(`${project.domain} home, in production`, `واجهة ${project.domain} على بيئة الإنتاج`)}
      </figcaption>
    </figure>
  );
}

function CaseStudy({ project, index }) {
  const [open, setOpen] = useState(false);
  const articleRef = useRef(null);
  const pointsId = `case-points-${project.id}`;

  // Toggle via classList: re-rendering className would wipe the
  // "is-visible" class the reveal observer adds, hiding the card.
  useEffect(() => {
    articleRef.current?.classList.toggle("is-open", open);
  }, [open]);

  return (
    <article
      ref={articleRef}
      id={`case-${project.id}`}
      className={`case ${index % 2 ? "case--flip" : ""} reveal`}
    >
      <BrowserShot project={project} index={index} />

      <div className="case-body">
        <span className="case-cat">
          <span className="case-call" lang="en" dir="ltr">
            MZ · {String(index + 1).padStart(2, "0")}
          </span>
          {project.category}
        </span>
        <h3 className="case-title">{project.name}</h3>
        <p className="case-summary">{project.summary}</p>

        <button
          type="button"
          className="case-more"
          aria-expanded={open}
          aria-controls={pointsId}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? L("Hide details", "إخفاء التفاصيل") : `${L("What I did", "ما قمت به")} · ${project.points.length}`}
          <FiChevronDown aria-hidden="true" />
        </button>
        <ul className="case-points" id={pointsId}>
          {project.points.map((pt) => (
            <li key={pt}>
              <FiCheck aria-hidden="true" /> {pt}
            </li>
          ))}
        </ul>

        {(project.lighthouse.length > 0 || project.vitals) && (
          <div className="case-metrics">
            {project.lighthouse.map((m) => (
              <LighthouseRing key={m.label} score={m.score} label={lhLabel(m.label)} />
            ))}
            {project.vitals &&
              project.vitals.map((v) => (
                <div className="vital" key={v.label}>
                  <strong>{v.value}</strong>
                  <span>{v.label}</span>
                </div>
              ))}
            <span className="case-metrics-note">{L("Mobile Lighthouse", "Lighthouse على الموبايل")}</span>
          </div>
        )}

        {project.perfNote && (
          <p className="audit-note case-note">{project.perfNote}</p>
        )}

        <div className="case-foot">
          <div className="chip-row">
            {project.stack.map((s) => (
              <span className="chip" key={s}>
                {s}
              </span>
            ))}
          </div>
          <a
            className="text-link"
            href={project.url}
            target="_blank"
            rel="noreferrer"
          >
            {L("Visit", "زيارة")} {project.domain} <FiArrowUpRight />
          </a>
        </div>
      </div>
    </article>
  );
}

function SideProject({ p }) {
  return (
    <article className="mini-card spotlight reveal">
      <div className="mini-thumb">
        <img src={p.image} alt={L(`${p.name} screenshot`, `لقطة من ${p.name}`)} loading="lazy" />
      </div>
      <div className="mini-body">
        <h4>{p.name}</h4>
        <p>{p.text}</p>
        <div className="chip-row chip-row--sm">
          {p.stack.map((s) => (
            <span className="chip" key={s}>
              {s}
            </span>
          ))}
        </div>
        <div className="mini-links">
          <a
            href={p.repo}
            target="_blank"
            rel="noreferrer"
            aria-label={L(`${p.name} source on GitHub`, `كود ${p.name} على GitHub`)}
          >
            <FiGithub /> {L("Code", "الكود")}
          </a>
          <a
            href={p.demo}
            target="_blank"
            rel="noreferrer"
            aria-label={L(`${p.name} live demo`, `معاينة ${p.name}`)}
          >
            <FiExternalLink /> {L("Demo", "معاينة")}
          </a>
        </div>
      </div>
    </article>
  );
}

function Projects() {
  return (
    <Container className="section-wrap">
      <SectionHeader
        index="03"
        eyebrow={L("selected work", "أعمال مختارة")}
        title={L("Products I built,", "منتجات بنيتها،")}
        accent={L("and how they perform.", "وهذا أداؤها.")}
        lead={L(
          "Six client products I built and shipped at CrocoIT, from the first component to production. I measure every launch, so each one comes with its Lighthouse scores.",
          "ستة منتجات لعملاء بنيتها وسلّمتها في CrocoIT، من أول مكوّن حتى بيئة الإنتاج. أقيس كل إطلاق، ولذلك تجد مع كل منتج نتائجه على Lighthouse."
        )}
      />

      <div className="case-list">
        {CASE_STUDIES.map((p, i) => (
          <CaseStudy project={p} index={i} key={p.id} />
        ))}
      </div>

      <p className="case-footnote reveal">
        {L(
          "* Performance scores are from my launch audits. Accessibility, SEO and best-practice scores were re-checked on the live sites in November and December 2026.",
          "* نتائج الأداء من قياساتي عند الإطلاق. أما نتائج إمكانية الوصول و SEO وأفضل الممارسات فأُعيد قياسها على المواقع نفسها في نوفمبر وديسمبر 2026."
        )}
      </p>

      <div className="playground">
        <h3 className="sub-heading reveal">
          <span className="section-index">03.1</span> {L("Where I started", "من هنا بدأت")}
        </h3>
        <p className="sub-lead reveal">
          {L(
            "Personal projects from my early days, where I built my foundations in JavaScript, APIs and responsive layout.",
            "مشاريع شخصية من بداياتي، أسّست بها مهاراتي في JavaScript والتعامل مع الـ APIs والتصميم المتجاوب."
          )}
          <span className="swipe-hint" aria-hidden="true">
            {L("Swipe →", "اسحب ←")}
          </span>
        </p>
        <div className="mini-grid">
          {SIDE_PROJECTS.map((p) => (
            <SideProject p={p} key={p.name} />
          ))}
        </div>
      </div>
    </Container>
  );
}

export default Projects;
