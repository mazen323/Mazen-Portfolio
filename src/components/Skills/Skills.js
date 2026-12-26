import React, { useMemo, useState } from "react";
import { Container } from "react-bootstrap";
import {
  SiJavascript,
  SiReact,
  SiMagento,
  SiGraphql,
  SiGit,
} from "react-icons/si";
import { FiCheckCircle, FiAward, FiBookOpen } from "react-icons/fi";
import SectionHeader from "../ui/SectionHeader";
import {
  SKILL_GROUPS,
  EDUCATION,
  CERTIFICATIONS,
  CASE_STUDIES,
  SIDE_PROJECTS,
} from "../../data/profile";
import { L, arCount } from "../../i18n";

const projectsWord = (n) => L(`${n} project${n > 1 ? "s" : ""}`, arCount(n, "مشروع واحد", "مشروعان", "مشاريع", "مشروعًا"));

// stack labels on the projects → the skill names used in this section
const ALIASES = {
  React: "React.js",
  "Next.js 16": "Next.js",
  "REST APIs": "RESTful APIs",
  "REST API": "RESTful APIs",
  PWA: "Progressive Web Apps",
  SSR: "Server-Side Rendering",
  "Bootstrap 5": "Bootstrap",
  JavaScript: "JavaScript (ES6+)",
};

/** skill name → the projects whose stack lists it (straight from profile.js) */
function buildUsage() {
  const usage = {};
  const add = (project, kind) =>
    (project.stack || []).forEach((raw) => {
      const skill = ALIASES[raw] || raw;
      if (!usage[skill]) usage[skill] = { client: [], personal: [] };
      usage[skill][kind].push(project);
    });
  CASE_STUDIES.forEach((p) => add(p, "client"));
  SIDE_PROJECTS.forEach((p) => add(p, "personal"));
  return usage;
}

const GROUP_ICONS = {
  lang: <SiJavascript />,
  fw: <SiReact />,
  ecom: <SiMagento />,
  api: <SiGraphql />,
  tools: <SiGit />,
  practice: <FiCheckCircle />,
};

function Skills() {
  const usage = useMemo(buildUsage, []);
  const [picked, setPicked] = useState(null);
  const hit = picked ? usage[picked] : null;

  return (
    <Container className="section-wrap">
      <SectionHeader
        index="04"
        eyebrow={L("skills", "المهارات")}
        title={L("The tools I", "الأدوات التي")}
        accent={L("work with every day.", "أعمل بها كل يوم.")}
        lead={L(
          "From React and Next.js to Magento 2 and GraphQL: the stack behind every product above.",
          "من React و Next.js إلى Magento 2 و GraphQL: هذه هي التقنيات وراء كل منتج في الأعلى."
        )}
      />

      {/* terminal readout: which shipped products used the skill in focus */}
      <div className={`skill-trace ${hit ? "is-live" : ""}`} aria-live="polite">
        <span className="skill-trace-cmd" lang="en" dir="ltr">
          <span className="chapter-prompt">$</span> grep -l{" "}
          <span className="skill-trace-q">"{picked || "skill"}"</span> ~/projects
        </span>
        <span className="skill-trace-out" key={picked || "idle"}>
          {hit ? (
            <>
              {hit.client.map((p) => (
                <a key={p.id} href="#projects" className="skill-trace-hit">
                  {p.name}
                </a>
              ))}
              {hit.personal.length > 0 && (
                <span className="skill-trace-more">
                  {hit.client.length > 0 ? "+ " : ""}
                  {L(
                    `${hit.personal.length} personal project${hit.personal.length > 1 ? "s" : ""}`,
                    arCount(hit.personal.length, "مشروع شخصي واحد", "مشروعان شخصيان", "مشاريع شخصية", "مشروعًا شخصيًا")
                  )}
                </span>
              )}
              {hit.client.length > 0 && (
                <span className="skill-trace-count">
                  {L(
                    `${hit.client.length} of ${CASE_STUDIES.length} client products`,
                    `${hit.client.length} من ${CASE_STUDIES.length} من منتجات العملاء`
                  )}
                </span>
              )}
            </>
          ) : (
            <span className="skill-trace-hint">
              {L("pick a skill with a number to see where it shipped", "اختر مهارة عليها رقم لترى أين استُخدمت")}
            </span>
          )}
        </span>
      </div>

      <div className="skill-grid">
        {SKILL_GROUPS.map((g) => (
          <article className="skill-card spotlight reveal" key={g.key}>
            <div className="skill-card-head">
              <span className="skill-icon">{GROUP_ICONS[g.key]}</span>
              <h3>{g.title}</h3>
            </div>
            <div className="chip-row">
              {g.items.map((it) => {
                const u = usage[it];
                if (!u) {
                  return (
                    <span className="chip chip--lg" key={it}>
                      {it}
                    </span>
                  );
                }
                const n = u.client.length + u.personal.length;
                return (
                  <button
                    type="button"
                    className={`chip chip--lg chip--used ${picked === it ? "is-picked" : ""}`}
                    key={it}
                    aria-pressed={picked === it}
                    aria-label={L(`${it}, used in ${projectsWord(n)}`, `${it}، مستخدمة في ${projectsWord(n)}`)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setPicked(it)}
                    onFocus={() => setPicked(it)}
                    onClick={() => setPicked(it)}
                  >
                    {it}
                    <span className="chip-n" aria-hidden="true">
                      {n}
                    </span>
                  </button>
                );
              })}
            </div>
          </article>
        ))}
      </div>

      <div className="cred-grid">
        <article className="cred-card reveal">
          <div className="skill-card-head">
            <span className="skill-icon">
              <FiBookOpen />
            </span>
            <h3>{L("Education", "التعليم")}</h3>
          </div>
          <div className="edu">
            <div className="edu-top">
              <strong>{EDUCATION.degree}</strong>
              <span className="edu-period">{EDUCATION.period}</span>
            </div>
            <p>{EDUCATION.school}</p>
            <div className="chip-row">
              {EDUCATION.details.map((d) => (
                <span className="chip" key={d}>
                  {d}
                </span>
              ))}
            </div>
          </div>
        </article>

        <article className="cred-card reveal">
          <div className="skill-card-head">
            <span className="skill-icon">
              <FiAward />
            </span>
            <h3>{L("Certifications", "الشهادات")}</h3>
          </div>
          <ul className="cert-list">
            {CERTIFICATIONS.map((c) => (
              <li key={c.title}>
                <span className="cert-name" lang="en" dir="ltr">
                  {c.title}
                </span>
                <span className="cert-issuer">{c.issuer}</span>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </Container>
  );
}

export default Skills;
