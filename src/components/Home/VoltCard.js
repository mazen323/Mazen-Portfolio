import React, { useCallback, useEffect, useRef, useState } from "react";
import { FiActivity, FiDownload, FiMessageCircle, FiSend, FiLayers, FiMail, FiPackage, FiRotateCcw, FiUser, FiZap } from "react-icons/fi";
import { FiCornerDownRight, FiArrowRight, FiArrowUpRight } from "../ui/Dir";
import VoltBot from "../ui/VoltBot";
import Typed from "../ui/Typed";
import GhostPrompt from "../ui/GhostPrompt";
import { CASE_STUDIES, PROFILE, lhLabel } from "../../data/profile";
import useLiveVitals, { VITAL_FORMAT } from "../../hooks/useLiveVitals";
import { EXAMPLES, FIRST, PERF, STARTERS, respond, short, tellMe } from "./voltBrain";
import { BsStars } from "react-icons/bs";
import { aiOn, improve, wantsAI } from "./voltAI";
import { L, RTL, switchLang } from "../../i18n";

const ICONS = { user: FiUser, package: FiPackage, zap: FiZap, layers: FiLayers, activity: FiActivity, mail: FiMail };
const HELLO = L(
  `Hi, I'm Volt, ${FIRST}'s guide. Ask me anything about his work, his stack or his results.`,
  `مرحبًا، أنا Volt، مرشدك للتعرّف على ${FIRST}. اسألني أي شيء عن عمله أو تقنياته أو نتائجه.`
);

function jump(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: id.startsWith("case-") ? "center" : "start" });
}

/** Under an answer to a message written in the page's other language. */
function OtherLanguage() {
  return (
    <p className="volt-lang" dir={RTL ? "ltr" : "rtl"} lang={RTL ? "en" : "ar"}>
      <span>{RTL ? "I answer in Arabic on this page." : "أجيب بالإنجليزية في هذه الصفحة."}</span>
      <button type="button" onClick={() => switchLang()}>
        {RTL ? "Open the English version" : "افتح النسخة العربية"}
      </button>
    </p>
  );
}

/** Under an answer the model wrote (never under one from the built-in brain). */
export function ByAI() {
  return (
    <span className="volt-by">
      <BsStars aria-hidden="true" /> {L("Written by AI", "كتبه الذكاء الاصطناعي")}
    </span>
  );
}

/** What Volt shows under an answer: real data, once the sentence is finished. */
export function Proof(props) {
  if (!props.proof.lang) return <ProofBody {...props} />;
  return (
    <>
      <ProofBody {...props} />
      <OtherLanguage />
    </>
  );
}

function ProofBody({ proof, vitals, onAsk }) {
  const { type } = proof;
  if (type === "none") return null;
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
 * taps a suggestion) and Volt types an answer built from profile.js.
 * Nothing here runs on a timer: it only speaks when it is spoken to.
 * The word-by-word writing lives in <Typed>, so this card re-renders when
 * the phase changes, not on every word.
 */
function VoltCard() {
  const [msgs, setMsgs] = useState([]);
  // what Volt is doing with the newest answer: "think", "speak", then "idle"
  const [phase, setPhase] = useState("idle");
  const [cue, setCue] = useState("");
  const [draft, setDraft] = useState("");
  const [writing, setWriting] = useState(false);
  // the field has been touched once: the invitations (typed examples, the ring) stop
  const [used, setUsed] = useState(false);
  // the greeting is written out the first time the window is seen, the way a
  // chat opens: "wait" (not seen yet), then "think" / "speak", then "idle"
  const [hello, setHello] = useState("wait");
  const cardRef = useRef(null);
  const inputRef = useRef(null);
  const formRef = useRef(null);
  const ctxRef = useRef({});
  const threadRef = useRef(null);
  const botRef = useRef(null);
  const skipRef = useRef(null);
  // every answer gets its own number, so a late reply from the model finds its message (or none)
  const seqRef = useRef(0);
  const vitals = useLiveVitals();
  const last = msgs[msgs.length - 1];
  const lastRef = useRef(last);
  lastRef.current = last;
  const done = !last || phase === "idle";
  const started = msgs.length > 0;

  // keep the newest line in view (scrolls the thread only, never the page)
  const follow_ = useCallback(() => {
    const el = threadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);
  useEffect(follow_, [msgs, phase, follow_]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      setHello("idle");
      return undefined;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setHello((h) => (h === "wait" ? "think" : h));
      },
      { threshold: 0.3 }
    );
    io.observe(cardRef.current);
    return () => io.disconnect();
  }, []);

  // the answer is out, and Volt reacts to what kind it was: a pleased hop, a shake of
  // the head for something outside its job, a tilt when it had to ask or pass it on
  const onPhase = useCallback((p) => {
    setPhase(p);
    const m = lastRef.current;
    if (p === "idle" && m) setCue(`${m.mood || "yes"}:${m.id}`);
  }, []);

  // one path for typed questions and tapped suggestions alike
  const ask = (input) => {
    const said = input.text || input.say || input.label;
    const reply = respond(input.to ? { to: input.to, text: said } : { text: said }, ctxRef.current);
    ctxRef.current = reply.ctx;
    // set with the message, so the new answer never shows as finished for a frame
    setPhase("think");
    seqRef.current += 1;
    const id = `a${seqRef.current}`;
    // a typed question may go to the model for its wording; the local answer waits behind it
    const pending = wantsAI(input, reply);
    setMsgs((m) => [
      ...m,
      { from: "me", id: `q${seqRef.current}`, text: said },
      { from: "volt", id, text: reply.text, proof: reply.proof, follow: reply.follow, mood: reply.mood, kind: reply.kind, pending },
    ]);
    if (pending) {
      const n = seqRef.current;
      improve(said, reply, msgs).then((better) => {
        const { ctx, ...shown } = better || {};
        // only if nothing was asked (or cleared) in the meantime
        if (ctx && seqRef.current === n) ctxRef.current = { ...ctxRef.current, ...ctx };
        setMsgs((m) => m.map((x) => (x.id === id ? { ...x, ...shown, pending: false } : x)));
      });
    }
  };
  const send = (e) => {
    e.preventDefault();
    const said = draft.trim();
    // nothing written yet: point at the field instead of doing nothing
    if (!said) {
      const form = formRef.current;
      form.classList.remove("is-nope");
      // restart the shake if it is asked for twice in a row
      void form.offsetWidth;
      form.classList.add("is-nope");
      inputRef.current.focus();
      return;
    }
    ask({ text: said });
    setDraft("");
  };
  const reset = () => {
    seqRef.current += 1;
    ctxRef.current = {};
    setMsgs([]);
    setPhase("idle");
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
  // Volt is still saying hello (and nobody has cut in with a question)
  const greeting = !started && hello !== "idle";
  const typing = !done || (greeting && hello !== "wait");

  return (
    <div
      className={`volt ${done ? "is-done" : "is-typing"} ${used || started ? "is-used" : ""} ${greeting ? "is-greeting" : ""}`}
      ref={cardRef}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div className="volt-head">
                <span className="volt-bot" ref={botRef}>
          <span className="volt-bot-in">
            <VoltBot state={!done ? phase : greeting && hello !== "wait" ? hello : writing && draft ? "listen" : "idle"} cue={cue} />
          </span>
        </span>
        <span className="volt-id">
          <strong>
            Volt
            {/* only while the model is really the one answering */}
            {aiOn() && (
              <em className="volt-ai" title={L("Typed questions are answered by an AI model", "الأسئلة المكتوبة يجيب عنها نموذج ذكاء اصطناعي")}>
                <BsStars aria-hidden="true" /> AI
              </em>
            )}
          </strong>
          <span>
            <span className="volt-on" aria-hidden="true" /> {last && last.pending ? L("Thinking…", "يفكّر…") : typing ? L("Typing…", "يكتب…") : L("Online · ask me anything", "متصل · اسألني أي شيء")}
          </span>
        </span>
        {!started && <span className="volt-live">{L("Live chat", "محادثة مباشرة")}</span>}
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
            <p>
              {hello === "idle" ? (
                HELLO
              ) : hello === "wait" ? (
                <span className="volt-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              ) : (
                <Typed text={HELLO} onPhase={setHello} onTick={started ? undefined : follow_} />
              )}
            </p>
          </div>
        </div>
        {!started && (
          <div className="volt-start">
            <span className="volt-label">{L("Tap a question, or type your own below", "اختر سؤالًا، أو اكتب سؤالك في الأسفل")}</span>
            <div className="volt-tiles" role="group" aria-label={L("Suggested questions", "أسئلة مقترحة")}>
              {STARTERS.map((s) => {
                const Icon = ICONS[s.icon];
                return (
                  <button key={s.q} type="button" className="volt-tile" style={{ "--i": STARTERS.indexOf(s) }} onClick={() => ask({ ...s, say: s.q })}>
                    <span className="volt-tile-ico" aria-hidden="true">
                      <Icon />
                    </span>
                    <span className="volt-tile-txt">{s.q}</span>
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
            <div className="volt-row" key={m.id} data-kind={m.kind}>
              <span className="volt-ava" aria-hidden="true">
                <VoltBot />
              </span>
              <div className={`volt-msg volt-msg--volt ${full ? "is-full" : ""}`}>
                {/* a tap on an answer that is still arriving shows all of it */}
                <p onClick={live && !done && !m.pending ? () => skipRef.current && skipRef.current() : undefined}>
                  {live && m.pending ? (
                    // the model is writing: the same three dots, for as long as it takes
                    <span className="volt-dots" role="img" aria-label={L("Volt is thinking", "Volt يفكّر")}>
                      <i />
                      <i />
                      <i />
                    </span>
                  ) : live ? (
                    <Typed key={m.id} text={m.text} onPhase={onPhase} onTick={follow_} skipRef={skipRef} />
                  ) : (
                    m.text
                  )}
                </p>
                {m.ai && full && <ByAI />}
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
        <form className="volt-form" onSubmit={send} ref={formRef}>
          <FiMessageCircle className="volt-form-ico" aria-hidden="true" />
          <label className="volt-sr" htmlFor="volt-input">
            {L(`Ask Volt about ${FIRST}`, `اسأل Volt عن ${FIRST}`)}
          </label>
          <input
            id="volt-input"
            ref={inputRef}
            type="text"
            dir={draft ? "auto" : undefined}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onFocus={() => {
              setWriting(true);
              setUsed(true);
            }}
            onBlur={() => setWriting(false)}
            placeholder={started ? L("Ask a follow-up…", "اسأل سؤالًا آخر…") : used ? L(`Ask anything about ${FIRST}…`, `اسأل أي شيء عن ${FIRST}…`) : ""}
            autoComplete="off"
            maxLength={160}
            enterKeyHint="send"
          />
          {/* until the field is touched it types example questions to itself */}
          {!used && !started && !draft && <GhostPrompt lines={EXAMPLES} />}
          <button type="submit" className="volt-send" aria-label={L("Send", "إرسال")}>
            <FiSend aria-hidden="true" />
          </button>
        </form>
        {/* says in words what the field is for, until the first message is out */}
        {!started && (
          <p className="volt-hint">
            <span className="volt-hint-key">
              <kbd>Enter</kbd> {L("to send", "للإرسال")}
            </span>
            <span>{L("Volt replies right here", "يرد Volt هنا مباشرة")}</span>
          </p>
        )}
      </div>
    </div>
  );
}

export default VoltCard;
