import React, { useEffect, useRef, useState } from "react";
import { FiActivity, FiArrowUp, FiDownload, FiLayers, FiMail, FiPackage, FiRotateCcw, FiUser, FiZap } from "react-icons/fi";
import { FiCornerDownRight, FiArrowRight, FiArrowUpRight } from "../ui/Dir";
import VoltBot from "../ui/VoltBot";
import { CASE_STUDIES, PROFILE, lhLabel } from "../../data/profile";
import useLiveVitals, { VITAL_FORMAT } from "../../hooks/useLiveVitals";
import { FIRST, PERF, STARTERS, respond, short, tellMe } from "./voltBrain";
import { L } from "../../i18n";

const ICONS = { user: FiUser, package: FiPackage, zap: FiZap, layers: FiLayers, activity: FiActivity, mail: FiMail };
const HELLO = L(
  `Hi, I'm Volt, ${FIRST}'s guide. Ask me anything about his work, his stack or his results.`,
  `مرحبًا، أنا Volt، مرشدك للتعرّف على ${FIRST}. اسألني أي شيء عن عمله أو تقنياته أو نتائجه.`
);

function jump(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: id.startsWith("case-") ? "center" : "start" });
}

/** What Volt shows under an answer: real data, once the sentence is finished. */
function Proof({ proof, vitals, onAsk }) {
  const { type } = proof;
  if (type === "chips")
    return (
      <ul className={`volt-chips ${proof.mono ? "volt-chips--mono" : ""}`}>
        {proof.items.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    );
  if (type === "projects")
    return (
      <div className="volt-list">
        {proof.ids.map((id, i) => {
          const p = CASE_STUDIES.find((c) => c.id === id);
          return (
            <button
              type="button"
              key={id}
              onClick={() => onAsk({ say: tellMe(short(p.name)), to: { intent: "project", project: id } })}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              {short(p.name)}
              <FiArrowRight aria-hidden="true" />
            </button>
          );
        })}
      </div>
    );
  if (type === "project" || type === "scores") {
    const p = CASE_STUDIES.find((c) => c.id === proof.id);
    return (
      <div className="volt-case">
        <span className="volt-case-kind">{p.category}</span>
        {type === "scores" && (
          <div className="volt-scores">
            {[...p.lighthouse.map((m) => [lhLabel(m.label), m.score]), ...(p.vitals || []).map((v) => [v.label, v.value])].map(([k, v]) => (
              <div key={k}>
                <strong>{v}</strong>
                <span>{k}</span>
              </div>
            ))}
          </div>
        )}
        <div className="volt-links">
          <button type="button" onClick={() => jump(`case-${p.id}`)}>
            {L("Case study", "دراسة الحالة")} <FiArrowRight aria-hidden="true" />
          </button>
          <a href={p.url} target="_blank" rel="noopener noreferrer">
            {p.domain} <FiArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </div>
    );
  }
  if (type === "bars")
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
  if (type === "vitals")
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
  if (type === "facts")
    return (
      <dl className="volt-facts">
        {proof.rows.map(([k, v]) => (
          <div key={k + v}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    );
  if (type === "links")
    return (
      <div className="volt-links">
        {proof.links.map((l) =>
          l.jump ? (
            <button type="button" key={l.label} onClick={() => jump(l.jump)}>
              {l.label} <FiArrowRight aria-hidden="true" />
            </button>
          ) : (
            <a
              key={l.label}
              href={l.href}
              className={l.primary ? "is-primary" : ""}
              dir={l.ltr ? "ltr" : undefined}
              download={l.download}
              {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {l.label} {l.download ? <FiDownload aria-hidden="true" /> : <FiArrowUpRight aria-hidden="true" />}
            </a>
          )
        )}
      </div>
    );
  if (type === "send")
    return (
      <div className="volt-links">
        <a
          className="is-primary"
          href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(L("A question from your portfolio", "سؤال من موقعك"))}&body=${encodeURIComponent(proof.said || "")}`}
        >
          <FiMail aria-hidden="true" /> {L(`Send it to ${FIRST}`, `أرسله إلى ${FIRST}`)}
        </a>
      </div>
    );
  return (
    <div className="volt-links">
      <a className="is-primary" href={`mailto:${PROFILE.email}`}>
        {PROFILE.email}
      </a>
      <button type="button" onClick={() => jump("resume")}>
        {L("See the résumé", "عرض السيرة الذاتية")} <FiArrowRight aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * "Ask Volt": the hero's assistant. The visitor asks in their own words (or
 * taps a suggestion) and the robot types an answer built from profile.js.
 * Nothing here runs on a timer: it only speaks when it is spoken to.
 */
function VoltCard() {
  const [msgs, setMsgs] = useState([]);
  const [typed, setTyped] = useState(0);
  const [draft, setDraft] = useState("");
  const ctxRef = useRef({});
  const threadRef = useRef(null);
  const botRef = useRef(null);
  const vitals = useLiveVitals();
  const last = msgs[msgs.length - 1];
  const done = !last || typed >= last.text.length;
  const started = msgs.length > 0;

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
          if (n + 3 >= total) clearInterval(tick);
          return Math.min(total, n + 3);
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

  // one path for typed questions and tapped suggestions alike
  const ask = (input) => {
    const said = input.text || input.say || input.label;
    const reply = respond(input.to ? { to: input.to, text: said } : { text: said }, ctxRef.current);
    ctxRef.current = reply.ctx;
    setMsgs((m) => [
      ...m,
      { from: "me", id: `q${m.length}`, text: said },
      { from: "volt", id: `a${m.length}`, text: reply.text, proof: reply.proof, follow: reply.follow },
    ]);
  };
  const send = (e) => {
    e.preventDefault();
    const said = draft.trim();
    if (!said) return;
    ask({ text: said });
    setDraft("");
  };
  const reset = () => {
    ctxRef.current = {};
    setMsgs([]);
    setDraft("");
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

  const follow = (last && last.follow) || [];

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
            <span className="volt-on" aria-hidden="true" /> {done ? L(`Online · ${FIRST}'s portfolio guide`, `متصل · مرشد موقع ${FIRST}`) : L("Typing…", "يكتب…")}
          </span>
        </span>
        <button type="button" className="volt-reset" onClick={reset} disabled={!started} aria-label={L("Start a new chat", "بدء محادثة جديدة")}>
          <FiRotateCcw aria-hidden="true" />
        </button>
      </div>

      <div className="volt-thread" ref={threadRef} role="log" aria-label={L("Chat with Volt", "محادثة مع Volt")} tabIndex={0}>
        {/* Volt opens the conversation, then offers a few places to start */}
        <div className="volt-row">
          <span className="volt-ava" aria-hidden="true">
            <VoltBot />
          </span>
          <div className="volt-msg volt-msg--volt is-full">
            <p>{HELLO}</p>
          </div>
        </div>
        {!started && (
          <div className="volt-start">
            <span className="volt-label">{L("Try asking about", "جرّب أن تسأل عن")}</span>
            <div className="volt-tiles" role="group" aria-label={L("Suggested questions", "أسئلة مقترحة")}>
              {STARTERS.map((s) => {
                const Icon = ICONS[s.icon];
                return (
                  <button key={s.label} type="button" className="volt-tile" style={{ "--i": STARTERS.indexOf(s) }} onClick={() => ask(s)} aria-label={s.say}>
                    <span className="volt-tile-ico" aria-hidden="true">
                      <Icon />
                    </span>
                    <span className="volt-tile-txt">
                      <strong>{s.label}</strong>
                      <small>{s.sub}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {msgs.map((m, i) => {
          const live = i === msgs.length - 1;
          const full = !live || done;
          if (m.from === "me")
            return (
              <p className="volt-msg volt-msg--me" key={m.id} dir="auto">
                {m.text}
              </p>
            );
          return (
            <div className="volt-row" key={m.id}>
              <span className="volt-ava" aria-hidden="true">
                <VoltBot />
              </span>
              <div className={`volt-msg volt-msg--volt ${full ? "is-full" : ""}`}>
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
                {m.proof && full && (
                  <div className="volt-proof">
                    <Proof proof={m.proof} vitals={vitals} onAsk={ask} />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="volt-ask">
        {/* where this answer can lead: the suggestions change with the conversation */}
        {started && done && follow.length > 0 && (
          <div className="volt-ask-row" role="group" aria-label={L("Suggested follow-ups", "أسئلة متابعة مقترحة")} key={last.id}>
            {follow.map((f) => (
              <button key={f.label} type="button" className="volt-chip" onClick={() => ask(f)} aria-label={f.say}>
                <FiCornerDownRight aria-hidden="true" />
                {f.label}
              </button>
            ))}
          </div>
        )}
        <form className="volt-form" onSubmit={send}>
          <label className="volt-sr" htmlFor="volt-input">
            {L(`Ask Volt about ${FIRST}`, `اسأل Volt عن ${FIRST}`)}
          </label>
          <input
            id="volt-input"
            type="text"
            dir="auto"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={started ? L("Ask a follow-up…", "اسأل سؤالًا آخر…") : L(`Ask anything about ${FIRST}…`, `اسأل أي شيء عن ${FIRST}…`)}
            autoComplete="off"
            maxLength={160}
            enterKeyHint="send"
          />
          <button type="submit" className="volt-send" disabled={!draft.trim()} aria-label={L("Send", "إرسال")}>
            <FiArrowUp aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}

export default VoltCard;
