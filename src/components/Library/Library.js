import React, { useEffect, useRef, useState } from "react";
import { Container } from "react-bootstrap";
import { FiArrowDown, FiDownload } from "react-icons/fi";
import { FiArrowLeft, FiArrowRight, FiArrowUpRight } from "../ui/Dir";
import SectionHeader from "../ui/SectionHeader";
import useMediaQuery from "../../hooks/useMediaQuery";
import cvPreview from "../../Assets/cv-preview.webp";
import {
  PROFILE,
  JOB,
  PILLARS,
  CASE_STUDIES,
  EDUCATION,
  CERTIFICATIONS,
  LANGUAGES,
  CV_FILE,
  CV_FILE_NAME,
  lhLabel,
} from "../../data/profile";
import { L, RTL, arCount } from "../../i18n";

// spine sizes and colours repeat in this order so the shelf looks hand-filled
const HEIGHTS = [276, 244, 264, 232, 272, 252, 260, 236, 268, 248];
const WIDTHS = [64, 52, 60, 48, 58, 54, 62, 50, 56, 52];
const TONES = ["ink", "volt", "paper", "orange"];

// a spine is narrow: long product names get a shorter label there only
const SPINE_NAMES = { spc: "SPC Academy", crocoit: "CrocoIT", almasry: "Almasry", alsannat: "Alsannat" };

const VOLUMES = [
  ...CASE_STUDIES.map((p) => ({
    kind: "project",
    id: p.id,
    spine: SPINE_NAMES[p.id] || p.name,
    name: p.name,
    project: p,
  })),
  { kind: "bio", id: "bio", spine: L("The author", "المؤلف"), name: L("About the author", "عن المؤلف"), mark: "MA" },
  { kind: "education", id: "education", spine: L("Education", "التعليم"), mark: "B.Sc." },
  { kind: "certs", id: "certs", spine: L("Certifications", "الشهادات"), mark: String(CERTIFICATIONS.length).padStart(2, "0") },
  { kind: "cv", id: "cv", spine: L("Résumé", "السيرة الذاتية"), mark: "CV" },
];
const SHIPPED = CASE_STUDIES.length;

const pad = (n) => String(n).padStart(2, "0");
const tone = (score) => (score >= 90 ? "good" : score >= 50 ? "avg" : "poor");

function jumpTo(id) {
  const el = document.getElementById(id);
  if (!el) return;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 90, behavior: "smooth" });
}

function CardTop({ call, label }) {
  return (
    <div className="lib-card-top">
      <span lang="en" dir="ltr">
        {call}
      </span>
      <span>{label}</span>
    </div>
  );
}

/** The pages of one volume, in reading order. Always an even number. */
function pagesFor(volume, index) {
  const call = `MZ · ${pad(index + 1)}`;

  if (volume.kind === "project") {
    const p = volume.project;
    return [
      <div className="lib-shot">
        <img src={p.image} alt={L(`${p.name} home page`, `الصفحة الرئيسية لموقع ${p.name}`)} loading="lazy" />
        <span className="lib-caption">{p.domain}</span>
      </div>,
      <>
        <CardTop call={call} label={p.category} />
        <h3 className="lib-title">{p.name}</h3>
        <p className="lib-text">{p.summary}</p>
        <dl className="lib-fields">
          <div>
            <dt>{L("Built with", "التقنيات")}</dt>
            <dd>{p.stack.join(" · ")}</dd>
          </div>
        </dl>
        <div className="lib-actions">
          <button type="button" className="lib-btn lib-btn--main" onClick={() => jumpTo(`case-${p.id}`)}>
            {L("Read the case study", "اقرأ دراسة الحالة")} <FiArrowDown aria-hidden="true" />
          </button>
          <a className="lib-btn" href={p.url} target="_blank" rel="noopener noreferrer">
            {p.domain} <FiArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </>,
      <>
        <CardTop call={call} label={L("What I did", "ما قمت به")} />
        <ol className="lib-list">
          {p.points.map((pt, i) => (
            <li key={pt}>
              <span className="lib-list-n">{pad(i + 1)}</span>
              <span>{pt}</span>
            </li>
          ))}
        </ol>
      </>,
      <>
        <CardTop call={call} label={L("Mobile Lighthouse", "Lighthouse على الموبايل")} />
        <ul className="lib-bars">
          {p.lighthouse.map((m, i) => (
            <li key={m.label} className={`lib-bar lib-bar--${tone(m.score)}`} style={{ "--v": m.score / 100, "--i": i }}>
              <span className="lib-bar-label">{lhLabel(m.label)}</span>
              <span className="lib-bar-track">
                <span className="lib-bar-fill" />
              </span>
              <strong>{m.score}</strong>
            </li>
          ))}
        </ul>
        {p.vitals && (
          <dl className="lib-fields lib-fields--row">
            {p.vitals.map((v) => (
              <div key={v.label}>
                <dt>{v.label}</dt>
                <dd>{v.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {p.perfNote && <p className="lib-note">{p.perfNote}</p>}
      </>,
    ];
  }

  if (volume.kind === "bio") {
    return [
      <div className="lib-cover">
        <span className="lib-cover-kicker">{PROFILE.role}</span>
        <strong className="lib-cover-title">{PROFILE.fullName}</strong>
        <span className="lib-cover-foot">{PROFILE.location}</span>
      </div>,
      <>
        <CardTop call={call} label={L("About the author", "عن المؤلف")} />
        <p className="lib-text">{PROFILE.summary}</p>
        <p className="lib-text">{PROFILE.summary2}</p>
      </>,
      <>
        <CardTop call={call} label={L("What I bring", "ما أقدّمه")} />
        <ol className="lib-list">
          {PILLARS.map((pl, i) => (
            <li key={pl.key}>
              <span className="lib-list-n">{pad(i + 1)}</span>
              <span>
                <strong>{pl.title}</strong>
                {pl.text}
              </span>
            </li>
          ))}
        </ol>
      </>,
      <>
        <CardTop call={call} label={L("Right now", "حاليًا")} />
        <dl className="lib-fields">
          <div>
            <dt>{L("Role", "الدور")}</dt>
            <dd>
              {JOB.title}, {JOB.company}
            </dd>
          </div>
          <div>
            <dt>{L("Since", "منذ")}</dt>
            <dd>{JOB.period}</dd>
          </div>
          <div>
            <dt>{L("Based in", "المقر")}</dt>
            <dd>{JOB.location}</dd>
          </div>
          <div>
            <dt>{L("Speaks", "اللغات")}</dt>
            <dd>{LANGUAGES.map((l) => `${l.name} (${l.level})`).join(" · ")}</dd>
          </div>
        </dl>
        <div className="lib-actions">
          <button type="button" className="lib-btn lib-btn--main" onClick={() => jumpTo("experience")}>
            {L("See the experience", "شاهد الخبرة")} <FiArrowDown aria-hidden="true" />
          </button>
        </div>
      </>,
    ];
  }

  if (volume.kind === "education") {
    return [
      <div className="lib-cover">
        <span className="lib-cover-kicker">{EDUCATION.period}</span>
        <strong className="lib-cover-title">{L("B.Sc.", "بكالوريوس")}</strong>
        <span className="lib-cover-foot">{L("Computer Science", "علوم الحاسب")}</span>
      </div>,
      <>
        <CardTop call={call} label={L("Education", "التعليم")} />
        <h3 className="lib-title">{EDUCATION.degree}</h3>
        <p className="lib-text">{EDUCATION.school}</p>
        <dl className="lib-fields">
          <div>
            <dt>{L("Years", "السنوات")}</dt>
            <dd>{EDUCATION.period}</dd>
          </div>
          <div>
            <dt>{L("Result", "النتيجة")}</dt>
            <dd>{EDUCATION.details.join(" · ")}</dd>
          </div>
        </dl>
      </>,
    ];
  }

  if (volume.kind === "certs") {
    return [
      <div className="lib-cover">
        <span className="lib-cover-kicker">{L("Courses and exams", "دورات واختبارات")}</span>
        <strong className="lib-cover-title">{pad(CERTIFICATIONS.length)}</strong>
        <span className="lib-cover-foot">{L("certificates", "شهادات")}</span>
      </div>,
      <>
        <CardTop call={call} label={L("Certifications", "الشهادات")} />
        <ol className="lib-list">
          {CERTIFICATIONS.map((c, i) => (
            <li key={c.title}>
              <span className="lib-list-n">{pad(i + 1)}</span>
              <span>
                <strong lang="en" dir="ltr">
                  {c.title}
                </strong>
                <em>{c.issuer}</em>
              </span>
            </li>
          ))}
        </ol>
      </>,
    ];
  }

  return [
    <div className="lib-shot lib-shot--paper">
      <img src={cvPreview} alt={L("Preview of the one page résumé", "معاينة السيرة الذاتية ذات الصفحة الواحدة")} loading="lazy" />
    </div>,
    <>
      <CardTop call={call} label={L("Résumé", "السيرة الذاتية")} />
      <h3 className="lib-title">{L("The whole shelf on one page", "الرف كله في صفحة واحدة")}</h3>
      <p className="lib-text">
        {L(
          "Experience, skills, education and certifications, laid out for a recruiter and for an ATS parser.",
          "الخبرة والمهارات والتعليم والشهادات، مرتّبة لتناسب مسؤول التوظيف وأنظمة ATS. الملف مكتوب بالإنجليزية."
        )}
      </p>
      <dl className="lib-fields">
        <div>
          <dt>{L("File", "الملف")}</dt>
          <dd dir="ltr">{CV_FILE_NAME}</dd>
        </div>
        <div>
          <dt>{L("Format", "الصيغة")}</dt>
          <dd>{L("1 page · PDF", "صفحة واحدة · PDF")}</dd>
        </div>
      </dl>
      <div className="lib-actions">
        <a className="lib-btn lib-btn--main" href={CV_FILE} download={CV_FILE_NAME}>
          {L("Download the PDF", "تنزيل PDF")} <FiDownload aria-hidden="true" />
        </a>
        <button type="button" className="lib-btn" onClick={() => jumpTo("resume")}>
          {L("Preview it", "معاينة")} <FiArrowDown aria-hidden="true" />
        </button>
      </div>
    </>,
  ];
}

function Pager({ at, total, onPrev, onNext, unit }) {
  return (
    <div className="lib-pager">
      <button type="button" className="lib-pager-btn" onClick={onPrev} disabled={at === 0} aria-label={L(`Previous ${unit}`, "السابق")}>
        <FiArrowLeft aria-hidden="true" />
      </button>
      <span className="lib-pager-n" aria-live="polite">
        {unit}{" "}
        <bdi dir="ltr">
          {at + 1} / {total}
        </bdi>
      </span>
      <button
        type="button"
        className="lib-pager-btn"
        onClick={onNext}
        disabled={at === total - 1}
        aria-label={L(`Next ${unit}`, "التالي")}
      >
        <FiArrowRight aria-hidden="true" />
      </button>
    </div>
  );
}

/** Wide screens: two facing pages; a real leaf turns over the gutter. */
/** page number at the foot of a page, with the volume's title as running head */
function Folio({ n, title }) {
  return (
    <span className="lib-folio" aria-hidden="true">
      <span>{title}</span>
      <span>{String(n).padStart(2, "0")}</span>
    </span>
  );
}

function FlipBook({ pages, title }) {
  const spreads = pages.length / 2;
  const [at, setAt] = useState(0);
  const hidden = (i) => (i === 2 * at || i === 2 * at + 1 ? undefined : "");
  const leaves = [];
  for (let k = 0; k < spreads - 1; k += 1) leaves.push(k);

  return (
    <>
      <div className="lib-board">
      <span className="lib-ribbon" aria-hidden="true" />
      <div className="lib-spread">
        <div className="lib-page lib-page--left" inert={hidden(0)}>
          {pages[0]}
          <Folio n={1} title={title} />
        </div>
        <div className="lib-page lib-page--right" inert={hidden(pages.length - 1)}>
          {pages[pages.length - 1]}
          <Folio n={pages.length} title={title} />
        </div>
        {leaves.map((k) => (
          <div
            key={k}
            className={`lib-leaf ${k < at ? "is-flipped" : ""}`}
            style={{ zIndex: k < at ? k + 1 : spreads - k }}
          >
            <div className="lib-page lib-page--right" inert={hidden(2 * k + 1)}>
              {pages[2 * k + 1]}
              <Folio n={2 * k + 2} title={title} />
            </div>
            <div className="lib-page lib-page--left lib-page--back" inert={hidden(2 * k + 2)}>
              {pages[2 * k + 2]}
              <Folio n={2 * k + 3} title={title} />
            </div>
          </div>
        ))}
      </div>
      </div>
      {spreads > 1 && (
        <Pager
          at={at}
          total={spreads}
          unit={L("spread", "جزء")}
          onPrev={() => setAt((a) => Math.max(0, a - 1))}
          onNext={() => setAt((a) => Math.min(spreads - 1, a + 1))}
        />
      )}
    </>
  );
}

/** Small screens: one page at a time, swiped sideways with native scroll snap. */
function SwipeBook({ pages, title }) {
  const ref = useRef(null);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const el = ref.current;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        // in a right-to-left scroller scrollLeft counts down from 0
        setAt(Math.round(Math.abs(el.scrollLeft) / el.clientWidth));
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  const go = (i) => {
    const el = ref.current;
    el.scrollTo({ left: (RTL ? -1 : 1) * i * el.clientWidth, behavior: "smooth" });
  };

  return (
    <>
      <div className="lib-board">
        <span className="lib-ribbon" aria-hidden="true" />
        <div className="lib-swipe" ref={ref}>
          {pages.map((page, i) => (
            <div className={`lib-page ${at === i ? "is-current" : ""}`} key={i}>
              {page}
              <Folio n={i + 1} title={title} />
            </div>
          ))}
        </div>
      </div>
      <Pager at={at} total={pages.length} unit={L("page", "صفحة")} onPrev={() => go(at - 1)} onNext={() => go(at + 1)} />
    </>
  );
}

/** A bookshelf: every shipped product and every fact about me is a volume to pull out. */
function Library() {
  const [open, setOpen] = useState(0);
  const wide = useMediaQuery("(min-width: 992px)");
  const Book = wide ? FlipBook : SwipeBook;

  // arrow keys walk along the shelf
  const onKeyDown = (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const spines = Array.from(e.currentTarget.querySelectorAll(".lib-spine"));
    const at = spines.indexOf(document.activeElement);
    if (at < 0) return;
    e.preventDefault();
    // the shelf runs right to left in Arabic, so the arrows swap
    const forward = RTL ? "ArrowLeft" : "ArrowRight";
    const next = spines[(at + (e.key === forward ? 1 : -1) + spines.length) % spines.length];
    next.focus();
    next.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  return (
    <Container className="section-wrap">
      <SectionHeader
        index="00"
        eyebrow={L("the library", "المكتبة")}
        title={L("Everything I shipped,", "كل ما سلّمته،")}
        accent={L("on one shelf.", "على رف واحد.")}
        lead={L(
          `Pull a volume to open it, then turn its pages. ${SHIPPED} client products first, then ${VOLUMES.length - SHIPPED} volumes about me.`,
          `اسحب كتابًا لتفتحه، ثم قلّب صفحاته. في البداية ${arCount(SHIPPED, "منتج واحد", "منتجان", "منتجات", "منتجًا")} للعملاء، ثم ${arCount(VOLUMES.length - SHIPPED, "كتاب واحد", "كتابان", "كتب", "كتابًا")} عني.`
        )}
      />

      <div className="lib reveal">
        <div className="lib-shelf-scroll">
          <div className="lib-shelf" role="group" aria-label={L("Volumes", "الكتب")} onKeyDown={onKeyDown}>
            {VOLUMES.map((v, i) => (
              <React.Fragment key={v.id}>
                {i === SHIPPED && (
                  <span className="lib-bookend" aria-hidden="true">
                    {L("about me", "عني")}
                  </span>
                )}
                <button
                  type="button"
                  className={`lib-spine tone-${TONES[i % TONES.length]} ${open === i ? "is-open" : ""}`}
                  style={{ "--h": `${HEIGHTS[i % HEIGHTS.length]}px`, "--w": `${WIDTHS[i % WIDTHS.length]}px` }}
                  aria-pressed={open === i}
                  aria-controls="lib-book"
                  aria-label={L(`Open volume ${i + 1}: ${v.name || v.spine}`, `افتح الكتاب ${i + 1}: ${v.name || v.spine}`)}
                  onClick={() => setOpen(i)}
                >
                  {/* the pulled volume rises straight up, so it never covers its neighbours */}
                  <span className="bk">
                    <span className="bk-spine">
                      <span className="lib-spine-n">{pad(i + 1)}</span>
                      <span className="lib-spine-title">{v.spine}</span>
                      <span className="lib-spine-band" />
                    </span>
                  </span>
                </button>
              </React.Fragment>
            ))}
          </div>
        </div>
        <div className="lib-plank" aria-hidden="true" />

        {/* re-keyed so every volume starts closed on its first page */}
        <div
          className={`lib-book tone-${TONES[open % TONES.length]}`}
          id="lib-book"
          key={`${VOLUMES[open].id}-${wide}`}
        >
          <Book pages={pagesFor(VOLUMES[open], open)} title={VOLUMES[open].name || VOLUMES[open].spine} />
        </div>
      </div>
    </Container>
  );
}

export default Library;
