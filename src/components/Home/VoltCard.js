import React, { useEffect, useRef, useState } from "react";
import { FiArrowRight, FiArrowUpRight, FiCheck, FiRotateCcw } from "react-icons/fi";
import VoltBot from "../ui/VoltBot";
import { CASE_STUDIES, JOB, PILLARS, PROFILE, SKILL_GROUPS } from "../../data/profile";
import useLiveVitals, { VITAL_FORMAT } from "../../hooks/useLiveVitals";

const short = (name) =>
  name.replace(" Company Website", "").replace(" for Luggage", "").replace(" Online Academy", "").replace(" Pharmacy", "");

// every number below is read from profile.js, never typed in here
const PERF = CASE_STUDIES.map((p) => ({
  id: p.id,
  name: short(p.name),
  score: (p.lighthouse.find((m) => m.label === "Performance") || {}).score,
})).filter((p) => p.score != null);
const PERF_MIN = Math.min(...PERF.map((p) => p.score));
const PERF_MAX = Math.max(...PERF.map((p) => p.score));
const SINCE = JOB.period.split(" — ")[0];
const pick = (key, n) => SKILL_GROUPS.find((g) => g.key === key).items.slice(0, n);
const STACK = [...pick("fw", 4), ...pick("ecom", 2), ...pick("api", 2), ...pick("lang", 2)];

const TOPICS = [
  {
    id: "who",
    q: "Who is Mazen?",
    a: `A ${PROFILE.role.toLowerCase()} in ${PROFILE.location}, at ${PROFILE.company} since ${SINCE}. He builds e-commerce and education apps, and owns the UX when there is no designer.`,
  },
  {
    id: "shipped",
    q: "What has he shipped?",
    a: `${CASE_STUDIES.length} client products, all live in production. Pick one to open its case study.`,
  },
  {
    id: "fast",
    q: "How fast are his sites?",
    a: `Mobile Lighthouse performance runs from ${PERF_MIN} to ${PERF_MAX} on the ${PERF.length} products with a measured score.`,
  },
  {
    id: "stack",
    q: "What is his stack?",
    a: `${PROFILE.focus.split(" · ").join(", ")} at the core, with GraphQL and REST data layers behind them.`,
  },
  {
    id: "page",
    q: "How fast is this page?",
    a: "I timed it in your browser while it loaded. These numbers are yours, not a lab's.",
  },
  {
    id: "reach",
    q: "How do I reach him?",
    a: `Email is the fastest way. His résumé fits on one page.`,
  },
];

function jump(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: id.startsWith("case-") ? "center" : "start" });
}

/** The proof under an answer: real data, shown once Volt has finished the sentence. */
function Proof({ id, vitals }) {
  if (id === "who")
    return (
      <ul className="volt-chips">
        {PILLARS.map((p) => (
          <li key={p.key}>{p.title}</li>
        ))}
      </ul>
    );
  if (id === "shipped")
    return (
      <div className="volt-list">
        {CASE_STUDIES.map((p, i) => (
          <button type="button" key={p.id} onClick={() => jump(`case-${p.id}`)}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            {short(p.name)}
            <FiArrowUpRight aria-hidden="true" />
          </button>
        ))}
      </div>
    );
  if (id === "fast")
    return (
      <div className="volt-bars">
        {PERF.map((p, i) => (
          <div className="volt-bar" key={p.id}>
            <span>{p.name}</span>
            <span className="volt-bar-track" aria-hidden="true">
              <span style={{ "--to": p.score / 100, "--i": i }} />
            </span>
            <strong>{p.score}</strong>
          </div>
        ))}
      </div>
    );
  if (id === "stack")
    return (
      <ul className="volt-chips volt-chips--mono">
        {STACK.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    );
  if (id === "page")
    return (
      <div className="volt-vitals">
        {Object.keys(VITAL_FORMAT).map((k) => (
          <div key={k}>
            <strong>{vitals[k] === undefined ? "…" : VITAL_FORMAT[k](vitals[k])}</strong>
            <span>{k}</span>
          </div>
        ))}
      </div>
    );
  return (
    <div className="volt-reach">
      <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
      <button type="button" onClick={() => jump("resume")}>
        See the résumé <FiArrowRight aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * "Ask Volt": the hero's chat window. The visitor picks a question and the
 * robot types the answer. The answers are scripted, the numbers under them are real.
 * Nothing here runs on a timer: it only speaks when it is asked.
 */
function VoltCard() {
  const [msgs, setMsgs] = useState([]);
  const [typed, setTyped] = useState(0);
  const [asked, setAsked] = useState([]);
  const threadRef = useRef(null);
  const botRef = useRef(null);
  const vitals = useLiveVitals();
  const last = msgs[msgs.length - 1];
  const done = !last || typed >= last.text.length;

  // type the newest reply out, after a short beat of "thinking"
  useEffect(() => {
    if (!msgs.length) return undefined;
    const total = msgs[msgs.length - 1].text.length;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTyped(total);
      return undefined;
    }
    setTyped(0);
    let tick = 0;
    const wait = setTimeout(() => {
      tick = setInterval(() => {
        setTyped((n) => {
          if (n + 2 >= total) clearInterval(tick);
          return Math.min(total, n + 2);
        });
      }, 24);
    }, 520);
    return () => {
      clearTimeout(wait);
      clearInterval(tick);
    };
  }, [msgs]);

  // keep the newest line in view (scrolls the thread only, never the page)
  useEffect(() => {
    const el = threadRef.current;
    el.scrollTop = el.scrollHeight;
  }, [msgs, typed]);

  const ask = (t) => {
    setMsgs((m) => [...m, { from: "me", id: `q${m.length}`, text: t.q }, { from: "volt", id: `a${m.length}`, text: t.a, topic: t.id }]);
    setAsked((a) => (a.includes(t.id) ? a : [...a, t.id]));
  };
  const reset = () => {
    setMsgs([]);
    setAsked([]);
  };

  // Volt's eyes follow a mouse over the window
  const onMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    botRef.current.style.setProperty("--ex", `${(((e.clientX - r.left) / r.width - 0.5) * 6).toFixed(2)}px`);
    botRef.current.style.setProperty("--ey", `${(((e.clientY - r.top) / r.height - 0.5) * 5).toFixed(2)}px`);
  };
  const onLeave = () => {
    botRef.current.style.setProperty("--ex", "0px");
    botRef.current.style.setProperty("--ey", "0px");
  };

  return (
    <div className={`volt ${done ? "is-done" : "is-typing"}`} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="volt-head">
        {/* re-keyed so Volt waves at every new question */}
        <span className="volt-bot" ref={botRef}>
          <span className="volt-bot-in" key={msgs.length}>
            <VoltBot />
          </span>
        </span>
        <span className="volt-id">
          <strong>Volt</strong>
          <span>
            <span className="volt-on" aria-hidden="true" /> Mazen's guide · scripted answers, real data
          </span>
        </span>
        {msgs.length > 0 && (
          <button type="button" className="volt-reset" onClick={reset} aria-label="Clear the chat">
            <FiRotateCcw aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="volt-thread" ref={threadRef} role="log" aria-label="Chat with Volt" tabIndex={0}>
        {/* nothing asked yet: Volt introduces itself */}
        {msgs.length === 0 && (
          <div className="volt-empty">
            <span className="volt-empty-bot">
              <VoltBot />
            </span>
            <strong>Hi, I'm Volt</strong>
            <p>Mazen's guide. Pick a question and I'll answer with his real numbers.</p>
          </div>
        )}
        {msgs.map((m, i) => {
          const live = i === msgs.length - 1;
          const full = !live || done;
          if (m.from === "me")
            return (
              <p className="volt-msg volt-msg--me" key={m.id}>
                {m.text}
              </p>
            );
          return (
            <div className={`volt-msg volt-msg--volt ${full ? "is-full" : ""}`} key={m.id}>
              <p>
                {/* the whole sentence for screen readers, the typed part for the eye */}
                <span className="volt-sr">{m.text}</span>
                <span aria-hidden="true">
                  {live && typed === 0 ? (
                    <span className="volt-dots">
                      <i />
                      <i />
                      <i />
                    </span>
                  ) : (
                    m.text.slice(0, live ? typed : m.text.length)
                  )}
                  {live && typed > 0 && !done && <span className="volt-caret" />}
                </span>
              </p>
              {m.topic && full && (
                <div className="volt-proof">
                  <Proof id={m.topic} vitals={vitals} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="volt-ask">
        <span className="volt-ask-label">Ask Volt</span>
        <div className="volt-ask-row" role="group" aria-label="Questions for Volt">
          {TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`volt-chip ${asked.includes(t.id) ? "is-asked" : ""}`}
              onClick={() => ask(t)}
            >
              {asked.includes(t.id) && <FiCheck aria-hidden="true" />}
              {t.q}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default VoltCard;
