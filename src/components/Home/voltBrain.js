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
import { L, arCount, list, ltr } from "../../i18n";

/**
 * Volt's head: turns whatever the visitor types into an answer.
 * It understands topics, single projects, single skills and follow-ups
 * ("and its stack?"), and every fact it states is read from profile.js.
 * What it cannot answer it hands to Mazen instead of guessing.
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

// Arabic is typed with or without marks and hamzas: read both the same way
const fold = (s) => s.replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[أإآ]/g, "ا");
const norm = (s) =>
  ` ${fold(s)
    .toLowerCase()
    .replace(/[?؟!.,،;:()"“”]/g, " ")
    .replace(/\s+/g, " ")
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
  speed: ["fast", "speed", "lighthouse", "performance", "score", "perf", "lcp", "cls", "سرع", "اداء", "أداء"],
  link: ["link", "url", "visit", "open", "live", "website", "see it", "رابط", "لينك", "افتح"],
  role: ["what did he do", "his role", "role", "did he", "contribut", "responsib", "عمل ايه", "عمل إيه", "دوره", "ماذا فعل", "ماذا عمل", "قام به"],
};
const POINTS_BACK = [" it ", " its ", " it's ", " that ", " this one ", " there ", " this project ", " same ", "ده", "دي", "فيه", "بتاعه", "هذا المشروع", "نفس المشروع"];

// order matters on a tie: the earlier, more specific intent wins
const INTENTS = [
  ["you", ["who are you", "what are you", "are you ai", "are you an ai", "are you a bot", "are you real", "are you human", "chatgpt", "your name", "robot", "انت مين", "إنت مين", "انت ايه", "من أنت", "من انت", "ما أنت", "بوت", "روبوت"]],
  ["howru", ["how are you", "how r u", "how's it going", "عامل ايه", "عامل إيه", "اخبارك", "أخبارك", "كيف حالك"]],
  ["thanks", ["thank", "thx", "great", "awesome", "nice", "cool", "شكرا", "تسلم", "تمام"]],
  ["bye", ["bye", "goodbye", "see you", "مع السلامة", "باي"]],
  ["hire", ["hire", "availab", "freelanc", "salary", "rate ", "rates", "cost", "price", "budget", "remote", "relocat", "open to", "job offer", "notice period", "interview", "opportunit", "توظيف", "متاح", "مرتب", "راتب", "سعر", "فريلانس"]],
  ["personal", ["age ", "old is", "married", "religion", "weakness", "hobb", "family", "عمره", "سنه كام", "متجوز"]],
  ["phone", ["phone", "call ", "whatsapp", "number", "رقم", "تليفون", "موبايله", "واتس", "هاتف", "اتصال", "اتصل"]],
  ["social", ["linkedin", "github", "social", "لينكد", "جيت هاب", "الانترنت", "حساباته"]],
  ["cv", ["resume", "résumé", "cv ", "download", "pdf", "سي في", "السيرة", "السيره", "سيرته", "سيرة ذاتية"]],
  ["contact", ["reach", "contact", "email", "mail", "talk to", "get in touch", "message him", "تواصل", "ايميل", "إيميل", "بريد", "اكلم", "أكلم"]],
  ["edu", ["education", "degree", "university", "college", "study", "studied", "graduat", "gpa", "تعليم", "جامع", "كلي", "خريج", "تخرج", "دراس", "درس", "مؤهل"]],
  ["cert", ["certif", "course", "training", "كورس", "دورات", "شهاد"]],
  ["speaks", ["speak", "english", "arabic", "spoken", "بيتكلم", "انجليزي", "إنجليزي", "عربي"]],
  ["where", ["where", "location", "based", "city", "country", "cairo", "egypt", "timezone", "time zone", "فين", "أين", "اين", "ساكن", "يقيم", "مكان", "القاهر", "مصر"]],
  ["exp", ["experience", "years", "how long", "senior", "junior", "level", "career", "work at", "job", "company", "employer", "crocoit", "current", "خبر", "سنين", "سنة", "شغال", "شركة", "وظيف"]],
  ["side", ["side project", "personal project", "hobby project", "practice project", "older", "open source", "repo", "شخصي", "جانبي", "مشاريع شخصية", "مشروع شخصي", "مشاريع جانبية", "تدريبي"]],
  ["page", ["this page", "this site", "this website", "this portfolio", "vitals", "الصفح", "الموقع"]],
  ["perf", ["fast", "speed", "lighthouse", "performance", "score", "slow", "optimi", "سرع", "سريع", "اداء", "أداء", "لايت", "نتائج"]],
  ["backend", ["backend", "back-end", "back end", "full stack", "fullstack", "full-stack", "api ", "apis", "باك"]],
  ["ux", ["ux", "ui ", "design", "user flow", "تصميم", "ديزاين", "تجربة المستخدم", "تجربة الاستخدام"]],
  ["deploy", ["deploy", "server", "devops", "hosting", "production", "نشر", "سيرفر"]],
  ["ecom", ["e-commerce", "ecommerce", "commerce", "store", "shop", "checkout", "cart", "متجر", "متاجر", "تجار"]],
  ["strength", ["strength", "best at", "good at", "why ", "special", "different", "stand out", "should i", "مميز", "يميّز", "يميز", "ليه", "لماذا", "قوته", "كيف يحقق"]],
  ["stack", ["stack", "tech", "skill", "tool", "framework", "language", "programming", "frontend", "front-end", "what does he use", "تقني", "لغات", "ستخدم", "ادوات", "أدوات", "مهارات", "ستاك"]],
  ["shipped", ["ship", "project", "built", "build", "product", "portfolio", "client", "case stud", "apps", "his work", "show me", "مشاريع", "مشروع", "اعمال", "أعمال", "منتج", "تطبيق", "شغله"]],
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

function aboutSkills(found) {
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
      ? L(`Yes. ${s.item} is one of the practices he works by`, `نعم. ${s.item} من الممارسات التي يعمل بها`)
      : L(`Yes. ${s.item} is part of his ${s.group.title.toLowerCase()} toolkit`, `نعم. ${s.item} من تقنياته في «${s.group.title}»`);
  return {
    text: `${lead}${where.length ? L(`, and it runs in production on ${names}`, `، وتعمل على بيئة الإنتاج في ${names}`) : ""}.`,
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
  you: () => ({
    text: L(
      `I'm Volt, the guide ${FIRST} built into this portfolio. I know his projects, his stack and his results, and anything beyond that I pass on to him.`,
      `أنا Volt، المرشد الذي بناه ${FIRST} داخل هذا الموقع. أعرف مشاريعه وتقنياته ونتائجه، وما عدا ذلك أحوّله إليه.`
    ),
    follow: [F.who, F.shipped, F.page],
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

/**
 * @param {{ text?: string, to?: object }} input  typed text, or a follow-up that already knows where it goes
 * @param {{ project?: string, miss?: number }} ctx  what the conversation was last about
 */
export function respond(input, ctx = {}) {
  const done = (answer, patch) => ({ ...answer, ctx: { ...ctx, ...patch } });

  if (input.to) {
    const { intent, project: id, aspect } = input.to;
    if (intent === "project") return done(aboutProject(byId(id), aspect), { project: id });
    return done(ANSWERS[intent](input.text || ""));
  }

  const said = input.text;
  const t = norm(said);
  const aspect = Object.keys(ASPECTS)
    .map((a) => [a, weigh(t, ASPECTS[a])])
    .sort((a, b) => b[1] - a[1])
    .filter((a) => a[1])
    .map((a) => a[0])[0];

  // a project named outright, or pointed back at ("and its stack?")
  const named = Object.keys(PROJECT_KEYS)
    .map((id) => [id, weigh(t, PROJECT_KEYS[id])])
    .sort((a, b) => b[1] - a[1])
    .filter((p) => p[1])
    .map((p) => p[0])[0];
  if (named) return done(aboutProject(byId(named), aspect), { project: named });
  if (ctx.project && aspect && POINTS_BACK.some((k) => t.includes(k))) return done(aboutProject(byId(ctx.project), aspect));

  const other = OTHER_TECH.find((k) => has(t, k));
  if (other) {
    const name = other.replace(/^\w/, (c) => c.toUpperCase());
    return done({
      text: L(
        `${name} isn't in the stack he ships with today. His production work is ${list(FOCUS)}. If your project needs ${name}, ask him how he would approach it.`,
        `${name} ليست ضمن التقنيات التي يعمل بها حاليًا. عمله على بيئة الإنتاج يعتمد على ${list(FOCUS)}. إن كان مشروعك يحتاج إلى ${name}، فاسأله كيف سيتعامل معه.`
      ),
      proof: mail(said),
      follow: [F.stack, F.shipped, F.exp],
    });
  }

  // "languages he speaks" is about people, not programming
  if (["speak", "spoken", "بيتكلم", "يتحدث", "يتكلم"].some((k) => has(t, k))) return done(ANSWERS.speaks());

  const skills = SKILLS.filter((s) => s.keys.some((k) => has(t, k)));
  if (skills.length) return done(aboutSkills(skills.slice(0, 4)));

  const best = INTENTS.map(([id, keys]) => [id, weigh(t, keys)]).sort((a, b) => b[1] - a[1])[0];
  if (best[1]) return done(ANSWERS[best[0]](said));

  // nothing recognised: hand it to Mazen, with ways to keep going
  const miss = ctx.miss || 0;
  return done(
    {
      text: HANDOFFS[miss % HANDOFFS.length],
      proof: mail(said),
      follow: [F.shipped, F.stack, F.perf, F.who],
    },
    { miss: miss + 1 }
  );
}
