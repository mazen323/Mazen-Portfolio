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
const SINCE = JOB.period.split(" — ")[0];
const YEARS = `${STATS[0].value}${STATS[0].suffix}`;
const FOCUS = PROFILE.focus.split(" · ");
const list = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);
const pick = (key, n) => SKILL_GROUPS.find((g) => g.key === key).items.slice(0, n);
const CORE = [...pick("fw", 4), ...pick("ecom", 2), ...pick("api", 2), ...pick("lang", 2)];
const byId = (id) => CASE_STUDIES.find((p) => p.id === id);

/* ---------- reading the question ---------- */

const norm = (s) =>
  ` ${s
    .toLowerCase()
    .replace(/[?؟!.,،;:()"“”]/g, " ")
    .replace(/\s+/g, " ")
    .trim()} `;
// latin keys match at the start of a word ("ship" finds "shipped"); arabic keys match anywhere
const has = (t, k) => (/[a-z0-9]/.test(k[0]) ? t.includes(` ${k}`) : t.includes(k));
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
  role: ["what did he do", "his role", "role", "did he", "contribut", "responsib", "عمل ايه", "عمل إيه", "دوره"],
};
const POINTS_BACK = [" it ", " its ", " it's ", " that ", " this one ", " there ", " this project ", " same ", "ده", "دي", "فيه", "بتاعه"];

// order matters on a tie: the earlier, more specific intent wins
const INTENTS = [
  ["you", ["who are you", "what are you", "are you ai", "are you an ai", "are you a bot", "are you real", "are you human", "chatgpt", "your name", "robot", "انت مين", "إنت مين", "انت ايه", "بوت"]],
  ["howru", ["how are you", "how r u", "how's it going", "عامل ايه", "عامل إيه", "اخبارك", "أخبارك"]],
  ["thanks", ["thank", "thx", "great", "awesome", "nice", "cool", "شكرا", "تسلم", "تمام"]],
  ["bye", ["bye", "goodbye", "see you", "مع السلامة", "باي"]],
  ["hire", ["hire", "availab", "freelanc", "salary", "rate ", "rates", "cost", "price", "budget", "remote", "relocat", "open to", "job offer", "notice period", "interview", "opportunit", "توظيف", "متاح", "مرتب", "راتب", "سعر", "فريلانس"]],
  ["personal", ["age ", "old is", "married", "religion", "weakness", "hobb", "family", "عمره", "سنه كام", "متجوز"]],
  ["phone", ["phone", "call ", "whatsapp", "number", "رقم", "تليفون", "موبايله", "واتس"]],
  ["social", ["linkedin", "github", "social", "لينكد", "جيت هاب"]],
  ["cv", ["resume", "résumé", "cv ", "download", "pdf", "سي في", "السيرة", "السيره"]],
  ["contact", ["reach", "contact", "email", "mail", "talk to", "get in touch", "message him", "تواصل", "ايميل", "إيميل", "بريد", "اكلم", "أكلم"]],
  ["edu", ["education", "degree", "university", "college", "study", "studied", "graduat", "gpa", "تعليم", "جامع", "كلي", "خريج", "دراس"]],
  ["cert", ["certif", "course", "training", "كورس", "دورات", "شهاد"]],
  ["speaks", ["speak", "english", "arabic", "spoken", "بيتكلم", "انجليزي", "إنجليزي", "عربي"]],
  ["where", ["where", "location", "based", "city", "country", "cairo", "egypt", "timezone", "time zone", "فين", "ساكن", "مكان", "القاهر", "مصر"]],
  ["exp", ["experience", "years", "how long", "senior", "junior", "level", "career", "work at", "job", "company", "employer", "crocoit", "current", "خبر", "سنين", "سنة", "شغال", "شركة", "وظيف"]],
  ["side", ["side project", "personal project", "hobby project", "practice project", "older", "open source", "repo", "شخصي", "جانبي"]],
  ["page", ["this page", "this site", "this website", "this portfolio", "vitals", "الصفح", "الموقع"]],
  ["perf", ["fast", "speed", "lighthouse", "performance", "score", "slow", "optimi", "سرع", "سريع", "اداء", "أداء", "لايت"]],
  ["backend", ["backend", "back-end", "back end", "full stack", "fullstack", "full-stack", "api ", "apis", "باك"]],
  ["ux", ["ux", "ui ", "design", "user flow", "تصميم", "ديزاين"]],
  ["deploy", ["deploy", "server", "devops", "hosting", "production", "نشر", "سيرفر"]],
  ["ecom", ["e-commerce", "ecommerce", "commerce", "store", "shop", "checkout", "cart", "متجر", "تجار"]],
  ["strength", ["strength", "best at", "good at", "why ", "special", "different", "stand out", "should i", "مميز", "ليه", "قوته"]],
  ["stack", ["stack", "tech", "skill", "tool", "framework", "language", "programming", "frontend", "front-end", "what does he use", "تقني", "لغات", "ستخدم", "ادوات", "أدوات", "مهارات", "ستاك"]],
  ["shipped", ["ship", "project", "built", "build", "product", "portfolio", "client", "case stud", "apps", "his work", "show me", "مشاريع", "مشروع", "اعمال", "أعمال", "منتج", "تطبيق", "شغله"]],
  ["who", ["who is", "who's", "about", "mazen", "himself", "bio", "background", "introduce", "summary", "مين", "من هو", "عنه", "نبذ", "عرفني"]],
  ["hello", ["hi ", "hello", "hey", "salam", "good morning", "good evening", "مرحبا", "اهلا", "أهلا", "ازيك", "إزيك", "السلام", "هاي"]],
];

/* ---------- follow-ups: where the conversation can go next ---------- */

// label: what the chip shows. say: the question it asks in the visitor's voice
const to = (label, intent, say, extra) => ({ label, say, to: { intent, ...extra } });
const F = {
  who: to(`About ${FIRST}`, "who", `Who is ${FIRST}?`),
  exp: to("His experience", "exp", "What's his experience?"),
  shipped: to("What he shipped", "shipped", "What has he shipped?"),
  stack: to("His stack", "stack", "What's his stack?"),
  perf: to("Site speed", "perf", "How fast are his sites?"),
  page: to("This page", "page", "How fast is this page?"),
  contact: to("Contact him", "contact", "How do I reach him?"),
  cv: to("His résumé", "cv", "Can I see his résumé?"),
  edu: to("Education", "edu", "What did he study?"),
  cert: to("Certificates", "cert", "Which certificates does he have?"),
  strength: to("What sets him apart", "strength", "What sets him apart?"),
  ux: to("UX work", "ux", "Does he do UX too?"),
  deploy: to("Deployment", "deploy", "Does he handle deployment?"),
  side: to("Side projects", "side", "Any side projects?"),
  social: to("GitHub and LinkedIn", "social", "Where is he online?"),
  speaks: to("Languages he speaks", "speaks", "Which languages does he speak?"),
  phone: to("Call him", "phone", "Can I call him?"),
  how: to("How he gets there", "strength", "How does he get those scores?"),
};
// the first screen: each starter carries one real number or fact as its scent
export const STARTERS = [
  { ...F.who, icon: "user", sub: `Since ${SINCE}` },
  { ...F.shipped, label: "His work", icon: "package", sub: `${CASE_STUDIES.length} live products` },
  { ...F.perf, icon: "zap", sub: `${PERF_MIN} to ${PERF_MAX} perf` },
  { ...F.stack, label: "Tech stack", icon: "layers", sub: `${FOCUS[0]}, ${FOCUS[1]}`.replace(/\.js/g, "") },
  { ...F.page, icon: "activity", sub: "Your real vitals" },
  { ...F.contact, label: "Contact", icon: "mail", sub: "Email, résumé" },
];
const ASK = {
  stack: (n) => `What is ${n} built with?`,
  speed: (n) => `How does ${n} score?`,
  link: (n) => `Where can I see ${n}?`,
  role: (n) => `What did he do on ${n}?`,
};
const project = (p, aspect, label) =>
  to(label || short(p.name), "project", aspect ? ASK[aspect](short(p.name)) : `Tell me about ${short(p.name)}`, { project: p.id, aspect });
const nextProject = (p) => CASE_STUDIES[(CASE_STUDIES.indexOf(p) + 1) % CASE_STUDIES.length];

/* ---------- the answers ---------- */

const mail = (said) => ({ type: "send", said });
const HANDOFFS = [
  `That deserves a real answer from ${FIRST} himself. I can pass your question straight to him.`,
  `I'd rather not guess on that one. ${FIRST} replies to email quickly, so let me hand it over.`,
  `${FIRST} is the right person for that. Send it across and he'll answer you directly.`,
];

function aboutProject(p, aspect) {
  const name = short(p.name);
  const more = nextProject(p);
  if (aspect === "stack")
    return {
      text: `${name} runs on ${list(p.stack)}.`,
      proof: { type: "chips", items: p.stack, mono: true },
      follow: [project(p, "speed", "Its scores"), project(p, "role", "What he did"), project(p, "link", "Open it"), F.stack],
    };
  if (aspect === "speed") {
    const perf = scoreOf(p, "Performance");
    const vitals = (p.vitals || []).map((v) => `${v.value} ${v.label}`);
    return {
      text:
        perf != null
          ? `${name} scores ${perf} on mobile Lighthouse performance${vitals.length ? `, with ${list(vitals)}` : ""}.`
          : `Here are the Lighthouse scores measured on ${name}.`,
      proof: { type: "scores", id: p.id },
      follow: [project(p, "stack", "Its stack"), project(p, "role", "What he did"), F.perf, project(more, undefined, `Next: ${short(more.name)}`)],
    };
  }
  if (aspect === "link")
    return {
      text: `${name} is live at ${p.domain}.`,
      proof: { type: "project", id: p.id },
      follow: [project(p, "role", "What he did"), project(p, "stack", "Its stack"), project(more, undefined, `Next: ${short(more.name)}`)],
    };
  if (aspect === "role")
    return {
      text: p.points.slice(0, 2).join(" "),
      proof: { type: "project", id: p.id },
      follow: [project(p, "stack", "Its stack"), project(p, "speed", "Its scores"), project(more, undefined, `Next: ${short(more.name)}`)],
    };
  return {
    text: `${p.name}. ${p.summary}`,
    proof: { type: "project", id: p.id },
    follow: [project(p, "role", "What he did"), project(p, "stack", "Its stack"), project(p, "speed", "Its scores"), project(more, undefined, `Next: ${short(more.name)}`)],
  };
}

function aboutSkills(found) {
  const uses = (s) => CASE_STUDIES.filter((p) => p.stack.some((x) => s.keys.some((k) => x.toLowerCase().includes(k.trim()))));
  if (found.length > 1)
    return {
      text: `Yes to ${list(found.map((s) => s.item))}. ${found.length === 2 ? "Both" : "All"} are part of the stack he works in.`,
      proof: { type: "chips", items: found.map((s) => s.item), mono: true },
      follow: [F.stack, F.shipped, F.exp],
    };
  const [s] = found;
  const where = uses(s);
  const lead =
    s.group.key === "practice"
      ? `Yes. ${s.item} is one of the practices he works by`
      : `Yes. ${s.item} is part of his ${s.group.title.toLowerCase()} toolkit`;
  return {
    text: `${lead}${where.length ? `, and it runs in production on ${list(where.map((p) => short(p.name)))}` : ""}.`,
    proof: where.length ? { type: "projects", ids: where.map((p) => p.id) } : { type: "chips", items: s.group.items, mono: true },
    follow: [F.stack, ...where.slice(0, 2).map((p) => project(p)), F.exp],
  };
}

const ANSWERS = {
  hello: () => ({
    text: `Hey! Ask me anything about ${FIRST}: his projects, his stack, how fast his sites run or how to reach him.`,
    follow: [F.who, F.shipped, F.perf, F.stack],
  }),
  howru: () => ({
    text: `Running at full charge, thanks. What would you like to know about ${FIRST}?`,
    follow: [F.who, F.shipped, F.stack],
  }),
  thanks: () => ({
    text: `Glad that helped. Anything else you want to dig into?`,
    follow: [F.shipped, F.perf, F.contact],
  }),
  bye: () => ({
    text: `Thanks for stopping by. If a question comes up later, ${FIRST} is one email away.`,
    proof: { type: "reach" },
    follow: [F.cv, F.social],
  }),
  you: () => ({
    text: `I'm Volt, the guide ${FIRST} built into this portfolio. I know his projects, his stack and his results, and anything beyond that I pass on to him.`,
    follow: [F.who, F.shipped, F.page],
  }),
  who: () => ({
    text: `${FIRST} is a ${PROFILE.role.toLowerCase()} in ${PROFILE.location}, at ${PROFILE.company} since ${SINCE}. He builds e-commerce and education apps, and owns the UX when there is no designer.`,
    proof: { type: "chips", items: PILLARS.map((p) => p.title) },
    follow: [F.exp, F.shipped, F.stack, F.strength],
  }),
  exp: () => ({
    text: `${YEARS} years, all hands on. He has been a ${JOB.title.toLowerCase()} at ${JOB.company} since ${SINCE}, with ${CASE_STUDIES.length} applications live in production.`,
    proof: {
      type: "facts",
      rows: [
        ["Role", JOB.title],
        ["Company", JOB.company],
        ["Since", SINCE],
        ["In production", `${CASE_STUDIES.length} apps`],
      ],
    },
    follow: [F.shipped, F.deploy, F.ux, F.edu],
  }),
  where: () => ({
    text: `He is based in ${PROFILE.location}, and that is where ${PROFILE.company} is too.`,
    follow: [F.exp, F.contact, F.speaks],
  }),
  edu: () => ({
    text: `${EDUCATION.degree}, ${EDUCATION.period.replace(" — ", " to ")}.`,
    proof: { type: "facts", rows: [["School", EDUCATION.school.split(" — ")[0]], ...EDUCATION.details.map((d) => d.split(/:? (?=[\dA-F.]+$)/))] },
    follow: [F.cert, F.exp, F.cv],
  }),
  cert: () => ({
    text: `${CERTIFICATIONS.length} certificates, from ${list([...new Set(CERTIFICATIONS.map((c) => c.issuer))])}.`,
    proof: { type: "facts", rows: CERTIFICATIONS.map((c) => [c.issuer, c.title]) },
    follow: [F.edu, F.stack, F.cv],
  }),
  speaks: () => ({
    text: `${list(LANGUAGES.map((l) => `${l.name} (${l.level.toLowerCase()})`))}. Two of his products ship in both languages.`,
    follow: [project(byId("fozdoc")), project(byId("crocoit")), F.contact],
  }),
  shipped: () => ({
    text: `${CASE_STUDIES.length} client products, all live in production. Pick one and I'll walk you through it.`,
    proof: { type: "projects", ids: CASE_STUDIES.map((p) => p.id) },
    follow: [F.perf, F.stack, F.side],
  }),
  side: () => ({
    text: `Before the client work there were ${SIDE_PROJECTS.length} practice builds in plain JavaScript. They are all public on his GitHub.`,
    proof: { type: "chips", items: SIDE_PROJECTS.map((p) => p.name) },
    follow: [F.social, F.shipped, F.stack],
  }),
  perf: () => ({
    text: `Mobile Lighthouse performance runs from ${PERF_MIN} to ${PERF_MAX} on the ${PERF.length} products with a measured score.`,
    proof: { type: "bars" },
    follow: [...PERF.slice(0, 2).map((p) => project(byId(p.id), "speed", `${p.name} in detail`)), F.page, F.how],
  }),
  page: () => ({
    text: "I timed this page in your browser while it loaded. These numbers are yours, not a lab's.",
    proof: { type: "vitals" },
    follow: [F.perf, F.stack, F.shipped],
  }),
  stack: () => ({
    text: `${list(FOCUS)} at the core, with GraphQL and REST data layers behind them.`,
    proof: { type: "chips", items: CORE, mono: true },
    follow: [F.shipped, F.ux, F.deploy, F.cert],
  }),
  backend: () => {
    const full = CERTIFICATIONS.find((c) => /full stack/i.test(c.title));
    return {
      text: `His work is front end first. He integrates the GraphQL and REST APIs that backend teams build${full ? `, and he holds a ${full.title} certificate from ${full.issuer}` : ""}.`,
      proof: { type: "chips", items: SKILL_GROUPS.find((g) => g.key === "api").items, mono: true },
      follow: [F.stack, F.shipped, F.cert],
    };
  },
  ux: () => ({
    text: JOB.points[2],
    proof: { type: "chips", items: ["User Flow & UX Design", "Responsive & Mobile-First", "Web Accessibility", "Figma"] },
    follow: [F.shipped, F.strength, F.stack],
  }),
  deploy: () => ({
    text: `He takes releases all the way out: production deployment and front end server management for all ${CASE_STUDIES.length} applications.`,
    follow: [F.shipped, F.exp, F.stack],
  }),
  ecom: () => ({
    text: PILLARS.find((p) => p.key === "commerce").text,
    proof: { type: "projects", ids: CASE_STUDIES.filter((p) => /commerce/i.test(p.category)).map((p) => p.id) },
    follow: [F.perf, F.stack, F.exp],
  }),
  strength: () => ({
    text: `Three things: ${list(PILLARS.map((p) => p.title))}. ${PILLARS[0].text}`,
    proof: { type: "chips", items: PILLARS.map((p) => p.title) },
    follow: [F.perf, F.ux, F.shipped, F.contact],
  }),
  contact: () => ({
    text: `Email is the fastest way to reach ${FIRST}. His résumé fits on one page.`,
    proof: { type: "reach" },
    follow: [F.social, F.cv, F.phone],
  }),
  phone: () => ({
    text: `You can call or message him on ${PROFILE.phone}.`,
    proof: { type: "links", links: [{ label: PROFILE.phone, href: PROFILE.phoneHref, primary: true }] },
    follow: [F.contact, F.social],
  }),
  social: () => ({
    text: `He is on GitHub and LinkedIn.`,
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
    text: `One page, PDF, and written to pass applicant tracking systems.`,
    proof: {
      type: "links",
      links: [
        { label: "Download the résumé", href: CV_FILE, download: CV_FILE_NAME, primary: true },
        { label: "See it on this page", jump: "resume" },
      ],
    },
    follow: [F.exp, F.contact, F.edu],
  }),
  hire: (said) => ({
    text: `That depends on the role, so ${FIRST} should answer it himself. Send it over and he'll come back to you with specifics.`,
    proof: mail(said),
    follow: [F.cv, F.exp, F.shipped],
  }),
  personal: (said) => ({
    text: `That is one for ${FIRST} to share himself. I stick to his work, and I can pass your question on.`,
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
      text: `${name} isn't in the stack he ships with today. His production work is ${list(FOCUS)}. If your project needs ${name}, ask him how he would approach it.`,
      proof: mail(said),
      follow: [F.stack, F.shipped, F.exp],
    });
  }

  // "languages he speaks" is about people, not programming
  if (["speak", "spoken", "بيتكلم"].some((k) => has(t, k))) return done(ANSWERS.speaks());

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
