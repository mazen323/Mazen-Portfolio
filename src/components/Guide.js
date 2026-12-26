import React, { useEffect, useRef, useState } from "react";
import { FiX } from "react-icons/fi";
import { FiArrowRight } from "./ui/Dir";
import useMediaQuery from "../hooks/useMediaQuery";
import VoltBot from "./ui/VoltBot";
import { L } from "../i18n";

// one short, true line per stop on the page
const STOPS = [
  {
    id: "home",
    label: L("Intro", "البداية"),
    line: L(
      "Hi, I'm Volt. I can walk you through Mazen's work, one section at a time.",
      "مرحبًا، أنا Volt. يمكنني أن آخذك في جولة على أعمال مازن، قسمًا بعد قسم."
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
 * Volt: a small scripted guide. It greets the visitor, watches the pointer,
 * and offers the next section. Not a chat bot; every line is written by hand.
 */
function Guide() {
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [away, setAway] = useState(false);
  // the welcome sign: "idle" until Volt is first seen, "on" while it is held up, then "done"
  const [greet, setGreet] = useState("idle");
  const [docked, setDocked] = useState(false);
  const small = useMediaQuery("(max-width: 991px)");
  const botRef = useRef(null);
  const closedRef = useRef(false);

  // arrive once the preloader is gone, and say hello
  useEffect(() => {
    try {
      closedRef.current = window.sessionStorage.getItem(CLOSED_KEY) === "1";
    } catch (e) {
      closedRef.current = false;
    }
    const t = setTimeout(() => setReady(true), 1700);
    return () => clearTimeout(t);
  }, []);

  // which section is on screen; eyes glance the way the page is moving
  useEffect(() => {
    let raf = 0;
    let lastY = window.scrollY;
    let settle = 0;
    let look = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.4;
      let current = 0;
      STOPS.forEach(({ id }, i) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = i;
      });
      setAt(current);
      const doc = document.documentElement;
      // (the page is one screen tall while the preloader holds it, so never at the very top)
      setAway(window.scrollY > 400 && window.scrollY + window.innerHeight > doc.scrollHeight - 160);
      // same line the mobile dock appears at (the hero is behind): there Volt rides in the dock
      const home = document.getElementById("home");
      const pastHero = home ? home.getBoundingClientRect().bottom < window.innerHeight * 0.6 : window.scrollY > 320;
      setDocked(pastHero);
      const bot = botRef.current;
      if (bot) {
        const dy = window.scrollY - lastY;
        // write the look direction only when it changes, not on every frame
        const dir = dy > 0 ? 1 : dy < 0 ? -1 : 0;
        if (dir && dir !== look) {
          look = dir;
          bot.style.setProperty("--ey", `${dir * 2.5}px`);
        }
        clearTimeout(settle);
        settle = setTimeout(() => {
          look = 0;
          bot.style.setProperty("--ey", "0px");
        }, 260);
      }
      lastY = window.scrollY;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(settle);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // eyes follow a mouse pointer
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

  // a new section: speak up again, unless the visitor asked for quiet
  // (wide screens only: on a phone the tip would sit on the content, so it opens on tap)
  // (and only once the welcome sign is back down)
  useEffect(() => {
    if (ready && greet === "done" && !closedRef.current && !small) setOpen(true);
  }, [at, ready, small, greet]);

  // on small screens an opened tip steps aside by itself, and when the section changes
  useEffect(() => {
    if (!small || !open) return undefined;
    const t = setTimeout(() => setOpen(false), 8000);
    return () => clearTimeout(t);
  }, [small, open]);
  const seenAt = useRef(0);
  useEffect(() => {
    if (small && seenAt.current !== at) setOpen(false);
    seenAt.current = at;
  }, [small, at]);

  const remember = (closed) => {
    closedRef.current = closed;
    try {
      window.sessionStorage.setItem(CLOSED_KEY, closed ? "1" : "0");
    } catch (e) {
      /* private mode: the choice just lasts for this page view */
    }
  };
  const close = () => {
    remember(true);
    setOpen(false);
  };
  const toggle = () => {
    if (open) close();
    else {
      remember(false);
      setGreet("done");
      setOpen(true);
    }
  };

  // wide screens: Volt lives in the hero console first, and steps out once the visitor scrolls on
  // (on phones it arrives together with the dock, once the hero is behind)
  const gone = away || (small ? !docked : at === 0);

  // the first time Volt is on screen it holds up a welcome sign for a few seconds
  useEffect(() => {
    if (ready && !gone && greet === "idle") setGreet("on");
  }, [ready, gone, greet]);
  useEffect(() => {
    if (greet !== "on") return undefined;
    const t = setTimeout(() => setGreet("done"), 4600);
    return () => clearTimeout(t);
  }, [greet]);
  const stop = STOPS[at];
  const next = STOPS[at + 1];

  return (
    <aside
      className={`guide ${ready ? "is-ready" : ""} ${open && !gone ? "is-open" : ""} ${gone ? "is-away" : ""} ${
        at === 0 ? "is-hero" : ""
      } ${greet === "on" && !gone ? "is-greet" : ""} ${small && docked ? "is-docked" : ""}`}
      aria-label={L("Page guide", "مرشد الصفحة")}
      inert={gone ? "" : undefined}
    >
      <div className="guide-bubble" role="status" aria-live="polite" inert={open && !gone ? undefined : ""}>
        <button type="button" className="guide-close" onClick={close} aria-label={L("Hide the guide's tips", "إخفاء نصائح المرشد")}>
          <FiX aria-hidden="true" />
        </button>
        {/* re-keyed so each new line rises in */}
        <p className="guide-line" key={at}>
          {stop.line}
        </p>
        <button type="button" className="guide-next" onClick={() => goTo(next ? next.id : "home")}>
          {at === 0
            ? L("Start the tour", "ابدأ الجولة")
            : next
            ? `${L("Next", "التالي")}: ${next.label}`
            : L("Back to the top", "العودة إلى الأعلى")}
          <FiArrowRight aria-hidden="true" />
        </button>
      </div>

      <span className="guide-sign" role="status">
        <strong>{L("Welcome!", "أهلًا بك!")}</strong>
        <span>
          {small
            ? L("I'm Volt. Tap me for a tour", "أنا Volt. اضغط عليّ لنبدأ الجولة")
            : L("I'm Volt, your guide here", "أنا Volt، مرشدك هنا")}
        </span>
      </span>

      <button
        type="button"
        className="guide-bot"
        ref={botRef}
        onClick={toggle}
        aria-expanded={open}
        aria-label={
          open
            ? L("Volt, the page guide. Hide tips", "Volt، مرشد الصفحة. إخفاء النصائح")
            : L("Volt, the page guide. Show tips", "Volt، مرشد الصفحة. عرض النصائح")
        }
      >
        <VoltBot />
      </button>
    </aside>
  );
}

export default Guide;
