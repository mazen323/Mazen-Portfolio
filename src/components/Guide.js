import React, { useCallback, useEffect, useRef, useState } from "react";
import { FiArrowUp, FiRotateCcw, FiX } from "react-icons/fi";
import { FiArrowRight, FiCornerDownRight } from "./ui/Dir";
import useMediaQuery from "../hooks/useMediaQuery";
import useLiveVitals from "../hooks/useLiveVitals";
import VoltBot from "./ui/VoltBot";
import Typed from "./ui/Typed";
import { ByAI, Proof } from "./Home/VoltCard";
import { contextFor, respond } from "./Home/voltBrain";
import { improve, wantsAI } from "./Home/voltAI";
import { L } from "../i18n";

// one short, true line per stop on the page
const STOPS = [
  {
    id: "home",
    label: L("Intro", "البداية"),
    line: L(
      "Hi, I'm Volt. Ask me about Mazen from anywhere on the page, or let me walk you through it.",
      "مرحبًا، أنا Volt. اسألني عن مازن من أي مكان في الصفحة، أو دعني آخذك في جولة."
    ),
  },
  {
    id: "about",
    label: L("About", "نبذة"),
    line: L(
      "This is Mazen: a front-end developer in Cairo, at CrocoIT since May 2024.",
      "هذا مازن: مطوّر واجهات أمامية في القاهرة، يعمل في CrocoIT منذ مايو 2024."
    ),
  },
  {
    id: "library",
    label: L("Library", "المكتبة"),
    line: L(
      "Pull any book off the shelf. Each one opens a product he shipped, and you can turn its pages.",
      "اسحب أي كتاب من الرف. كل كتاب يفتح منتجًا سلّمه، ويمكنك تقليب صفحاته."
    ),
  },
  {
    id: "experience",
    label: L("Experience", "الخبرة"),
    line: L(
      "Six products, all live. The ruler counts every month on the job.",
      "ستة منتجات، وجميعها تعمل. المسطرة تعدّ كل شهر قضاه في العمل."
    ),
  },
  {
    id: "projects",
    label: L("Work", "الأعمال"),
    line: L(
      "Each case study shows its real mobile Lighthouse scores, good and bad.",
      "كل دراسة حالة تعرض نتائج Lighthouse الحقيقية على الموبايل، الجيد منها والضعيف."
    ),
  },
  {
    id: "skills",
    label: L("Skills", "المهارات"),
    line: L(
      "Pick a skill with a number on it to see which products used it.",
      "اختر مهارة عليها رقم لترى المنتجات التي استُخدمت فيها."
    ),
  },
  {
    id: "resume",
    label: L("Resume", "السيرة الذاتية"),
    line: L("Short on time? The whole story fits on one page.", "وقتك ضيق؟ القصة كلها في صفحة واحدة."),
  },
  {
    id: "contact",
    label: L("Contact", "تواصل"),
    line: L(
      "That's the tour. Email is the fastest way to reach him.",
      "انتهت الجولة. البريد الإلكتروني أسرع طريقة للوصول إليه."
    ),
  },
];
const CLOSED_KEY = "guide-closed";

function goTo(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = id === "home" ? 0 : el.getBoundingClientRect().top + window.pageYOffset - 70;
  window.scrollTo({ top, behavior: "smooth" });
}

/**
 * Volt, the page assistant. It follows the visitor down the page, knows which
 * section (and which case study) is on screen, offers the questions that fit
 * it, and answers in place with the same engine as the hero console
 * (voltBrain.js). The tour is still there, as the quiet option.
 *
 * It stays out of the way: closed by default, it only raises a one-line
 * suggestion when the visitor settles on a new section, and never again
 * once they have closed it.
 */
function Guide() {
  const [at, setAt] = useState(0);
  const [proj, setProj] = useState(null);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [away, setAway] = useState(false);
  // the welcome tag: "idle" until Volt is first seen, "on" while it shows, then "done"
  const [greet, setGreet] = useState("idle");
  const [docked, setDocked] = useState(false);
  // the question being answered, if any: { q, text, proof, follow }
  const [qa, setQa] = useState(null);
  // what Volt is doing with it: "think", "speak", then "idle"
  const [phase, setPhase] = useState("idle");
  const [cue, setCue] = useState("");
  // a one-line suggestion raised beside the robot while the panel is closed
  const [nudge, setNudge] = useState(null);
  const [draft, setDraft] = useState("");
  const [writing, setWriting] = useState(false);
  const small = useMediaQuery("(max-width: 991px)");
  const vitals = useLiveVitals();
  const rootRef = useRef(null);
  const botRef = useRef(null);
  const bodyRef = useRef(null);
  const inputRef = useRef(null);
  const skipRef = useRef(null);
  const closedRef = useRef(false);
  const ctxRef = useRef({});
  const seqRef = useRef(0);
  const nudgedRef = useRef(new Set());
  const qaRef = useRef(qa);
  qaRef.current = qa;
  const done = !qa || phase === "idle";

  // arrive once the preloader is gone
  useEffect(() => {
    try {
      closedRef.current = window.sessionStorage.getItem(CLOSED_KEY) === "1";
    } catch (e) {
      closedRef.current = false;
    }
    const t = setTimeout(() => setReady(true), 1700);
    return () => clearTimeout(t);
  }, []);

  // which section is on screen, and which case study inside the work section
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.4;
      let current = 0;
      STOPS.forEach(({ id }, i) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = i;
      });
      setAt(current);
      let reading = null;
      if (STOPS[current].id === "projects")
        document.querySelectorAll('[id^="case-"]:not([id^="case-points"])').forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.top <= line * 1.4 && r.bottom > line) reading = el.id.slice(5);
        });
      setProj(reading);
      const doc = document.documentElement;
      // (the page is one screen tall while the preloader holds it, so never at the very top)
      setAway(window.scrollY > 400 && window.scrollY + window.innerHeight > doc.scrollHeight - 160);
      // same line the mobile dock appears at (the hero is behind): there Volt rides in the dock
      const home = document.getElementById("home");
      const pastHero = home ? home.getBoundingClientRect().bottom < window.innerHeight * 0.6 : window.scrollY > 320;
      setDocked(pastHero);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // the eyes follow a mouse pointer
  useEffect(() => {
    let raf = 0;
    let last = null;
    const apply = () => {
      raf = 0;
      const bot = botRef.current;
      if (!bot || !last) return;
      const r = bot.getBoundingClientRect();
      const dx = last.clientX - (r.left + r.width / 2);
      const dy = last.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 240) * 3;
      bot.style.setProperty("--ex", `${((dx / d) * k).toFixed(2)}px`);
      bot.style.setProperty("--ey", `${((dy / d) * k).toFixed(2)}px`);
    };
    const onMove = (e) => {
      if (e.pointerType !== "mouse") return;
      last = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  // while an answer arrives keep its newest words in view; once it is out, show it from the top
  const follow_ = useCallback(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);
  const onPhase = useCallback((p) => {
    setPhase(p);
    const a = qaRef.current;
    if (p !== "idle" || !a) return;
    // Volt reacts to the kind of answer: a hop, a shake of the head, or a tilt
    setCue(`${a.mood || "yes"}:${a.n}`);
    const el = bodyRef.current;
    if (el && el.scrollHeight > el.clientHeight) el.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // on small screens an untouched tip steps aside by itself, and when the section changes
  const busy = Boolean(qa) || writing || draft !== "";
  useEffect(() => {
    if (!small || !open || busy) return undefined;
    const t = setTimeout(() => setOpen(false), 8000);
    return () => clearTimeout(t);
  }, [small, open, busy]);
  const seenAt = useRef(0);
  useEffect(() => {
    if (small && seenAt.current !== at && !busy) setOpen(false);
    seenAt.current = at;
  }, [small, at, busy]);

  // a phone keyboard covers the bottom of the screen: lift the panel above it
  useEffect(() => {
    const vv = window.visualViewport;
    const root = rootRef.current;
    if (!vv || !writing) {
      if (root) root.style.removeProperty("--kb");
      return undefined;
    }
    const lift = () => root.style.setProperty("--kb", `${Math.max(0, window.innerHeight - vv.height - vv.offsetTop)}px`);
    vv.addEventListener("resize", lift);
    vv.addEventListener("scroll", lift);
    lift();
    return () => {
      vv.removeEventListener("resize", lift);
      vv.removeEventListener("scroll", lift);
    };
  }, [writing]);

  const remember = (closed) => {
    closedRef.current = closed;
    try {
      window.sessionStorage.setItem(CLOSED_KEY, closed ? "1" : "0");
    } catch (e) {
      /* private mode: the choice just lasts for this page view */
    }
  };
  const back = () => {
    seqRef.current += 1;
    ctxRef.current = {};
    setQa(null);
    setPhase("idle");
  };
  const close = () => {
    remember(true);
    setOpen(false);
    setNudge(null);
    back();
  };
  // opened by hand: Volt looks up, and on a wide screen the field is ready to type in
  // (not on a phone, where focusing would throw the keyboard over the page)
  const show = () => {
    remember(false);
    setGreet("done");
    setNudge(null);
    setOpen(true);
    setCue(`nod:${Date.now()}`);
    if (!small) setTimeout(() => inputRef.current && inputRef.current.focus({ preventScroll: true }), 120);
  };
  const toggle = () => (open ? close() : show());

  const stop = STOPS[at];
  const next = STOPS[at + 1];
  const here = contextFor(stop.id, proj);

  // one path for typed questions and tapped suggestions; a typed question
  // inherits the case study on screen ("what is it built with?")
  const ask = (input) => {
    const said = input.text || input.say || input.label;
    const ctx = ctxRef.current.project || !proj ? ctxRef.current : { ...ctxRef.current, project: proj };
    const reply = respond(input.to ? { to: input.to, text: said } : { text: said }, ctx);
    ctxRef.current = reply.ctx;
    // set with the answer, so it never shows as finished for a frame
    setPhase("think");
    seqRef.current += 1;
    const n = seqRef.current;
    // a typed question may go to the model for its wording; the local answer waits behind it
    const pending = wantsAI(input, reply);
    const before = qaRef.current ? [{ from: "me", text: qaRef.current.q }, { from: "volt", text: qaRef.current.text }] : [];
    setQa({ n, q: said, text: reply.text, proof: reply.proof, follow: reply.follow || [], mood: reply.mood, pending });
    if (pending)
      improve(said, reply, before).then((better) => {
        const { ctx: learned, ...shown } = better || {};
        // only if nothing was asked (or cleared) in the meantime
        if (learned && seqRef.current === n) ctxRef.current = { ...ctxRef.current, ...learned };
        setQa((was) => (was && was.n === n ? { ...was, ...shown, pending: false } : was));
      });
  };
  const send = (e) => {
    e.preventDefault();
    const said = draft.trim();
    if (!said) return;
    ask({ text: said });
    setDraft("");
  };

  // wide screens: Volt lives in the hero console first, and steps out once the visitor scrolls on
  // (on phones it arrives together with the dock, once the hero is behind)
  const gone = away || (small ? !docked : at === 0);

  // the first time Volt is on screen it introduces itself for a few seconds
  useEffect(() => {
    if (ready && !gone && greet === "idle") setGreet("on");
  }, [ready, gone, greet]);
  useEffect(() => {
    if (greet !== "on") return undefined;
    const t = setTimeout(() => setGreet("done"), 4600);
    return () => clearTimeout(t);
  }, [greet]);

  const shown = open && !gone;
  const chips = qa ? (done ? qa.follow.slice(0, 3) : []) : here.chips;
  const state = !done ? phase : shown && writing && draft ? "listen" : "idle";

  // closed, and the visitor has settled on a new place: raise one question that fits it,
  // once per place, and take it down again. Scrolling past quickly raises nothing
  const place = `${stop.id}/${proj || ""}`;
  const offer = here.chips[0];
  useEffect(() => {
    setNudge(null);
    if (!ready || gone || open || greet !== "done" || closedRef.current || nudgedRef.current.has(place)) return undefined;
    let down = 0;
    const up = setTimeout(() => {
      nudgedRef.current.add(place);
      setNudge(offer);
      down = setTimeout(() => setNudge(null), 5200);
    }, 1400);
    return () => {
      clearTimeout(up);
      clearTimeout(down);
    };
    // (offer follows place)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place, ready, gone, open, greet]);

  // Escape closes the panel and hands focus back to the robot
  useEffect(() => {
    if (!shown) return undefined;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      const inside = rootRef.current && rootRef.current.contains(document.activeElement);
      setOpen(false);
      if (inside && botRef.current) botRef.current.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shown]);

  // on a phone the panel sits on the content: a tap anywhere else puts it away
  useEffect(() => {
    if (!shown || !small) return undefined;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [shown, small]);

  const signUp = (greet === "on" || Boolean(nudge)) && !gone && !open;

  return (
    <aside
      ref={rootRef}
      className={`guide ${ready ? "is-ready" : ""} ${shown ? "is-open" : ""} ${gone ? "is-away" : ""} ${
        at === 0 ? "is-hero" : ""
      } ${signUp ? "is-greet" : ""} ${small && docked ? "is-docked" : ""}`}
      aria-label={L("Volt, the page assistant", "Volt، مساعد الصفحة")}
      inert={gone ? "" : undefined}
    >
      <div className="guide-bubble va" inert={shown ? undefined : ""}>
        <div className="va-head">
          <span className="va-tag">
            <strong>Volt</strong>
            {/* re-keyed so the place rolls in when it changes */}
            <span key={`${at}${here.name || ""}`}>
              {stop.label}
              {here.name ? ` · ${here.name}` : ""}
            </span>
          </span>
          {qa && (
            <button type="button" className="va-icon" onClick={back} aria-label={L("Clear this answer", "مسح هذه الإجابة")}>
              <FiRotateCcw aria-hidden="true" />
            </button>
          )}
          <button type="button" className="va-icon" onClick={close} aria-label={L("Close Volt", "إغلاق Volt")}>
            <FiX aria-hidden="true" />
          </button>
        </div>

        <div className="va-body" ref={bodyRef} role="status" aria-live="polite" aria-busy={!done}>
          {qa ? (
            <>
              <p className="va-q" dir="auto">
                {qa.q}
              </p>
              {/* a tap on an answer that is still arriving shows all of it */}
              <p className="va-a" onClick={done || qa.pending ? undefined : () => skipRef.current && skipRef.current()}>
                {qa.pending ? (
                  // the model is writing: the same three dots, for as long as it takes
                  <span className="volt-dots" role="img" aria-label={L("Volt is thinking", "Volt يفكّر")}>
                    <i />
                    <i />
                    <i />
                  </span>
                ) : (
                  <Typed key={qa.n} text={qa.text} onPhase={onPhase} onTick={follow_} skipRef={skipRef} />
                )}
              </p>
              {qa.ai && done && <ByAI />}
              {qa.proof && done && (
                <div className="volt-proof">
                  <Proof proof={qa.proof} vitals={vitals} onAsk={ask} />
                </div>
              )}
            </>
          ) : (
            <p className="guide-line" key={`${at}${here.name || ""}`}>
              {here.line || stop.line}
            </p>
          )}
        </div>

        {chips.length > 0 && (
          <div className="va-chips" role="group" aria-label={L("Suggested questions", "أسئلة مقترحة")} key={qa ? qa.q : `${at}${here.name || ""}`}>
            {chips.map((c) => (
              <button key={c.label} type="button" className="volt-chip" onClick={() => ask(c)} aria-label={c.say}>
                <FiCornerDownRight aria-hidden="true" />
                {c.label}
              </button>
            ))}
          </div>
        )}

        <form className="va-form" onSubmit={send}>
          <label className="volt-sr" htmlFor="va-input">
            {L("Ask Volt about Mazen", "اسأل Volt عن مازن")}
          </label>
          <input
            id="va-input"
            ref={inputRef}
            type="text"
            dir={draft ? "auto" : undefined}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onFocus={() => setWriting(true)}
            onBlur={() => setWriting(false)}
            placeholder={here.name ? L(`Ask about ${here.name}…`, `اسأل عن ${here.name}…`) : L("Ask Volt anything…", "اسأل Volt أي شيء…")}
            autoComplete="off"
            maxLength={160}
            enterKeyHint="send"
          />
          <button type="submit" className="va-send" disabled={!draft.trim()} aria-label={L("Send", "إرسال")}>
            <FiArrowUp aria-hidden="true" />
          </button>
        </form>

        <button type="button" className="va-tour" onClick={() => goTo(next ? next.id : "home")}>
          <span>{L("Tour", "الجولة")}</span>
          {at === 0 ? L("Start with About", "ابدأ بالنبذة") : next ? `${L("Next", "التالي")}: ${next.label}` : L("Back to the top", "العودة إلى الأعلى")}
          <FiArrowRight aria-hidden="true" />
        </button>
      </div>

      {/* the introduction first, then one fitting question per place; a press asks it */}
      <button
        type="button"
        className={`guide-sign ${nudge ? "is-ask" : ""}`}
        onClick={() => {
          const q = nudge;
          show();
          if (q) ask(q);
        }}
        inert={signUp ? undefined : ""}
      >
        {nudge ? (
          <>
            <span>{here.name ? L(`Ask Volt about ${here.name}`, `اسأل Volt عن ${here.name}`) : L("Ask Volt", "اسأل Volt")}</span>
            <strong>{nudge.say}</strong>
          </>
        ) : (
          <>
            <strong>{L("Ask me anything", "اسألني أي شيء")}</strong>
            <span>{small ? L("I'm Volt. Tap to ask", "أنا Volt. اضغط واسأل") : L("I'm Volt, I know this page", "أنا Volt، وأعرف هذه الصفحة")}</span>
          </>
        )}
      </button>

      <button
        type="button"
        className="guide-bot"
        ref={botRef}
        onClick={toggle}
        aria-expanded={open}
        aria-label={open ? L("Volt, the page assistant. Close", "Volt، مساعد الصفحة. إغلاق") : L("Volt, the page assistant. Open", "Volt، مساعد الصفحة. فتح")}
      >
        <VoltBot state={state} cue={cue} />
      </button>
    </aside>
  );
}

export default Guide;
