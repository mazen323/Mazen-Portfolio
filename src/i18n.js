/**
 * Two languages, one build.
 * English lives at the site root and is the default; Arabic lives under /ar/.
 * The language is read once from the URL, so every module can pick its text
 * with L(english, arabic) while it loads. Switching language is a page load.
 */
const BASE = (process.env.PUBLIC_URL || "").replace(/\/$/, "");
const path = typeof window === "undefined" ? "/" : window.location.pathname;
const rest = path.startsWith(BASE) ? path.slice(BASE.length) : path;

export const LANG = /^\/ar(\/|$)/.test(rest) ? "ar" : "en";
export const RTL = LANG === "ar";

/** Pick the text for the current language. */
export const L = (en, ar) => (RTL ? ar : en);

export const langUrl = (lang) => `${BASE}/${lang === "ar" ? "ar/" : ""}`;

const JUMP_KEY = "lang-jump";

/** Load the other language, landing on the section the visitor was reading. */
export function switchLang(sectionId) {
  try {
    if (sectionId) window.sessionStorage.setItem(JUMP_KEY, sectionId);
  } catch (e) {
    /* private mode: the page just opens at the top */
  }
  window.location.assign(langUrl(RTL ? "en" : "ar"));
}

/** The section to return to after a language switch (read once). */
export function takeJump() {
  try {
    const id = window.sessionStorage.getItem(JUMP_KEY);
    window.sessionStorage.removeItem(JUMP_KEY);
    return id;
  } catch (e) {
    return null;
  }
}

/** "A, B and C" / "A، B و C" */
export const list = (a) => {
  if (a.length < 2) return a.join("");
  if (!RTL) return `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`;
  // Arabic repeats "و" between every item; it joins an Arabic word directly
  // and keeps a (non-breaking) space before a Latin one
  return a.map((x, n) => (n === 0 ? x : `${/^[\u0600-\u06FF]/.test(x) ? "و" : "و\u00a0"}${x}`)).join(" ");
};

export const ARABIC_FONTS =
  "https://fonts.googleapis.com/css2?family=Alexandria:wght@500;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap";

if (typeof document !== "undefined") {
  const root = document.documentElement;
  root.lang = LANG;
  root.dir = RTL ? "rtl" : "ltr";
  // the built /ar/ page already links the fonts; this covers the dev server
  if (RTL && !document.getElementById("ar-fonts")) {
    const link = document.createElement("link");
    link.id = "ar-fonts";
    link.rel = "stylesheet";
    link.href = ARABIC_FONTS;
    document.head.appendChild(link);
  }
}

/** Arabic counted nouns: 1 مشروع واحد, 2 مشروعان, 3 to 10 مشاريع, 11+ مشروعًا. */
export const arCount = (n, one, two, few, many) => {
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return `${n} ${few}`;
  return `${n} ${many}`;
};

/** Keeps a phone number or similar left-to-right inside Arabic text. */
export const ltr = (s) => (RTL ? `\u2066${s}\u2069` : s);
