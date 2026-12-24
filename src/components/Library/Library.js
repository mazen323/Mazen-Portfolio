import React, { useEffect, useRef, useState } from "react";
import { Container } from "react-bootstrap";
import { FiArrowDown, FiArrowLeft, FiArrowRight, FiArrowUpRight, FiDownload } from "react-icons/fi";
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
} from "../../data/profile";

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
  { kind: "bio", id: "bio", spine: "The author", name: "About the author", mark: "MA" },
  { kind: "education", id: "education", spine: "Education", mark: "B.Sc." },
  { kind: "certs", id: "certs", spine: "Certifications", mark: String(CERTIFICATIONS.length).padStart(2, "0") },
  { kind: "cv", id: "cv", spine: "Résumé", mark: "CV" },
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
      <span>{call}</span>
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
        <img src={p.image} alt={`${p.name} home page`} loading="lazy" />
        <span className="lib-caption">{p.domain}</span>
      </div>,
      <>
        <CardTop call={call} label={p.category} />
        <h3 className="lib-title">{p.name}</h3>
        <p className="lib-text">{p.summary}</p>
        <dl className="lib-fields">
          <div>
            <dt>Built with</dt>
            <dd>{p.stack.join(" · ")}</dd>
          </div>
        </dl>
        <div className="lib-actions">
          <button type="button" className="lib-btn lib-btn--main" onClick={() => jumpTo(`case-${p.id}`)}>
            Read the case study <FiArrowDown aria-hidden="true" />
          </button>
          <a className="lib-btn" href={p.url} target="_blank" rel="noopener noreferrer">
            {p.domain} <FiArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </>,
      <>
        <CardTop call={call} label="What I did" />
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
        <CardTop call={call} label="Mobile Lighthouse" />
        <ul className="lib-bars">
          {p.lighthouse.map((m, i) => (
            <li key={m.label} className={`lib-bar lib-bar--${tone(m.score)}`} style={{ "--v": m.score / 100, "--i": i }}>
              <span className="lib-bar-label">{m.label}</span>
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
        <CardTop call={call} label="About the author" />
        <p className="lib-text">{PROFILE.summary}</p>
        <p className="lib-text">{PROFILE.summary2}</p>
      </>,
      <>
        <CardTop call={call} label="What I bring" />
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
        <CardTop call={call} label="Right now" />
        <dl className="lib-fields">
          <div>
            <dt>Role</dt>
            <dd>
              {JOB.title}, {JOB.company}
            </dd>
          </div>
          <div>
            <dt>Since</dt>
            <dd>{JOB.period}</dd>
          </div>
          <div>
            <dt>Based in</dt>
            <dd>{JOB.location}</dd>
          </div>
          <div>
            <dt>Speaks</dt>
            <dd>{LANGUAGES.map((l) => `${l.name} (${l.level})`).join(" · ")}</dd>
          </div>
        </dl>
        <div className="lib-actions">
          <button type="button" className="lib-btn lib-btn--main" onClick={() => jumpTo("experience")}>
            See the experience <FiArrowDown aria-hidden="true" />
          </button>
        </div>
      </>,
    ];
  }

  if (volume.kind === "education") {
    return [
      <div className="lib-cover">
        <span className="lib-cover-kicker">{EDUCATION.period}</span>
        <strong className="lib-cover-title">B.Sc.</strong>
        <span className="lib-cover-foot">Computer Science</span>
      </div>,
      <>
        <CardTop call={call} label="Education" />
        <h3 className="lib-title">{EDUCATION.degree}</h3>
        <p className="lib-text">{EDUCATION.school}</p>
        <dl className="lib-fields">
          <div>
            <dt>Years</dt>
            <dd>{EDUCATION.period}</dd>
          </div>
          <div>
            <dt>Result</dt>
            <dd>{EDUCATION.details.join(" · ")}</dd>
          </div>
        </dl>
      </>,
    ];
  }

  if (volume.kind === "certs") {
    return [
      <div className="lib-cover">
        <span className="lib-cover-kicker">Courses and exams</span>
        <strong className="lib-cover-title">{pad(CERTIFICATIONS.length)}</strong>
        <span className="lib-cover-foot">certificates</span>
      </div>,
      <>
        <CardTop call={call} label="Certifications" />
        <ol className="lib-list">
          {CERTIFICATIONS.map((c, i) => (
            <li key={c.title}>
              <span className="lib-list-n">{pad(i + 1)}</span>
              <span>
                <strong>{c.title}</strong>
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
      <img src={cvPreview} alt="Preview of the one page résumé" loading="lazy" />
    </div>,
    <>
      <CardTop call={call} label="Résumé" />
      <h3 className="lib-title">The whole shelf on one page</h3>
      <p className="lib-text">
        Experience, skills, education and certifications, laid out for a recruiter and for an ATS parser.
      </p>
      <dl className="lib-fields">
        <div>
          <dt>File</dt>
          <dd>{CV_FILE_NAME}</dd>
        </div>
        <div>
          <dt>Format</dt>
          <dd>1 page · PDF</dd>
        </div>
      </dl>
      <div className="lib-actions">
        <a className="lib-btn lib-btn--main" href={CV_FILE} download={CV_FILE_NAME}>
          Download the PDF <FiDownload aria-hidden="true" />
        </a>
        <button type="button" className="lib-btn" onClick={() => jumpTo("resume")}>
          Preview it <FiArrowDown aria-hidden="true" />
        </button>
      </div>
    </>,
  ];
}

function Pager({ at, total, onPrev, onNext, unit }) {
  return (
    <div className="lib-pager">
      <button type="button" className="lib-pager-btn" onClick={onPrev} disabled={at === 0} aria-label={`Previous ${unit}`}>
        <FiArrowLeft aria-hidden="true" />
      </button>
      <span className="lib-pager-n" aria-live="polite">
        {unit} {at + 1} / {total}
      </span>
      <button
        type="button"
        className="lib-pager-btn"
        onClick={onNext}
        disabled={at === total - 1}
        aria-label={`Next ${unit}`}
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
          unit="spread"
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
        setAt(Math.round(el.scrollLeft / el.clientWidth));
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
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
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
      <Pager at={at} total={pages.length} unit="page" onPrev={() => go(at - 1)} onNext={() => go(at + 1)} />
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
    const next = spines[(at + (e.key === "ArrowRight" ? 1 : -1) + spines.length) % spines.length];
    next.focus();
    next.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  return (
    <Container className="section-wrap">
      <SectionHeader
        index="00"
        eyebrow="the library"
        title="Everything I shipped,"
        accent="on one shelf."
        lead={`Pull a volume to open it, then turn its pages. ${SHIPPED} client products first, then ${VOLUMES.length - SHIPPED} volumes about me.`}
      />

      <div className="lib reveal">
        <div className="lib-shelf-scroll">
          <div className="lib-shelf" role="group" aria-label="Volumes" onKeyDown={onKeyDown}>
            {VOLUMES.map((v, i) => (
              <React.Fragment key={v.id}>
                {i === SHIPPED && (
                  <span className="lib-bookend" aria-hidden="true">
                    about me
                  </span>
                )}
                <button
                  type="button"
                  className={`lib-spine tone-${TONES[i % TONES.length]} ${open === i ? "is-open" : ""}`}
                  style={{ "--h": `${HEIGHTS[i % HEIGHTS.length]}px`, "--w": `${WIDTHS[i % WIDTHS.length]}px` }}
                  aria-pressed={open === i}
                  aria-controls="lib-book"
                  aria-label={`Open volume ${i + 1}: ${v.name || v.spine}`}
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
