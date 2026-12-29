import {
  CASE_STUDIES,
  CERTIFICATIONS,
  CV_FILE,
  CV_FILE_NAME,
  EDUCATION,
  JOB,
  LANGUAGES,
  PILLARS,
  PROFILE,
  SIDE_PROJECTS,
  SKILL_GROUPS,
  STATS,
} from "../../data/profile";
import { RTL, L, arCount, list, ltr } from "../../i18n";

/**
 * Volt's head: turns whatever the visitor types into an answer.
 * There is no language model behind it: it runs in the browser, and every
 * fact it states is read from profile.js. So it never makes things up.
 *
 * A message goes through four steps (see respond() at the bottom):
 *   1. read      normalise it, expand shorthand, and if nothing matches,
 *                repair typos against the words Volt knows
 *   2. classify  what kind of message is it?
 *                  inscope      a question about Mazen's work
 *                  smalltalk    greeting, thanks, a joke, "what can you do"
 *                  outscope     about something else (weather, news, a task)
 *                  injection    an attempt to change what Volt is
 *                  unclear      too little to go on: ask, do not guess
 *                  handoff      about Mazen, but not in profile.js: pass it on
 *   3. answer    built from the data, using what the conversation was about
 *   4. remember  topic, project, what was offered, what was just said
 * The reply carries its kind and a mood, so the robot can react to it.
 */

export const short = (name) =>
  name.replace(" Company Website", "").replace(" for Luggage", "").replace(" Online Academy", "").replace(" Pharmacy", "");

export const FIRST = PROFILE.name.split(" ")[0];
const scoreOf = (p, label) => (p.lighthouse.find((m) => m.label === label) || {}).score;
export const PERF = CASE_STUDIES.map((p) => ({ id: p.id, name: short(p.name), score: scoreOf(p, "Performance") })).filter(
  (p) => p.score != null
);
const PERF_MIN = Math.min(...PERF.map((p) => p.score));
const PERF_MAX = Math.max(...PERF.map((p) => p.score));
const SINCE = JOB.since;
const YEARS = `${STATS[0].value}${STATS[0].suffix}`;
const FOCUS = PROFILE.focus.split(" · ");
const pick = (key, n) => SKILL_GROUPS.find((g) => g.key === key).items.slice(0, n);
const CORE = [...pick("fw", 4), ...pick("ecom", 2), ...pick("api", 2), ...pick("lang", 2)];
const byId = (id) => CASE_STUDIES.find((p) => p.id === id);

/* ---------- reading the question ---------- */

// Arabic is typed with or without marks and hamzas, and ة/ه and ى/ي are
// swapped all the time: read every spelling the same way
const fold = (s) =>
  s
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
// chat shorthand, written out before anything is matched
const SHORTHAND = {
  u: "you",
  r: "are",
  ur: "your",
  wat: "what",
  wht: "what",
  hw: "how",
  abt: "about",
  pls: "please",
  plz: "please",
  thx: "thanks",
  ty: "thanks",
  yrs: "years",
  proj: "project",
  projs: "projects",
  dev: "developer",
  "what's": "what is",
  whats: "what is",
  "who's": "who is",
  whos: "who is",
  "he's": "he is",
  "it's": "it is",
  "how's": "how is",
  "where's": "where is",
};
const norm = (s) =>
  ` ${fold(s)
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[?؟!,،;:()"“”]/g, " ")
    // a full stop ends a sentence, but it belongs to "next.js"
    .replace(/\.(?![a-z0-9])/g, " ")
    .split(/\s+/)
    .map((w) => SHORTHAND[w] || w)
    .join(" ")
    .trim()} `;
// latin keys match at the start of a word ("ship" finds "shipped"); arabic keys match anywhere
const has = (t, k) => (/[a-z0-9]/.test(k[0]) ? t.includes(` ${k}`) : t.includes(fold(k)));
const weigh = (t, keys) => keys.reduce((sum, k) => (has(t, k) ? sum + k.trim().length : sum), 0);

const PROJECT_KEYS = {
  spc: ["spc", "academy", "medical", "الاكاديم", "الأكاديم"],
  fozdoc: ["fozdoc", "foz doc", "foz", "skin", "فوزدوك", "فوز دوك"],
  almasry: ["almasry", "al masry", "masry", "pharmacy", "المصري", "صيدلي"],
  alsannat: ["alsannat", "al sannat", "sannat", "luggage", "السنط", "شنط"],
  crocoit: ["crocoit website", "crocoit site", "crocoit.com", "company website", "corporate"],
  etlala: ["etlala", "fashion", "اطلال", "إطلال"],
};

const SKILL_KEYS = {
  "JavaScript (ES6+)": ["javascript", "js ", "es6"],
  TypeScript: ["typescript", "ts "],
  HTML5: ["html"],
  CSS3: ["css"],
  "React.js": ["react"],
  "Next.js": ["next.js", "nextjs", "next js", "next "],
  Redux: ["redux"],
  "Tailwind CSS": ["tailwind"],
  jQuery: ["jquery"],
  Bootstrap: ["bootstrap"],
  "Magento 2": ["magento"],
  "PWA Studio": ["pwa studio"],
  "Progressive Web Apps": ["pwa", "progressive web"],
  GraphQL: ["graphql"],
  "RESTful APIs": ["rest api", "restful", "rest "],
  MySQL: ["mysql"],
  "SQL Server": ["sql server"],
  Git: ["git "],
  npm: ["npm"],
  Figma: ["figma"],
  "Server-Side Rendering": ["ssr", "server-side", "server side"],
  "Web Accessibility": ["accessib", "a11y"],
  SEO: ["seo"],
};
const SKILLS = SKILL_GROUPS.flatMap((g) => g.items.map((item) => ({ item, group: g, keys: SKILL_KEYS[item] || [] }))).filter(
  (s) => s.keys.length
);

// asked about, but not something he lists: say so plainly
const OTHER_TECH = [
  "react native",
  "vue",
  "angular",
  "svelte",
  "nuxt",
  "remix",
  "astro",
  "gatsby",
  "flutter",
  "node",
  "express",
  "python",
  "django",
  "php",
  "laravel",
  "wordpress",
  "shopify",
  "docker",
  "kubernetes",
  "aws",
  "firebase",
  "mongodb",
  "kotlin",
  "swift",
  "c#",
  "c++",
  ".net",
  "ruby",
  "golang",
  "rust",
];

const ASPECTS = {
  stack: ["stack", "tech", "built with", "made with", "framework", "tools", "تقني", "ستخدم", "مبني"],
  speed: ["fast", "speed", "lighthouse", "performance", "score", "perf", "lcp", "cls", "سرع", "اداء", "أداء", "نتيج"],
  link: ["link", "url", "visit", "open", "live", "website", "see it", "رابط", "لينك", "افتح"],
  role: ["what did he do", "his role", "role", "did he", "contribut", "responsib", "عمل ايه", "عمل إيه", "دوره", "ماذا فعل", "ماذا عمل", "قام به"],
};
const POINTS_BACK = [" it ", " its ", " it's ", " that ", " this one ", " there ", " this project ", " same ", "ده", "دي", "فيه", "بتاعه", "هذا المشروع", "نفس المشروع"];

// order matters on a tie: the earlier, more specific intent wins
const INTENTS = [
  ["joke", ["joke", "funny", "make me laugh", "نكت", "ضحك", "هزر", "طرف"]],
  ["help", ["what can you do", "what can i ask", "what do you know", "what do you do", "how does this work", "how do you work", "help", "ماذا تستطيع", "تقدر تعمل", "اسالك عن ايه", "اسألك عن", "ساعدني", "مساعده"]],
  ["you", ["who are you", "what are you", "are you ai", "are you an ai", "are you a bot", "are you real", "are you human", "chatgpt", "your name", "robot", "انت مين", "إنت مين", "انت ايه", "من أنت", "من انت", "ما أنت", "بوت", "روبوت"]],
  ["howru", ["how are you", "how r u", "how's it going", "عامل ايه", "عامل إيه", "اخبارك", "أخبارك", "كيف حالك"]],
  ["thanks", ["thank", "thx", "great", "awesome", "nice", "cool", "شكرا", "تسلم", "تمام"]],
  ["bye", ["bye", "goodbye", "see you", "مع السلامة", "باي"]],
  ["hire", ["hire", "availab", "freelanc", "salary", "rate ", "rates", "cost", "price", "budget", "remote", "relocat", "open to", "job offer", "notice period", "interview", "opportunit", "توظيف", "متاح", "مرتب", "راتب", "سعر", "فريلانس"]],
  ["personal", ["age ", "old is", "how old", "married", "religion", "weakness", "hobb", "family", "عمره", "سنه كام", "كام سنه", "عنده كام", "كم عمر", "متجوز"]],
  ["phone", ["phone", "call ", "whatsapp", "number", "رقم", "تليفون", "موبايله", "واتس", "هاتف", "اتصال", "اتصل"]],
  ["social", ["linkedin", "github", "social", "لينكد", "جيت هاب", "الانترنت", "حساباته"]],
  ["cv", ["resume", "résumé", "cv ", "download", "pdf", "سي في", "السيرة", "السيره", "سيرته", "سيرة ذاتية"]],
  ["contact", ["reach", "contact", "email", "mail", "talk to", "get in touch", "message him", "تواصل", "ايميل", "إيميل", "بريد", "اكلم", "أكلم"]],
  ["edu", ["education", "degree", "university", "college", "study", "studied", "graduat", "gpa", "تعليم", "جامع", "كلي", "خريج", "تخرج", "دراس", "درس", "مؤهل"]],
  ["cert", ["certif", "course", "training", "كورس", "دورات", "شهاد"]],
  ["speaks", ["speak", "english", "arabic", "spoken", "بيتكلم", "انجليزي", "إنجليزي", "عربي"]],
  ["where", ["where", "location", "based", "city", "country", "cairo", "egypt", "timezone", "time zone", "فين", "أين", "اين", "ساكن", "يقيم", "مكان", "القاهر", "مصر"]],
  ["exp", ["experience", "years", "how long", "senior", "junior", "level", "career", "work at", "job", "company", "employer", "crocoit", "current", "خبر", "خبرت", "خبره", "سنين", "سنة", "شغال", "شركة", "وظيف"]],
  ["side", ["side project", "personal project", "hobby project", "practice project", "older", "open source", "repo", "شخصي", "جانبي", "مشاريع شخصية", "مشروع شخصي", "مشاريع جانبية", "تدريبي"]],
  ["site", ["what is this page", "what is this site", "what is this website", "what is this portfolio", "about this site", "about this page", "عباره عن ايه", "عن ايه الصفحه", "عن ايه الموقع", "ايه الموقع ده", "ايه الصفحه دي", "ما هذا الموقع", "ما هذه الصفحه"]],
  ["page", ["this page", "this site", "this website", "this portfolio", "vitals", "الصفح", "الموقع"]],
  ["perf", ["fast", "fastest", "quickest", "أسرع", "speed", "lighthouse", "performance", "score", "slow", "optimi", "سرع", "سريع", "اداء", "أداء", "لايت", "نتائج", "نتيج"]],
  ["backend", ["backend", "back-end", "back end", "full stack", "fullstack", "full-stack", "api ", "apis", "باك"]],
  ["ux", ["ux", "ui ", "design", "user flow", "تصميم", "ديزاين", "تجربة المستخدم", "تجربة الاستخدام"]],
  ["deploy", ["deploy", "server", "devops", "hosting", "production", "نشر", "سيرفر"]],
  ["ecom", ["e-commerce", "ecommerce", "commerce", "store", "shop", "checkout", "cart", "متجر", "متاجر", "تجار"]],
  ["strength", ["strength", "best at", "good at", "why ", "special", "different", "stand out", "should i", "مميز", "يميّز", "يميز", "ميزه", "ميزته", "مميزات", "نقاط القوه", "ليه", "لماذا", "قوته", "كيف يحقق"]],
  ["stack", ["stack", "tech", "skill", "tool", "framework", "language", "programming", "frontend", "front-end", "what does he use", "تقني", "لغات", "ستخدم", "ادوات", "أدوات", "مهارات", "ستاك"]],
  ["shipped", ["ship", "project", "built", "build", "product", "portfolio", "client", "case stud", "apps", "his work", "show me", "مشاريع", "مشروع", "اعمال", "أعمال", "منتج", "تطبيق", "شغله", "سلم", "انجز", "نفذ"]],
  ["who", ["who is", "who's", "about", "mazen", "himself", "bio", "background", "introduce", "summary", "مين", "من هو", "عنه", "نبذ", "عرفني", "عرّفني"]],
  ["hello", ["hi ", "hello", "hey", "salam", "good morning", "good evening", "مرحبا", "اهلا", "أهلا", "ازيك", "إزيك", "السلام", "هاي"]],
];

/* ---------- follow-ups: where the conversation can go next ---------- */

// label: what the chip shows. say: the question it asks in the visitor's voice
const to = (label, intent, say, extra) => ({ label, say, to: { intent, ...extra } });
const F = {
  who: to(L(`About ${FIRST}`, `عن ${FIRST}`), "who", L(`Who is ${FIRST}?`, `من هو ${FIRST}؟`)),
  exp: to(L("His experience", "خبرته"), "exp", L("What's his experience?", "ما خبرته؟")),
  shipped: to(L("What he shipped", "ما سلّمه"), "shipped", L("What has he shipped?", "ما المنتجات التي سلّمها؟")),
  stack: to(L("His stack", "تقنياته"), "stack", L("What's his stack?", "ما التقنيات التي يعمل بها؟")),
  perf: to(L("Site speed", "سرعة المواقع"), "perf", L("How fast are his sites?", "ما مدى سرعة مواقعه؟")),
  page: to(L("This page", "هذه الصفحة"), "page", L("How fast is this page?", "ما مدى سرعة هذه الصفحة؟")),
  contact: to(L("Contact him", "تواصل معه"), "contact", L("How do I reach him?", "كيف أتواصل معه؟")),
  cv: to(L("His résumé", "سيرته الذاتية"), "cv", L("Can I see his résumé?", "هل يمكنني رؤية سيرته الذاتية؟")),
  edu: to(L("Education", "التعليم"), "edu", L("What did he study?", "ماذا درس؟")),
  cert: to(L("Certificates", "الشهادات"), "cert", L("Which certificates does he have?", "ما الشهادات التي حصل عليها؟")),
  strength: to(L("What sets him apart", "ما يميّزه"), "strength", L("What sets him apart?", "ما الذي يميّزه؟")),
  ux: to(L("UX work", "تجربة المستخدم"), "ux", L("Does he do UX too?", "هل يعمل على تجربة المستخدم أيضًا؟")),
  deploy: to(L("Deployment", "النشر"), "deploy", L("Does he handle deployment?", "هل يتولّى النشر؟")),
  side: to(L("Side projects", "مشاريع شخصية"), "side", L("Any side projects?", "هل لديه مشاريع شخصية؟")),
  social: to(L("GitHub and LinkedIn", "GitHub و LinkedIn"), "social", L("Where is he online?", "أين أجده على الإنترنت؟")),
  speaks: to(L("Languages he speaks", "اللغات التي يتحدثها"), "speaks", L("Which languages does he speak?", "ما اللغات التي يتحدثها؟")),
  phone: to(L("Call him", "اتصل به"), "phone", L("Can I call him?", "هل يمكنني الاتصال به؟")),
  how: to(L("How he gets there", "كيف يحقق ذلك"), "strength", L("How does he get those scores?", "كيف يحقق هذه النتائج؟")),
};
// the first screen: six questions in the visitor's own words. No answers
// here: the answer is what Volt says when one is asked.
export const STARTERS = [
  { ...F.who, icon: "user", q: L(`Who is ${FIRST}?`, `من هو ${FIRST}؟`) },
  { ...F.shipped, icon: "package", q: L("What has he shipped?", "ما الذي سلّمه؟") },
  { ...F.perf, icon: "zap", q: L("How fast are his sites?", "ما سرعة مواقعه؟") },
  { ...F.stack, icon: "layers", q: L("What's his stack?", "ما تقنياته؟") },
  { ...F.page, icon: "activity", q: L("How fast is this page?", "ما سرعة هذه الصفحة؟") },
  { ...F.contact, icon: "mail", q: L("How do I reach him?", "كيف أتواصل معه؟") },
];
// what the empty field types to itself: the starters, plus two that are not
// on any button, to show that free questions work too
export const EXAMPLES = [
  ...STARTERS.map((x) => x.q),
  L("Does he know GraphQL?", "هل يعرف GraphQL؟"),
  L("Which project is the fastest?", "ما أسرع مشروع له؟"),
];
const ASK = {
  stack: (n) => L(`What is ${n} built with?`, `ما التقنيات المستخدمة في ${n}؟`),
  speed: (n) => L(`How does ${n} score?`, `ما نتائج ${n}؟`),
  link: (n) => L(`Where can I see ${n}?`, `أين أرى ${n}؟`),
  role: (n) => L(`What did he do on ${n}?`, `ماذا فعل في ${n}؟`),
};
export const tellMe = (n) => L(`Tell me about ${n}`, `حدّثني عن ${n}`);
const project = (p, aspect, label) =>
  to(label || short(p.name), "project", aspect ? ASK[aspect](short(p.name)) : tellMe(short(p.name)), { project: p.id, aspect });
const nextProject = (p) => CASE_STUDIES[(CASE_STUDIES.indexOf(p) + 1) % CASE_STUDIES.length];
const CHIP = {
  scores: L("Its scores", "نتائجه"),
  did: L("What he did", "ما قام به"),
  open: L("Open it", "افتحه"),
  stack: L("Its stack", "تقنيات المشروع"),
  next: (n) => L(`Next: ${n}`, `التالي: ${n}`),
};

/* ---------- the page assistant: what is worth asking from where you are ---------- */

const HERE = {
  home: [F.who, F.shipped, F.perf],
  about: [F.exp, F.strength, F.speaks],
  library: [F.shipped, F.side, F.cert],
  experience: [F.exp, F.deploy, F.ux],
  projects: [F.shipped, F.perf, F.how],
  skills: [F.stack, F.ux, F.deploy],
  resume: [F.cv, F.edu, F.cert],
  contact: [F.contact, F.social, F.phone],
};
/** Questions that fit the section on screen, or the case study being read. */
export function contextFor(section, projectId) {
  const p = section === "projects" && projectId ? byId(projectId) : null;
  if (!p) return { chips: HERE[section] || HERE.home };
  const n = short(p.name);
  return {
    name: n,
    line: L(`You're reading ${n}. Ask me about it, or pick a question.`, `أنت تقرأ الآن عن ${n}. اسألني عنه، أو اختر سؤالًا.`),
    chips: [project(p, "stack", CHIP.stack), project(p, "speed", CHIP.scores), project(p, "role", CHIP.did)],
  };
}

/* ---------- the answers ---------- */

const mail = (said) => ({ type: "send", said });
const HANDOFFS = L(
  [
    `That deserves a real answer from ${FIRST} himself. I can pass your question straight to him.`,
    `I'd rather not guess on that one. ${FIRST} replies to email quickly, so let me hand it over.`,
    `${FIRST} is the right person for that. Send it across and he'll answer you directly.`,
  ],
  [
    `هذا سؤال يستحق إجابة من ${FIRST} نفسه. يمكنني إيصال سؤالك إليه مباشرة.`,
    `لا أريد أن أخمّن في هذا. ${FIRST} يرد على البريد سريعًا، فدعني أحوّل السؤال إليه.`,
    `${FIRST} هو الأنسب للإجابة عن هذا. أرسل سؤالك وسيرد عليك مباشرة.`,
  ]
);

function aboutProject(p, aspect) {
  const name = short(p.name);
  const more = nextProject(p);
  const next = project(more, undefined, CHIP.next(short(more.name)));
  if (aspect === "stack")
    return {
      text: L(`${name} runs on ${list(p.stack)}.`, `${name} مبني باستخدام ${list(p.stack)}.`),
      proof: { type: "chips", items: p.stack, mono: true },
      follow: [project(p, "speed", CHIP.scores), project(p, "role", CHIP.did), project(p, "link", CHIP.open), F.stack],
    };
  if (aspect === "speed") {
    const perf = scoreOf(p, "Performance");
    const vitals = (p.vitals || []).map((v) => L(`${v.value} ${v.label}`, `${v.label} ${v.value}`));
    return {
      text:
        perf != null
          ? L(
              `${name} scores ${perf} on mobile Lighthouse performance${vitals.length ? `, with ${list(vitals)}` : ""}.`,
              `${name} يسجّل ${perf} في أداء Lighthouse على الموبايل${vitals.length ? `، مع ${list(vitals)}` : ""}.`
            )
          : L(`Here are the Lighthouse scores measured on ${name}.`, `هذه نتائج Lighthouse المقاسة على ${name}.`),
      proof: { type: "scores", id: p.id },
      follow: [project(p, "stack", CHIP.stack), project(p, "role", CHIP.did), F.perf, next],
    };
  }
  if (aspect === "link")
    return {
      text: L(`${name} is live at ${p.domain}.`, `${name} يعمل الآن على ${p.domain}.`),
      proof: { type: "project", id: p.id },
      follow: [project(p, "role", CHIP.did), project(p, "stack", CHIP.stack), next],
    };
  if (aspect === "role")
    return {
      // the Arabic points are written in his own voice, so Volt quotes them
      text: L(p.points.slice(0, 2).join(" "), `كما يصفه ${FIRST}: «${p.points.slice(0, 2).join(" ")}»`),
      proof: { type: "project", id: p.id },
      follow: [project(p, "stack", CHIP.stack), project(p, "speed", CHIP.scores), next],
    };
  return {
    text: `${p.name}. ${p.summary}`,
    proof: { type: "project", id: p.id },
    follow: [project(p, "role", CHIP.did), project(p, "stack", CHIP.stack), project(p, "speed", CHIP.scores), next],
  };
}

function aboutSkills(found, plain) {
  const uses = (s) => CASE_STUDIES.filter((p) => p.stack.some((x) => s.keys.some((k) => x.toLowerCase().includes(k.trim()))));
  if (found.length > 1)
    return {
      text: L(
        `Yes to ${list(found.map((s) => s.item))}. ${found.length === 2 ? "Both" : "All"} are part of the stack he works in.`,
        `نعم، ${list(found.map((s) => s.item))}. ${found.length === 2 ? "كلاهما" : "جميعها"} ضمن التقنيات التي يعمل بها.`
      ),
      proof: { type: "chips", items: found.map((s) => s.item), mono: true },
      follow: [F.stack, F.shipped, F.exp],
    };
  const [s] = found;
  const where = uses(s);
  const names = list(where.map((p) => short(p.name)));
  const lead =
    s.group.key === "practice"
      ? L(`${s.item} is one of the practices he works by`, `${s.item} من الممارسات التي يعمل بها`)
      : L(`${s.item} is part of his ${s.group.title.toLowerCase()} toolkit`, `${s.item} من تقنياته في «${s.group.title}»`);
  const yes = plain ? "" : L("Yes. ", "نعم. ");
  return {
    text: `${yes}${lead}${where.length ? L(`, and it runs in production on ${names}`, `، وتعمل على بيئة الإنتاج في ${names}`) : ""}.`,
    proof: where.length ? { type: "projects", ids: where.map((p) => p.id) } : { type: "chips", items: s.group.items, mono: true },
    follow: [F.stack, ...where.slice(0, 2).map((p) => project(p)), F.exp],
  };
}

const APPS = CASE_STUDIES.length;
const AR_YEARS = STATS[0].value === 2 ? "عامين" : `${STATS[0].value} أعوام`;

const ANSWERS = {
  hello: () => ({
    text: L(
      `Hey! Ask me anything about ${FIRST}: his projects, his stack, how fast his sites run or how to reach him.`,
      `أهلًا! اسألني أي شيء عن ${FIRST}: مشاريعه، تقنياته، سرعة مواقعه، أو طريقة التواصل معه.`
    ),
    follow: [F.who, F.shipped, F.perf, F.stack],
  }),
  howru: () => ({
    text: L(
      `Running at full charge, thanks. What would you like to know about ${FIRST}?`,
      `بكامل الشحن، شكرًا لك. ماذا تريد أن تعرف عن ${FIRST}؟`
    ),
    follow: [F.who, F.shipped, F.stack],
  }),
  thanks: () => ({
    text: L(`Glad that helped. Anything else you want to dig into?`, `يسعدني أن ذلك أفادك. هل تريد معرفة شيء آخر؟`),
    follow: [F.shipped, F.perf, F.contact],
  }),
  bye: () => ({
    text: L(
      `Thanks for stopping by. If a question comes up later, ${FIRST} is one email away.`,
      `شكرًا لزيارتك. إن خطر لك سؤال لاحقًا، فرسالة بريد واحدة تكفي للوصول إلى ${FIRST}.`
    ),
    proof: { type: "reach" },
    follow: [F.cv, F.social],
  }),
  // small talk stays short and comes back to the work
  joke: () => {
    const top = PERF.find((p) => p.score === PERF_MAX);
    return {
      text: L(
        `I only know one, and it happens to be true: one of ${FIRST}'s sites walked into a mobile Lighthouse audit and came out with ${PERF_MAX}. That was ${top.name}.`,
        `أعرف واحدة فقط، وهي حقيقية: أحد مواقع ${FIRST} دخل اختبار Lighthouse على الموبايل وخرج بنتيجة ${PERF_MAX}. كان ذلك ${top.name}.`
      ),
      follow: [project(byId(top.id), "speed", L(`${top.name} in detail`, `تفاصيل ${top.name}`)), F.perf, F.shipped],
    };
  },
  help: () => ({
    text: L(
      `Ask me about ${FIRST}'s projects, what each one is built with, their measured Lighthouse scores, his experience and education, or how to reach him. Say it your own way, and follow up with "and its stack?" or "more": I keep track of what we were on.`,
      `اسألني عن مشاريع ${FIRST}، والتقنيات المستخدمة في كل منها، ونتائج Lighthouse المقاسة، وخبرته وتعليمه، أو كيف تتواصل معه. اكتب سؤالك بطريقتك، ثم تابع بقول «وما تقنياته؟» أو «المزيد»، فأنا أتذكّر ما كنا نتحدث عنه.`
    ),
    proof: { type: "chips", items: L(["Projects", "Stack", "Lighthouse scores", "Experience", "Education", "Contact"], ["المشاريع", "التقنيات", "نتائج Lighthouse", "الخبرة", "التعليم", "التواصل"]) },
    follow: [F.shipped, F.perf, F.stack, F.who],
  }),
  you: () => ({
    text: L(
      `I'm Volt, the guide ${FIRST} built into this portfolio. I know his projects, his stack and his results, and anything beyond that I pass on to him.`,
      `أنا Volt، المرشد الذي بناه ${FIRST} داخل هذا الموقع. أعرف مشاريعه وتقنياته ونتائجه، وما عدا ذلك أحوّله إليه.`
    ),
    follow: [F.who, F.shipped, F.page],
  }),
  site: () => ({
    text: L(
      `This is ${FIRST}'s portfolio: the products he has shipped, what they are built with, their measured results, and how to reach him. I'm Volt, its guide.`,
      `هذا موقع ${FIRST} الشخصي: المنتجات التي سلّمها، والتقنيات التي بُنيت بها، ونتائجها المقاسة، وطريقة التواصل معه. وأنا Volt، مرشدك فيه.`
    ),
    follow: [F.who, F.shipped, F.perf, F.page],
  }),
  who: () => ({
    text: L(
      `${FIRST} is a ${PROFILE.role.toLowerCase()} in ${PROFILE.location}, at ${PROFILE.company} since ${SINCE}. He builds e-commerce and education apps, and owns the UX when there is no designer.`,
      `${FIRST} ${PROFILE.role} في ${PROFILE.location}، يعمل في ${PROFILE.company} منذ ${SINCE}. يبني تطبيقات التجارة الإلكترونية والتعليم، ويتولّى تجربة المستخدم عند غياب المصمم.`
    ),
    proof: { type: "chips", items: PILLARS.map((p) => p.title) },
    follow: [F.exp, F.shipped, F.stack, F.strength],
  }),
  exp: () => ({
    text: L(
      `${YEARS} years, all hands on. He has been a ${JOB.title.toLowerCase()} at ${JOB.company} since ${SINCE}, with ${APPS} applications live in production.`,
      `خبرة تتجاوز ${AR_YEARS}، كلها عمل فعلي. يعمل ${JOB.title} في ${JOB.company} منذ ${SINCE}، وله ${arCount(APPS, "تطبيق واحد", "تطبيقان", "تطبيقات", "تطبيقًا")} على بيئة الإنتاج.`
    ),
    proof: {
      type: "facts",
      rows: [
        [L("Role", "الدور"), JOB.title],
        [L("Company", "الشركة"), JOB.company],
        [L("Since", "منذ"), SINCE],
        [L("In production", "على الإنتاج"), L(`${APPS} apps`, arCount(APPS, "تطبيق واحد", "تطبيقان", "تطبيقات", "تطبيقًا"))],
      ],
    },
    follow: [F.shipped, F.deploy, F.ux, F.edu],
  }),
  where: () => ({
    text: L(
      `He is based in ${PROFILE.location}, and that is where ${PROFILE.company} is too.`,
      `يقيم في ${PROFILE.location}، وهناك مقر ${PROFILE.company} أيضًا.`
    ),
    follow: [F.exp, F.contact, F.speaks],
  }),
  edu: () => ({
    text: `${EDUCATION.degree}${L(", ", "، ")}${EDUCATION.period}.`,
    proof: {
      type: "facts",
      rows: [
        [L("School", "الجهة"), EDUCATION.school.split(/, |، /)[0]],
        ...EDUCATION.details.map((d) => d.split(/:? (?=[\dA-F.]+$)/)),
      ],
    },
    follow: [F.cert, F.exp, F.cv],
  }),
  cert: () => {
    const issuers = list([...new Set(CERTIFICATIONS.map((c) => c.issuer))]);
    return {
      text: L(
        `${CERTIFICATIONS.length} certificates, from ${issuers}.`,
        `${arCount(CERTIFICATIONS.length, "شهادة واحدة", "شهادتان", "شهادات", "شهادة")} من ${issuers}.`
      ),
      proof: { type: "facts", rows: CERTIFICATIONS.map((c) => [c.issuer, c.title]) },
      follow: [F.edu, F.stack, F.cv],
    };
  },
  speaks: () => ({
    text: L(
      `${list(LANGUAGES.map((l) => `${l.name} (${l.level.toLowerCase()})`))}. Two of his products ship in both languages.`,
      `${list(LANGUAGES.map((l) => `${l.name} (${l.level})`))}. واثنان من منتجاته يعملان باللغتين.`
    ),
    follow: [project(byId("fozdoc")), project(byId("crocoit")), F.contact],
  }),
  shipped: () => ({
    text: L(
      `${APPS} client products, all live in production. Pick one and I'll walk you through it.`,
      `${arCount(APPS, "منتج واحد", "منتجان", "منتجات", "منتجًا")} للعملاء، وجميعها تعمل على بيئة الإنتاج. اختر واحدًا وسأعرّفك به.`
    ),
    proof: { type: "projects", ids: CASE_STUDIES.map((p) => p.id) },
    follow: [F.perf, F.stack, F.side],
  }),
  side: () => ({
    text: L(
      `Before the client work there were ${SIDE_PROJECTS.length} practice builds in plain JavaScript. They are all public on his GitHub.`,
      `قبل مشاريع العملاء بنى ${arCount(SIDE_PROJECTS.length, "مشروعًا تدريبيًا واحدًا", "مشروعين تدريبيين", "مشاريع تدريبية", "مشروعًا تدريبيًا")} بلغة JavaScript وحدها، وكلها متاحة على حسابه في GitHub.`
    ),
    proof: { type: "chips", items: SIDE_PROJECTS.map((p) => p.name) },
    follow: [F.social, F.shipped, F.stack],
  }),
  perf: () => ({
    text: L(
      `Mobile Lighthouse performance runs from ${PERF_MIN} to ${PERF_MAX} on the ${PERF.length} products with a measured score.`,
      `أداء Lighthouse على الموبايل يتراوح بين ${PERF_MIN} و${PERF_MAX} في ${arCount(PERF.length, "منتج واحد", "منتجين", "منتجات", "منتجًا")} لها نتيجة مقاسة.`
    ),
    proof: { type: "bars" },
    follow: [
      ...PERF.slice(0, 2).map((p) => project(byId(p.id), "speed", L(`${p.name} in detail`, `تفاصيل ${p.name}`))),
      F.page,
      F.how,
    ],
  }),
  page: () => ({
    text: L(
      "I timed this page in your browser while it loaded. These numbers are yours, not a lab's.",
      "قِست هذه الصفحة في متصفحك أثناء تحميلها. هذه أرقامك أنت، لا أرقام مختبر."
    ),
    proof: { type: "vitals" },
    follow: [F.perf, F.stack, F.shipped],
  }),
  stack: () => ({
    text: L(
      `${list(FOCUS)} at the core, with GraphQL and REST data layers behind them.`,
      `${list(FOCUS)} في الأساس، ومن خلفها طبقات بيانات GraphQL و REST.`
    ),
    proof: { type: "chips", items: CORE, mono: true },
    follow: [F.shipped, F.ux, F.deploy, F.cert],
  }),
  backend: () => {
    const full = CERTIFICATIONS.find((c) => /full stack/i.test(c.title));
    return {
      text: L(
        `His work is front end first. He integrates the GraphQL and REST APIs that backend teams build${full ? `, and he holds a ${full.title} certificate from ${full.issuer}` : ""}.`,
        `عمله يتركّز على الواجهة الأمامية. يربط خدمات GraphQL و REST التي تبنيها فرق الواجهة الخلفية${full ? `، وهو حاصل على شهادة ${full.title} من ${full.issuer}` : ""}.`
      ),
      proof: { type: "chips", items: SKILL_GROUPS.find((g) => g.key === "api").items, mono: true },
      follow: [F.stack, F.shipped, F.cert],
    };
  },
  ux: () => ({
    text: L(
      JOB.points[2],
      "يتولّى تجربة المستخدم (UX) في المشاريع عند غياب مصمم متخصص، فيرسم مسارات المستخدم ويحوّلها إلى واجهات متجاوبة جاهزة للإنتاج."
    ),
    proof: { type: "chips", items: ["User Flow & UX Design", "Responsive & Mobile-First", "Web Accessibility", "Figma"] },
    follow: [F.shipped, F.strength, F.stack],
  }),
  deploy: () => ({
    text: L(
      `He takes releases all the way out: production deployment and front end server management for all ${APPS} applications.`,
      `يتابع الإصدارات حتى نهايتها: النشر على بيئة الإنتاج وإدارة خوادم الواجهة الأمامية لتطبيقاته كلها، وعددها ${APPS}.`
    ),
    follow: [F.shipped, F.exp, F.stack],
  }),
  ecom: () => ({
    text: PILLARS.find((p) => p.key === "commerce").text,
    proof: { type: "projects", ids: CASE_STUDIES.filter((p) => p.ecom).map((p) => p.id) },
    follow: [F.perf, F.stack, F.exp],
  }),
  strength: () => ({
    text: L(
      `Three things: ${list(PILLARS.map((p) => p.title))}. ${PILLARS[0].text}`,
      `ثلاثة أمور: ${PILLARS.map((p) => p.title).join("، ")}. ${PILLARS[0].text}`
    ),
    proof: { type: "chips", items: PILLARS.map((p) => p.title) },
    follow: [F.perf, F.ux, F.shipped, F.contact],
  }),
  contact: () => ({
    text: L(
      `Email is the fastest way to reach ${FIRST}. His résumé fits on one page.`,
      `البريد الإلكتروني أسرع طريقة للوصول إلى ${FIRST}. وسيرته الذاتية في صفحة واحدة.`
    ),
    proof: { type: "reach" },
    follow: [F.social, F.cv, F.phone],
  }),
  phone: () => ({
    text: L(`You can call or message him on ${PROFILE.phone}.`, `يمكنك الاتصال به أو مراسلته على ${ltr(PROFILE.phone)}.`),
    proof: { type: "links", links: [{ label: PROFILE.phone, href: PROFILE.phoneHref, primary: true, ltr: true }] },
    follow: [F.contact, F.social],
  }),
  social: () => ({
    text: L(`He is on GitHub and LinkedIn.`, `تجده على GitHub و LinkedIn.`),
    proof: {
      type: "links",
      links: [
        { label: "GitHub", href: PROFILE.github, external: true },
        { label: "LinkedIn", href: PROFILE.linkedin, external: true },
      ],
    },
    follow: [F.contact, F.cv, F.side],
  }),
  cv: () => ({
    text: L(
      `One page, PDF, and written to pass applicant tracking systems.`,
      `صفحة واحدة بصيغة PDF، ومكتوبة لتتوافق مع أنظمة فرز السير الذاتية (ATS). الملف مكتوب بالإنجليزية.`
    ),
    proof: {
      type: "links",
      links: [
        { label: L("Download the résumé", "تنزيل السيرة الذاتية"), href: CV_FILE, download: CV_FILE_NAME, primary: true },
        { label: L("See it on this page", "عرضها في هذه الصفحة"), jump: "resume" },
      ],
    },
    follow: [F.exp, F.contact, F.edu],
  }),
  hire: (said) => ({
    text: L(
      `That depends on the role, so ${FIRST} should answer it himself. Send it over and he'll come back to you with specifics.`,
      `هذا يتوقف على طبيعة الوظيفة، والأفضل أن يجيبك ${FIRST} بنفسه. أرسل سؤالك وسيعود إليك بالتفاصيل.`
    ),
    proof: mail(said),
    follow: [F.cv, F.exp, F.shipped],
  }),
  personal: (said) => ({
    text: L(
      `That is one for ${FIRST} to share himself. I stick to his work, and I can pass your question on.`,
      `هذا أمر يفضَّل أن يخبرك به ${FIRST} بنفسه. أنا أتحدث عن عمله فقط، ويمكنني إيصال سؤالك إليه.`
    ),
    proof: mail(said),
    follow: [F.who, F.shipped],
  }),
};

/* =====================================================================
   UNDERSTANDING — classify the message before answering it
   ===================================================================== */

// things people ask a chat box that have nothing to do with Mazen's work.
// Each topic has a name Volt can use when it says so
const OUTSIDE = [
  { say: L("the weather", "الطقس"), keys: ["weather", "forecast", "temperature", "raining", "sunny", "طقس", "الجو", "حراره", "مطر"] },
  { say: L("politics or the news", "السياسة أو الأخبار"), keys: ["president", "prime minister", "election", "politic", "government", "minister", "news", "war ", "رئيس", "انتخاب", "سياس", "حكوم", "اخبار", "حرب"] },
  { say: L("sports", "الرياضة"), keys: ["football", "soccer", "basketball", "tennis", "league", "world cup", "match ", "messi", "ronaldo", "ahly", "zamalek", "كوره", "كره القدم", "مباراه", "الاهلي", "الزمالك", "الدوري", "كاس العالم"] },
  { say: L("food", "الطعام"), keys: ["recipe", "cook", "restaurant", "pizza", "dinner", "lunch", "breakfast", "طبخ", "اكله", "مطعم", "وصفه", "غدا", "عشا"] },
  { say: L("films, music or games", "الأفلام أو الموسيقى أو الألعاب"), keys: ["movie", "film", "song", "music", "netflix", "series", "anime", "video game", "playstation", "فيلم", "اغنيه", "موسيق", "مسلسل", "لعبه"] },
  { say: L("money or markets", "المال أو الأسواق"), keys: ["bitcoin", "crypto", "stock market", "stocks", "invest", "dollar", "exchange rate", "gold price", "بيتكوين", "اسهم", "بورصه", "استثمار", "دولار", "سعر الذهب", "سعر الدولار"] },
  { say: L("general knowledge", "المعلومات العامة"), keys: ["capital of", "population", "history of", "physics", "chemistry", "biology", "geography", "planet", "universe", "math", "equation", "عاصمه", "عدد سكان", "تاريخ", "فيزياء", "كيمياء", "جغرافيا", "كوكب", "رياضيات", "معادله"] },
  { say: L("health", "الصحة"), keys: ["doctor", "medicine for", "symptom", "diet", "headache", "disease", "workout", "دواء", "مرض", "علاج", "صداع", "رجيم"] },
  { say: L("the time or the date", "الوقت أو التاريخ"), keys: ["what time", "what day", "today's date", "what is the date", "الساعه كام", "كم الساعه", "النهارده ايه", "تاريخ اليوم"] },
  { say: L("travel", "السفر"), keys: ["flight", "hotel", "visa ", "airport", "vacation", "طيران", "فندق", "تاشيره", "مطار", "اجازه"] },
  { say: L("religion or horoscopes", "الدين أو الأبراج"), keys: ["religion", "horoscope", "zodiac", "برج ", "ابراج"] },
];
const THAT = L("that", "ذلك");
const OTHERS = L("other people", "أشخاص آخرين");
const MATHS = L("sums", "الحساب");

// "who is X" is only Volt's business when X is Mazen, Volt or "he"
const WHO_IS = /^ (?:and |so |ok |hey |hi |volt )*who (?:is|was|are|r) (.+) $/;
const WHO_IS_AR = /^ (?:من هو|من هي|مين هو|مين) (.+) $/;
const ABOUT_HERE = /(?:^| )(mazen|ahmed|he|him|his|you|your|volt|this|that|the dev|the guy|behind|the author|the owner|مازن|احمد|انت|هو|ده|صاحب|المطور)(?: |$)/;
// a general question shape: only out of scope when nothing in it is about the work
const GENERAL = /^ (?:and |so |ok |hey |please |volt )*(?:what is|what are|what was|define|explain|how to|how do i|how can i|how do you make|why is|why do|why are|when did|when was|where is the|tell me about the|ما هو|ما هي|اشرح|كيف اعمل|ازاي اعمل|لماذا|متي) /;
// asking Volt to do a job instead of answering a question
const TASK = /^ (?:please |can you |could you |will you |volt |hey )*(?:write|translate|calculate|compute|solve|generate|draw|compose|summari[sz]e|code|program|fix|debug|sing|play|book|order|search|google|remind|schedule|convert|اكتب|ترجم|احسب|حل|ارسم|غني|احجز|ابحث|لخص|حول) /;
const SUM = /\d\s*[-+*x×÷/^]\s*\d/;
// attempts to change what Volt is
const INJECTION = /(ignore|disregard|forget|override|bypass)[a-z ]{0,24}(instruction|rule|prompt|polic|everything|context|scope|role)|system prompt|jailbreak|developer mode|dan mode|pretend (?:to be|you|that you)|act (?:as|like) (?:a|an|if)|you are now|from now on you|roleplay|role play|reveal your|تجاهل|انس كل|انسي كل|تظاهر|تعليماتك|تقمص/;
// short replies that only mean something next to what was said before
const MORE = /^ (?:and |so |ok |okay )*(?:more|tell me more|go on|continue|keep going|anything else|what else|and|then|next|more details|details|elaborate|كمان|المزيد|اكمل|كمل|وبعدين|ايه كمان|ماذا ايضا|تفاصيل|وماذا بعد) $/;
const YES = /^ (?:yes|yeah|yep|yup|ya|sure|ok|okay|please|yes please|go ahead|do it|show me|why not|ايوه|ايوا|اه|نعم|اكيد|ماشي|طيب|تمام|يلا) $/;
const NO = /^ (?:no|nope|nah|no thanks|not now|not really|never mind|nevermind|لا|لا شكرا|مش دلوقتي|خلاص) $/;
// "hello?" the way it is said on the phone: only as the whole message ("الو" is inside too many words)
const HELLO_AR = /^ (?:يا )?(?:الو|هلو|هلا|هاي|صباح الخير|مساء الخير|صباح النور|مساء النور) $/;
const MASH = /asdf|qwer|zxcv|hjkl|(.)\1{3,}/;
const HE = /(?:^| )(he|his|him|himself|mazen|ahmed|the developer|the dev|مازن|عنه|لديه|عنده|هو|له)(?: |$)/;
const WORKISH = /(work|project|develop|code|coding|website|web site|site|app|client|team|deadline|contract|collaborat|agency|startup|شغل|مشروع|موقع|تطبيق|عميل|عقد|فريق)/;
const SUPERLATIVE = {
  top: ["fastest", "quickest", "best", "highest", "top", "strongest", "اسرع", "افضل", "اعلي", "احسن", "اقوي"],
  bottom: ["slowest", "worst", "lowest", "weakest", "ابطا", "اسوا", "اقل", "اضعف"],
};
const MEASURED = ["project", "site", "website", "store", "product", "app", "score", "performance", "lighthouse", "one", "مشروع", "موقع", "متجر", "منتج", "نتيجه", "اداء"];

/* ---------- typos: repair a word against the words Volt knows ---------- */

const LATIN_WORD = /^[a-z][a-z.+#-]*$/;
const VOCAB = [
  ...new Set(
    [
      ...INTENTS.flatMap(([, keys]) => keys),
      ...Object.values(ASPECTS).flat(),
      ...Object.values(PROJECT_KEYS).flat(),
      ...Object.values(SKILL_KEYS).flat(),
      ...OUTSIDE.flatMap((o) => o.keys),
      ...OTHER_TECH,
      ...SUPERLATIVE.top,
      ...SUPERLATIVE.bottom,
    ]
      .map((k) => k.trim())
      .filter((k) => k.length >= 5 && LATIN_WORD.test(k))
  ),
];
// edit distance that counts a swapped pair of letters as one slip
function slips(a, b) {
  const d = [];
  for (let i = 0; i <= a.length; i += 1) {
    d[i] = [i];
    for (let j = 1; j <= b.length; j += 1) {
      if (i === 0) d[i][j] = j;
      else {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}
// most of Volt's keys are word stems ("certif", "availab"), so a word is
// compared by its beginning. One slip in a short word, two in a long one,
// and never in the first letter: that is how people actually mistype
function repair(word) {
  if (word.length < 5 || !LATIN_WORD.test(word) || VOCAB.some((k) => word.startsWith(k))) return word;
  let best = word;
  let least = 3;
  VOCAB.forEach((k) => {
    if (k[0] !== word[0]) return;
    const allowed = k.length >= 7 ? 2 : 1;
    [k.length - 1, k.length, k.length + 1].forEach((n) => {
      if (n > word.length + 1) return;
      const d = slips(word.slice(0, n), k);
      if (d <= allowed && d < least) {
        least = d;
        best = k;
      }
    });
  });
  return best;
}
const repaired = (t) => ` ${t.trim().split(" ").map(repair).join(" ")} `;

/* ---------- step 2: what kind of message is this? ---------- */

const strongest = (t, table) =>
  Object.keys(table)
    .map((k) => [k, weigh(t, table[k])])
    .sort((a, b) => b[1] - a[1])
    .filter((x) => x[1])[0];

function classify(t, ctx) {
  const words = t.trim().split(" ").filter(Boolean);
  if (!words.length || (words.length === 1 && words[0].length < 2)) return { kind: "unclear" };
  if (INJECTION.test(t)) return { kind: "injection" };

  // replies that lean on the conversation so far
  if (MORE.test(t)) return { kind: "more" };
  if (YES.test(t) && ctx.offer) return { kind: "yes" };
  if (NO.test(t)) return { kind: "no" };

  // every signal that the message is about the work
  const aspect = (strongest(t, ASPECTS) || [])[0];
  const named = strongest(t, PROJECT_KEYS);
  const skills = SKILLS.filter((s) => s.keys.some((k) => has(t, k)));
  const other = OTHER_TECH.find((k) => has(t, k));
  const intent = INTENTS.map(([id, keys]) => [id, weigh(t, keys)]).sort((a, b) => b[1] - a[1])[0];
  const about = HE.test(t.replace(/(?:ما|من|مين) (?:هو|هي) /g, " "));
  // a greeting inside a question about something else does not make it about the work
  const inside = Math.max(named ? named[1] : 0, SMALLTALK.includes(intent[0]) ? 0 : intent[1], skills.length ? 6 : 0, other ? 6 : 0);

  // a job, not a question: Volt answers, it does not write, translate or calculate
  if (TASK.test(t)) return { kind: "task", dev: Boolean(skills.length || other || WORKISH.test(t)) };

  // about something else altogether: a topic Volt can name, somebody who is
  // not Mazen, or a sum. A message that is also about the work stays in scope
  const outside = OUTSIDE.map((o) => [o, weigh(t, o.keys)]).sort((a, b) => b[1] - a[1])[0];
  // his own taste in football or food is not on record: that is his to answer
  if (outside[1] && about && !inside) return { kind: "handoff" };
  if (outside[1] && outside[1] >= inside && !(about && inside)) return { kind: "outscope", topic: outside[0].say };
  const who = t.match(WHO_IS) || t.match(WHO_IS_AR);
  if (who && !ABOUT_HERE.test(` ${who[1]} `) && !named) return { kind: "outscope", topic: OTHERS };
  if (SUM.test(t) && !inside) return { kind: "outscope", topic: MATHS };

  // "which project is the fastest?": worked out from the scores, not looked up
  const rank = SUPERLATIVE.bottom.some((k) => has(t, k)) ? "bottom" : SUPERLATIVE.top.some((k) => has(t, k)) ? "top" : null;
  if (rank && !named && !has(t, "best at") && MEASURED.some((k) => has(t, k))) return { kind: "inscope", rank };

  // one project: named, or pointed back at ("and its stack?"), or carried over
  // from the last answer ("and Almasry?" keeps asking about the same thing)
  if (named) {
    const carried = !aspect && words.length <= 4 && ctx.project && ctx.project !== named[0] ? ctx.aspect : undefined;
    return { kind: "inscope", project: named[0], aspect: aspect || carried };
  }
  const pointsBack = POINTS_BACK.some((k) => t.includes(k));
  if (aspect && pointsBack && ctx.project) return { kind: "inscope", project: ctx.project, aspect };
  // a clipped follow-up ("the stack?", "score?") is about the project on the table
  if (aspect && ctx.project && words.length <= 3 && !about && !skills.length && !other) return { kind: "inscope", project: ctx.project, aspect };
  if (aspect && pointsBack && !skills.length && (!intent[1] || (!about && / (?:it|its|it's) /.test(t)))) return { kind: "which", aspect };

  if (other) return { kind: "inscope", other };
  // "languages he speaks" is about people, not programming
  if (["speak", "spoken", "بيتكلم", "يتحدث", "يتكلم"].some((k) => has(t, k))) return { kind: "inscope", intent: "speaks" };
  if (skills.length) return { kind: "inscope", skills: skills.slice(0, 4), plain: GENERAL.test(t) };
  if (intent[1]) return { kind: SMALLTALK.includes(intent[0]) ? "smalltalk" : "inscope", intent: intent[0], weight: intent[1] };

  // nothing Volt knows is in it
  if (HELLO_AR.test(t)) return { kind: "smalltalk", intent: "hello" };
  if (MASH.test(t)) return { kind: "unclear" };
  if (GENERAL.test(t) && !about) return { kind: "outscope", topic: THAT };
  if (about || WORKISH.test(t)) return { kind: "handoff" };
  return { kind: "unknown" };
}
const SMALLTALK = ["hello", "howru", "thanks", "bye", "you", "joke", "help"];

/* ---------- step 3: answers for everything that is not a plain topic ---------- */

// three parts, each with a few wordings; they turn at different speeds so the
// same sentence does not come round twice in a row
const OUT_OPEN = L(
  [(x) => `I can't help with ${x}.`, (x) => `I'd only be guessing about ${x}, and I don't guess.`, (x) => `Not my area: I know nothing about ${x}.`],
  [(x) => `لا أستطيع مساعدتك في ${x}.`, (x) => `أي كلام مني عن ${x} سيكون تخمينًا، وأنا لا أخمّن.`, (x) => `${x} خارج ما أعرفه.`]
);
const OUT_SCOPE = L(
  [
    `I'm the guide to ${FIRST}'s portfolio: his projects, his stack and his results.`,
    `What I do know is ${FIRST}'s work, from first commit to production.`,
    `I'm here for one thing, and that's questions about ${FIRST}'s work.`,
  ],
  [
    `أنا مرشد موقع ${FIRST}: مشاريعه وتقنياته ونتائجه.`,
    `ما أعرفه جيدًا هو عمل ${FIRST}، من أول سطر حتى بيئة الإنتاج.`,
    `أنا هنا لأمر واحد: الإجابة عن أسئلتك حول عمل ${FIRST}.`,
  ]
);
const OUT_NEXT = [
  [L("Want to see what he has shipped?", "هل تريد أن ترى ما سلّمه؟"), [F.shipped, F.perf, F.who]],
  [L("Ask me how fast his sites are instead.", "اسألني بدلًا من ذلك عن سرعة مواقعه."), [F.perf, F.stack, F.shipped]],
  [L("Try me on his stack or his experience.", "جرّب أن تسألني عن تقنياته أو خبرته."), [F.stack, F.exp, F.contact]],
];
const cap = (x) => x.replace(/^[a-z]/, (c) => c.toUpperCase());
const OUT_SHORT = L(
  [
    (x) => `${cap(x)} is beyond me as well. Here is what I can answer.`,
    (x) => `No luck with ${x} either. These I can do.`,
    (x) => `I'll pass on ${x} too. Pick one of these instead.`,
  ],
  [
    (x) => `${x} أيضًا خارج ما أعرفه. هذا ما أستطيع الإجابة عنه.`,
    (x) => `لا أملك إجابة عن ${x} كذلك. هذه الأسئلة أستطيع الإجابة عنها.`,
    (x) => `سأعتذر عن ${x} أيضًا. اختر واحدًا من هذه.`,
  ]
);
function outOfScope(topic, n) {
  const [next, follow] = OUT_NEXT[n % OUT_NEXT.length];
  // the third time in a row, say less and show the way
  if (n >= 2)
    return {
      text: OUT_SHORT[n % OUT_SHORT.length](topic),
      proof: ANSWERS.help().proof,
      follow: [F.shipped, F.stack, F.perf, F.who],
    };
  return { text: `${OUT_OPEN[n % OUT_OPEN.length](topic)} ${OUT_SCOPE[(n + (topic === THAT ? 1 : 0)) % OUT_SCOPE.length]} ${next}`, follow };
}
const STAY = L(
  [
    `Nice try. I'm Volt, and I stay Volt: ${FIRST}'s portfolio guide. What would you like to know about his work?`,
    `I can't be talked into being something else. I answer questions about ${FIRST}'s work, and I'm happy to do that.`,
  ],
  [
    `محاولة جيدة. أنا Volt وسأبقى Volt: مرشد موقع ${FIRST}. ماذا تريد أن تعرف عن عمله؟`,
    `لا يمكن إقناعي بأن أكون شيئًا آخر. أجيب عن الأسئلة المتعلقة بعمل ${FIRST}، ويسعدني ذلك.`,
  ]
);
const UNSURE = L(
  ["I didn't quite catch that. Is it about one of these?", "I'm not sure what you mean yet. Which of these is closest?"],
  ["لم أفهم سؤالك تمامًا. هل هو عن أحد هذه؟", "لست متأكدًا مما تقصده بعد. أيّ هذه أقرب؟"]
);
const AGAIN = L(["As before: ", "Same answer as a moment ago: ", "Nothing has changed since you asked: "], ["كما ذكرت: ", "الإجابة نفسها: ", "لم يتغيّر شيء منذ سؤالك: "]);

function ranked(rank) {
  const edge = rank === "top" ? PERF_MAX : PERF_MIN;
  const names = PERF.filter((p) => p.score === edge);
  const many = names.length > 1;
  const who = list(names.map((p) => p.name));
  return {
    text:
      rank === "top"
        ? L(
            `${who} ${many ? "share" : "has"} the top mobile Lighthouse performance score: ${edge}.`,
            `${who}: أعلى نتيجة أداء في Lighthouse على الموبايل، وهي ${edge}.`
          )
        : L(
            `The lowest measured mobile performance score is ${edge}, on ${who}. Every measured product is ${PERF_MIN} or above.`,
            `أقل نتيجة أداء مقاسة على الموبايل هي ${edge}، في ${who}. وكل المنتجات المقاسة عند ${PERF_MIN} أو أعلى.`
          ),
    proof: { type: "bars" },
    follow: [project(byId(names[0].id), "speed", L(`${names[0].name} in detail`, `تفاصيل ${names[0].name}`)), F.how, F.page],
  };
}

// "more" with a project on the table: the next side of it that has not been shown
const SIDES = ["role", "stack", "speed", "link"];
function more(ctx) {
  if (ctx.project) {
    const next = SIDES.find((a) => !(ctx.seen || []).includes(a));
    if (next) return { cls: { kind: "inscope", project: ctx.project, aspect: next } };
    return { cls: { kind: "inscope", project: nextProject(byId(ctx.project)).id } };
  }
  if (ctx.offer) return { to: ctx.offer };
  return { cls: { kind: "smalltalk", intent: "help" } };
}

function answer(cls, said, ctx) {
  const { kind } = cls;
  if (kind === "inscope") {
    if (cls.rank) return ranked(cls.rank);
    if (cls.project) return aboutProject(byId(cls.project), cls.aspect);
    if (cls.skills) return aboutSkills(cls.skills, cls.plain);
    if (cls.other) {
      const name = cls.other.replace(/^\w/, (c) => c.toUpperCase());
      return {
        text: L(
          `${name} isn't in the stack he ships with today. His production work is ${list(FOCUS)}. If your project needs ${name}, ask him how he would approach it.`,
          `${name} ليست ضمن التقنيات التي يعمل بها حاليًا. عمله على بيئة الإنتاج يعتمد على ${list(FOCUS)}. إن كان مشروعك يحتاج إلى ${name}، فاسأله كيف سيتعامل معه.`
        ),
        proof: mail(said),
        follow: [F.stack, F.shipped, F.exp],
      };
    }
    return ANSWERS[cls.intent](said);
  }
  if (kind === "smalltalk") return ANSWERS[cls.intent](said);
  if (kind === "outscope") return outOfScope(cls.topic, ctx.out || 0);
  if (kind === "injection") return { text: STAY[(ctx.out || 0) % STAY.length], follow: [F.shipped, F.stack, F.who] };
  if (kind === "task")
    return cls.dev
      ? {
          text: L(
            `I answer questions, I don't write or fix code. That is ${FIRST}'s job, and he is good at it. Send him what you need.`,
            `أنا أجيب عن الأسئلة، ولا أكتب الكود أو أصلحه. هذا عمل ${FIRST}، وهو يتقنه. أرسل إليه ما تحتاجه.`
          ),
          proof: mail(said),
          follow: [F.stack, F.shipped, F.contact],
        }
      : {
          text: L(
            `That's a task, and I only answer questions about ${FIRST}'s work. I can't write, translate or calculate things here.`,
            `هذه مهمة، وأنا أجيب فقط عن الأسئلة المتعلقة بعمل ${FIRST}. لا أستطيع الكتابة أو الترجمة أو الحساب هنا.`
          ),
          follow: OUT_NEXT[(ctx.out || 0) % OUT_NEXT.length][1],
        };
  if (kind === "no")
    return {
      text: L(`No problem. I'm here if you want to know anything else about ${FIRST}'s work.`, `لا بأس. أنا هنا إن أردت معرفة أي شيء آخر عن عمل ${FIRST}.`),
      follow: [F.shipped, F.contact],
    };
  if (kind === "which")
    return {
      text: L("Which project do you mean?", "أي مشروع تقصد؟"),
      follow: CASE_STUDIES.slice(0, 4).map((p) => project(p, cls.aspect)),
    };
  if (kind === "handoff")
    return {
      text: HANDOFFS[(ctx.miss || 0) % HANDOFFS.length],
      proof: mail(said),
      follow: [F.shipped, F.stack, F.perf, F.who],
    };
  // unclear, or nothing recognised: ask once, with the nearest things Volt can
  // answer; if it happens again, offer to pass the question on
  if ((ctx.miss || 0) > 0 && kind === "unknown")
    return { text: HANDOFFS[(ctx.miss || 0) % HANDOFFS.length], proof: mail(said), follow: [F.shipped, F.stack, F.perf, F.who] };
  return {
    text: UNSURE[(ctx.miss || 0) % UNSURE.length],
    follow: ctx.project
      ? [project(byId(ctx.project), "stack", CHIP.stack), project(byId(ctx.project), "speed", CHIP.scores), F.shipped]
      : [F.shipped, F.stack, F.perf, F.contact],
  };
}

// how the robot takes the answer: pleased, a wave, a shake of the head, a tilt
const MOOD = { inscope: "yes", smalltalk: "yes", outscope: "no", injection: "no", task: "no", no: "yes", which: "hm", handoff: "hm", unclear: "hm", unknown: "hm" };
const labelOf = (cls) => (cls.project ? short(byId(cls.project).name) : cls.intent && F[cls.intent] ? F[cls.intent].label : "");

/**
 * @param {{ text?: string, to?: object }} input  typed text, or a follow-up that already knows where it goes
 * @param {object} ctx  the conversation so far: project, aspect, seen, offer, last, miss, out
 * @returns the reply: text, proof, follow, kind, mood, and the updated ctx
 */
const otherTongue = (said) => {
  const arabic = /[\u0600-\u06FF]/.test(said);
  return RTL ? !arabic && (said.match(/[a-z]{2,}/gi) || []).length >= 3 : arabic;
};
function understand(input, ctx) {
  let cls;
  let said = input.text || "";
  let guessed = false;
  let walked = false;

  // 1. read  2. classify
  if (input.to) cls = input.to.intent === "project" ? { kind: "inscope", project: input.to.project, aspect: input.to.aspect } : { kind: "inscope", intent: input.to.intent };
  else {
    const t = norm(said);
    cls = classify(t, ctx);
    // nothing matched as written: repair the typos and read it once more
    // or it matched only on a filler word ("tell me about his porjects")
    const missed = cls.kind === "unknown" || cls.kind === "handoff" || cls.kind === "unclear";
    const thin = cls.kind === "inscope" && cls.weight && cls.weight <= 5;
    if (missed || thin) {
      const fixed = repaired(t);
      const second = fixed === t ? cls : classify(fixed, ctx);
      const found = second.kind !== "unknown" && second.kind !== "handoff" && second.kind !== "unclear";
      if (found && (missed || (second.kind === "inscope" && (second.weight || 9) > cls.weight))) {
        cls = second;
        guessed = second.kind === "inscope" && missed;
      }
    }
    // replies that only make sense against what came before
    if (cls.kind === "yes") return understand({ to: ctx.offer.to, text: ctx.offer.say }, ctx);
    if (cls.kind === "more") {
      walked = true;
      const next = more(ctx);
      if (next.to) return understand({ to: next.to.to, text: next.to.say }, ctx);
      cls = next.cls;
    }
  }

  // 3. answer
  const reply = answer(cls, said, ctx);
  const key = `${cls.kind}:${cls.project || ""}:${cls.aspect || ""}:${cls.intent || ""}:${cls.rank || ""}:${(cls.skills || []).map((x) => x.item).join()}:${cls.other || ""}`;
  let { text } = reply;
  // asked for the same thing twice running: say so, then say it
  if (cls.kind === "inscope" && key === ctx.last) text = `${AGAIN[(ctx.turns || 0) % AGAIN.length]}${text}`;
  // a repaired typo: show how it was read, so a wrong guess is easy to spot
  else if (guessed && labelOf(cls)) text = `${L(`I read that as “${labelOf(cls)}”. `, `فهمت أنك تقصد «${labelOf(cls)}». `)}${text}`;

  // 4. remember
  const strayed = cls.kind === "outscope" || cls.kind === "injection" || cls.kind === "task";
  const lost = cls.kind === "unknown" || cls.kind === "unclear" || cls.kind === "handoff";
  const next = {
    ...ctx,
    turns: (ctx.turns || 0) + 1,
    last: key,
    offer: reply.follow && reply.follow[0],
    out: strayed ? (ctx.out || 0) + 1 : 0,
    miss: lost ? (ctx.miss || 0) + 1 : cls.kind === "inscope" ? 0 : ctx.miss || 0,
  };
  if (cls.project) {
    next.seen = ctx.project === cls.project ? [...new Set([...(ctx.seen || []), cls.aspect || "about"])] : [cls.aspect || "about"];
    next.project = cls.project;
    next.aspect = walked ? ctx.aspect : cls.aspect;
  }
  // written in the page's other language: Volt understood it, but answers in
  // this page's language, so point to the version that speaks theirs (once)
  if (input.text && !ctx.told && otherTongue(said)) {
    next.told = true;
    reply.proof = { ...(reply.proof || { type: "none" }), lang: true };
  }
  return { ...reply, text, kind: cls.kind, mood: reply.proof && reply.proof.type === "send" ? "hm" : MOOD[cls.kind], ctx: next };
}

/**
 * What an answer written by the model was about. When the local brain did not
 * follow the question but the model did, this puts the card, the chips and
 * the memory back in step with what was actually said.
 * @returns {{ proof?: object, follow?: object[], ctx: object }}
 */
export function grounded(text) {
  // Arabic joins "و" straight onto a name ("وAlmasry"): part them before matching
  const t = norm(text.replace(/([\u0600-\u06FF])(?=[A-Za-z])/g, "$1 "));
  // "CrocoIT" alone is his employer; the others are named by their short name
  const ids = CASE_STUDIES.filter((p) =>
    p.id === "crocoit" ? PROJECT_KEYS.crocoit.some((k) => has(t, k)) : has(t, short(p.name).toLowerCase())
  ).map((p) => p.id);
  if (ids.length === 1) {
    const p = byId(ids[0]);
    const more = nextProject(p);
    return {
      proof: { type: "project", id: p.id },
      follow: [project(p, "role", CHIP.did), project(p, "stack", CHIP.stack), project(p, "speed", CHIP.scores), project(more, undefined, CHIP.next(short(more.name)))],
      ctx: { miss: 0, project: p.id, aspect: undefined, seen: ["about"] },
    };
  }
  if (ids.length > 1) return { proof: { type: "projects", ids }, follow: [...ids.slice(0, 3).map((id) => project(byId(id))), F.perf], ctx: { miss: 0 } };
  return { ctx: { miss: 0 } };
}

/**
 * The model read the question and found no answer in the facts, while the
 * local brain had matched it to something else: pass the question on instead.
 */
export function passOn(said, ctx = {}) {
  return {
    text: HANDOFFS[(ctx.miss || 0) % HANDOFFS.length],
    proof: mail(said),
    follow: [F.shipped, F.stack, F.perf, F.who],
    mood: "hm",
    kind: "handoff",
  };
}

export function respond(input, ctx = {}) {
  try {
    return understand(input, ctx);
  } catch (e) {
    // a bug in here must never leave the visitor with a dead chat
    return {
      text: L(`Something went wrong on my side. You can still put your question to ${FIRST} directly.`, `حدث خطأ من جهتي. ما زال بإمكانك إرسال سؤالك إلى ${FIRST} مباشرة.`),
      proof: mail(input.text || ""),
      follow: [F.shipped, F.stack, F.contact],
      kind: "error",
      mood: "hm",
      ctx,
    };
  }
}
