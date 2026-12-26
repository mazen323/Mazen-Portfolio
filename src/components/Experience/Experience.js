import React, { useEffect, useRef, useState } from "react";
import { Container } from "react-bootstrap";
import { FiCalendar, FiMapPin } from "react-icons/fi";
import { FiArrowUpRight } from "../ui/Dir";
import SectionHeader from "../ui/SectionHeader";
import { tenureSince } from "../../hooks/useCairoTime";
import { L } from "../../i18n";
import { JOB, CASE_STUDIES } from "../../data/profile";

const START = "2024-05"; // first month at CrocoIT (JOB.period)

/** One tick per month since the job started; January ticks are taller. */
function TenureRuler() {
  const [y, m] = START.split("-").map(Number);
  const now = new Date();
  const count = Math.max(1, (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m) + 1);
  const ticks = [];
  for (let i = 0; i < count; i += 1) {
    const month = (m - 1 + i) % 12;
    ticks.push({ i, year: month === 0 ? y + Math.floor((m - 1 + i) / 12) : null });
  }
  return (
    <div className="tenure" role="img" aria-label={L(`At ${JOB.company} for ${tenureSince(START)}`, `في ${JOB.company} منذ ${tenureSince(START)}`)}>
      <div className="tenure-ticks" aria-hidden="true">
        {ticks.map((t) => (
          <span
            key={t.i}
            className={`tenure-tick ${t.year ? "is-year" : ""} ${t.i === count - 1 ? "is-now" : ""}`}
            style={{ "--i": t.i }}
          >
            {t.year && <em>{t.year}</em>}
          </span>
        ))}
      </div>
      <div className="tenure-ends" aria-hidden="true">
        <span>{JOB.since}</span>
        <span>
          {L("now", "الآن")} · {tenureSince(START)}
        </span>
      </div>
    </div>
  );
}

const SHORT = {
  Performance: "perf",
  Accessibility: "a11y",
  SEO: "seo",
  "Best Practices": "bp",
};

/** Performance when we have it, otherwise the project's best real score. */
function headlineMetric(p) {
  if (p.lighthouse.length === 0) return null;
  const perf = p.lighthouse.find((m) => m.label === "Performance");
  const m = perf || p.lighthouse.reduce((a, b) => (b.score > a.score ? b : a));
  return `${m.score} ${SHORT[m.label]}`;
}

function Experience() {
  const jump = (id) => {
    const el = document.getElementById(`case-${id}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  // preview that trails the pointer over the list (mouse only)
  const [peek, setPeek] = useState(null);
  const peekRef = useRef(null);
  const target = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (peek === null) return undefined;
    let raf = 0;
    const tick = () => {
      pos.current.x += (target.current.x - pos.current.x) * 0.18;
      pos.current.y += (target.current.y - pos.current.y) * 0.18;
      if (peekRef.current) {
        peekRef.current.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [peek]);

  const onMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const x = Math.min(e.clientX + 28, window.innerWidth - 360);
    const y = Math.min(e.clientY + 28, window.innerHeight - 190);
    target.current = { x, y };
    if (peek === null) pos.current = { x, y };
  };

  return (
    <Container className="section-wrap">
      <SectionHeader
        index="02"
        eyebrow={L("experience", "الخبرة")}
        title={L("Two years in,", "عامان من العمل،")}
        accent={L("six products live.", "وستة منتجات على الإنتاج.")}
        lead={L(
          "At CrocoIT I own the front end end-to-end, from mapping user flows to deploying to production. Six products so far, all live.",
          "في CrocoIT أتولّى الواجهة الأمامية من البداية إلى النهاية: من رسم مسارات المستخدم حتى النشر على بيئة الإنتاج. ستة منتجات حتى الآن، وجميعها تعمل."
        )}
      />

      <div className="job-card reveal">
        <div className="job-head">
          <div>
            <h3 className="job-title">{JOB.title}</h3>
            <span className="job-company">{JOB.company}</span>
          </div>
          <div className="job-meta">
            <span>
              <FiCalendar /> {JOB.period}
            </span>
            <span>
              <FiMapPin /> {JOB.location}
            </span>
          </div>
        </div>

        <TenureRuler />

        <ul className="job-points">
          {JOB.points.map((pt) => (
            <li key={pt}>{pt}</li>
          ))}
        </ul>

        <div className="ship-label">{L("Products I shipped", "منتجات سلّمتها")}</div>
        <ol className="ship-list" onPointerMove={onMove} onPointerLeave={() => setPeek(null)}>
          {CASE_STUDIES.map((p, i) => {
            const metric = headlineMetric(p);
            return (
              <li key={p.id} className="ship-item">
                <button
                  type="button"
                  className="ship-row"
                  onClick={() => jump(p.id)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setPeek(i)}
                >
                  <span className="ship-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="ship-main">
                    <span className="ship-name">{p.name}</span>
                    <span className="ship-cat">{p.category}</span>
                  </span>
                  <span className="ship-stack">
                    {p.stack.slice(0, 3).map((s) => (
                      <span className="chip" key={s}>
                        {s}
                      </span>
                    ))}
                  </span>
                  {metric ? (
                    <span className="ship-metric" lang="en" dir="ltr">
                      ● {metric}
                    </span>
                  ) : (
                    <span className="ship-metric ship-metric--muted">{L("live", "يعمل")}</span>
                  )}
                  <FiArrowUpRight className="ship-arrow" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className={`peek ${peek !== null ? "is-on" : ""}`} ref={peekRef} aria-hidden="true">
        {CASE_STUDIES.map((p, i) => (
          <img key={p.id} src={p.image} alt="" className={i === peek ? "is-active" : ""} loading="lazy" />
        ))}
      </div>
    </Container>
  );
}

export default Experience;
