/**
 * Single source of truth for portfolio content.
 * Everything here mirrors Mazen_Ahmed_Awad_Frontend_Developer_CV.pdf —
 * update the CV and this file together.
 *
 * Text is written as L(english, arabic). Product names, technology names
 * and certificate titles stay in English in both languages.
 */
import { L } from "../i18n";
import cvPdf from "../Assets/Mazen_Ahmed_Awad_Frontend_Developer_CV.pdf";

import spcImg from "../Assets/Projects/spc.webp";
import crocoitImg from "../Assets/Projects/crocoit.webp";
import almasryImg from "../Assets/Projects/almasry.webp";
import alsannatImg from "../Assets/Projects/alsannat.webp";
import etlalaImg from "../Assets/Projects/etlala.webp";
import fozdocImg from "../Assets/Projects/fozdoc.webp";

import yummyImg from "../Assets/Projects/yummy.webp";
import bookStoreImg from "../Assets/Projects/bookStoreImg.webp";
import gameOverImg from "../Assets/Projects/gameOverImg.webp";
import quizAppImg from "../Assets/Projects/quizAppImg.webp";
import weatherImg from "../Assets/Projects/weatherImg.webp";
import crudsImg from "../Assets/Projects/crudsImg.webp";

export const CV_FILE = cvPdf;
export const CV_FILE_NAME = "Mazen_Ahmed_Awad_Frontend_Developer_CV.pdf";

export const PROFILE = {
  name: L("Mazen Ahmed", "مازن أحمد"),
  fullName: L("Mazen Ahmed Awad", "مازن أحمد عوض"),
  role: L("Front-End Developer", "مطوّر واجهات أمامية"),
  focus: "React.js · Next.js · Magento 2",
  location: L("Cairo, Egypt", "القاهرة، مصر"),
  email: "mazen.ahmed.dev@gmail.com",
  phone: "+20 102 069 3800",
  phoneHref: "tel:+201020693800",
  github: "https://github.com/mazen323",
  linkedin: "https://www.linkedin.com/in/mazen-elbardan-364061250/",
  company: "CrocoIT",
  summary: L(
    "Front-End Developer with 2+ years of experience building e-commerce and education applications with React.js, Next.js and Magento 2. I deliver Progressive Web Apps, server-side rendering and GraphQL/REST integrations with responsive, mobile-first design.",
    "مطوّر واجهات أمامية بخبرة تتجاوز عامين في بناء تطبيقات التجارة الإلكترونية والتعليم باستخدام React.js و Next.js و Magento 2. أبني تطبيقات الويب التقدمية (PWA)، وأطبّق العرض من جهة الخادم (SSR)، وأربط الواجهات بخدمات GraphQL و REST، بتصميم متجاوب يبدأ من شاشة الموبايل."
  ),
  summary2: L(
    "I own user-flow and UX design when there's no dedicated designer, and I take every release through to production deployment.",
    "أتولّى تصميم مسارات المستخدم وتجربة الاستخدام (UX) عند غياب مصمم متخصص، وأتابع كل إصدار حتى نشره على بيئة الإنتاج."
  ),
};

export const STATS = [
  { value: 2, suffix: "+", label: L("Years experience", "سنوات خبرة") },
  { value: 6, suffix: "", label: L("Apps live in production", "تطبيقات على بيئة الإنتاج") },
  { value: 98, suffix: "", label: L("Top Lighthouse score", "أعلى نتيجة Lighthouse") },
];

export const PILLARS = [
  {
    key: "perf",
    title: L("Performance-first", "الأداء أولًا"),
    text: L(
      "Server-side rendering, static generation and lean bundles. Production apps score 95 to 98 on mobile Lighthouse performance.",
      "عرض من جهة الخادم (SSR)، وتوليد صفحات ثابتة، وحزم خفيفة. تطبيقات الإنتاج تسجّل من 95 إلى 98 في أداء Lighthouse على الموبايل."
    ),
  },
  {
    key: "commerce",
    title: L("E-commerce at scale", "تجارة إلكترونية قابلة للتوسّع"),
    text: L(
      "Magento 2 storefronts and Progressive Web Apps with offline support, push notifications and GraphQL data layers.",
      "متاجر Magento 2 وتطبيقات ويب تقدمية (PWA) تعمل دون اتصال، مع إشعارات فورية وطبقات بيانات GraphQL."
    ),
  },
  {
    key: "ux",
    title: L("UX ownership", "مسؤولية تجربة المستخدم"),
    text: L(
      "I map user flows and turn them into responsive, accessible, production-ready interfaces, no designer required.",
      "أرسم مسارات المستخدم وأحوّلها إلى واجهات متجاوبة وسهلة الوصول وجاهزة للإنتاج، دون الحاجة إلى مصمم."
    ),
  },
];

export const JOB = {
  title: L("Front-End Developer", "مطوّر واجهات أمامية"),
  company: "CrocoIT",
  location: L("Cairo, Egypt", "القاهرة، مصر"),
  since: L("May 2024", "مايو 2024"),
  period: L("May 2024 to Present", "مايو 2024 حتى الآن"),
  points: [
    L(
      "Built 6 front-end applications across e-commerce, education and corporate websites with React.js, Next.js and Magento 2, all live in production.",
      "بنيت 6 تطبيقات واجهات أمامية في التجارة الإلكترونية والتعليم ومواقع الشركات باستخدام React.js و Next.js و Magento 2، وجميعها تعمل على بيئة الإنتاج."
    ),
    L(
      "Own production deployment and front-end server management for all of them.",
      "أتولّى النشر على بيئة الإنتاج وإدارة خوادم الواجهة الأمامية لجميع هذه التطبيقات."
    ),
    L(
      "Own UX across projects in the absence of a dedicated UI/UX designer, mapping user flows and turning them into responsive, production-ready interfaces.",
      "أتولّى تجربة المستخدم (UX) في المشاريع عند غياب مصمم UI/UX متخصص، فأرسم مسارات المستخدم وأحوّلها إلى واجهات متجاوبة جاهزة للإنتاج."
    ),
  ],
};

/**
 * Client work — mobile Lighthouse scores.
 * Performance: launch audits as stated in the CV (Etlala has none: theme work only;
 * FozDoc has none yet: no launch audit figure).
 * Accessibility / SEO / Best Practices: measured on the live sites with
 * Lighthouse 12 (mobile, 2 runs each, identical results), Nov 2026 (FozDoc: Dec 2026).
 * CrocoIT's four scores are all from the CV.
 */
export const CASE_STUDIES = [
  {
    id: "spc",
    name: "SPC Online Academy",
    category: L("Education · Medical courses", "تعليم · دورات طبية"),
    url: "https://online.spc-eg.com/en",
    domain: "online.spc-eg.com",
    image: spcImg,
    stack: ["Next.js", "React.js", "REST APIs", "SSR"],
    summary:
      L("A scalable medical-course platform, with its component library and page architecture built from scratch.", "منصة دورات طبية قابلة للتوسّع، بُنيت مكتبة مكوّناتها وهيكل صفحاتها من الصفر."),
    points: [
      L("Launched the platform by building its Next.js component library and page architecture from scratch.", "أطلقت المنصة بعد بناء مكتبة مكوّنات Next.js وهيكل الصفحات من الصفر."),
      L("Hit 95/100 mobile Lighthouse performance (1.1s LCP, 0 CLS) with server-side rendering, strengthening SEO.", "حققت 95/100 في أداء Lighthouse على الموبايل (LCP 1.1 ثانية و CLS 0) بفضل العرض من جهة الخادم، مما عزّز الظهور في محركات البحث."),
      L("Integrated REST APIs with complete loading, empty and error-state handling on every data-driven screen.", "ربطت الواجهة بخدمات REST مع معالجة كاملة لحالات التحميل والفراغ والخطأ في كل شاشة تعتمد على البيانات."),
      L("Shipped production-ready releases alongside backend developers across the full delivery cycle.", "سلّمت إصدارات جاهزة للإنتاج بالتعاون مع مطوّري الواجهة الخلفية طوال دورة التسليم."),
    ],
    lighthouse: [
      { label: "Performance", score: 95 },
      { label: "Accessibility", score: 95 },
      { label: "SEO", score: 92 },
      { label: "Best Practices", score: 100 },
    ],
    vitals: [
      { label: "LCP", value: "1.1s" },
      { label: "CLS", value: "0" },
    ],
  },
  {
    id: "fozdoc",
    name: "FozDoc",
    ecom: true,
    category: L("E-commerce · AI skin analysis", "تجارة إلكترونية · تحليل البشرة بالذكاء الاصطناعي"),
    url: "https://fozdoc.com/en",
    domain: "fozdoc.com",
    image: fozdocImg,
    stack: ["Next.js", "React.js", "Magento 2"],
    summary:
      L("Bilingual (English/Arabic) skincare storefront with an in-browser AI skin scan that turns a selfie into a personalized routine.", "متجر عناية بالبشرة بالعربية والإنجليزية، مع فحص للبشرة بالذكاء الاصطناعي داخل المتصفح يحوّل صورة سيلفي إلى روتين عناية مخصص."),
    points: [
      L("Built the bilingual English/Arabic storefront in Next.js on top of a Magento 2 product catalog.", "بنيت المتجر بالعربية والإنجليزية باستخدام Next.js فوق كتالوج منتجات Magento 2."),
      L("Delivered the skin-scan flow in the browser (selfie, skin report, then a routine with products to order) alongside the shop, cart and blog.", "نفّذت تجربة فحص البشرة داخل المتصفح (صورة سيلفي، ثم تقرير عن البشرة، ثم روتين بمنتجات يمكن طلبها) إلى جانب المتجر والسلة والمدونة."),
    ],
    lighthouse: [
      { label: "Accessibility", score: 97 },
      { label: "SEO", score: 92 },
      { label: "Best Practices", score: 96 },
    ],
  },
  {
    id: "almasry",
    name: "Almasry Pharmacy",
    ecom: true,
    category: L("E-commerce · Pharmacy PWA", "تجارة إلكترونية · صيدلية PWA"),
    url: "https://almasrypharmacy.com",
    domain: "almasrypharmacy.com",
    image: almasryImg,
    stack: ["Magento 2", "React.js", "PWA"],
    summary:
      L("Pharmacy storefront as a Progressive Web App with offline support and push notifications.", "متجر صيدلية في صورة تطبيق ويب تقدمي (PWA) يعمل دون اتصال ويرسل إشعارات فورية."),
    points: [
      L("Developed a PWA with offline support and push notifications to drive repeat customer engagement.", "طوّرت تطبيق PWA يعمل دون اتصال ويرسل إشعارات فورية تشجّع العملاء على العودة."),
      L("Built responsive catalog, cart and checkout flows in React.js with centralized state management.", "بنيت واجهات متجاوبة للكتالوج والسلة وإتمام الشراء باستخدام React.js مع إدارة مركزية للحالة."),
      L("Reached 98/100 mobile Lighthouse performance through page-load optimization and mobile-first design.", "وصلت إلى 98/100 في أداء Lighthouse على الموبايل بتحسين زمن تحميل الصفحات واعتماد تصميم يبدأ من شاشة الموبايل."),
    ],
    lighthouse: [
      { label: "Performance", score: 98 },
      { label: "Accessibility", score: 82 },
      { label: "SEO", score: 92 },
      { label: "Best Practices", score: 75 },
    ],
  },
  {
    id: "alsannat",
    name: "Alsannat for Luggage",
    ecom: true,
    category: L("E-commerce · Magento PWA", "تجارة إلكترونية · Magento PWA"),
    url: "https://alsannat.com",
    domain: "alsannat.com",
    image: alsannatImg,
    stack: ["Magento 2", "React.js", "GraphQL"],
    summary:
      L("Scalable Magento 2 storefront delivered as a Progressive Web App.", "متجر Magento 2 قابل للتوسّع في صورة تطبيق ويب تقدمي (PWA)."),
    points: [
      L("Delivered a scalable Magento 2 storefront as a PWA with a 96/100 mobile Lighthouse performance score.", "سلّمت متجر Magento 2 قابلًا للتوسّع في صورة PWA بنتيجة 96/100 في أداء Lighthouse على الموبايل."),
      L("Reduced redundant network requests by integrating GraphQL APIs and optimizing client-side state.", "قلّلت طلبات الشبكة المكررة بربط خدمات GraphQL وتحسين إدارة الحالة في المتصفح."),
      L("Standardized UI across browsers and breakpoints by fixing cross-browser and cross-device issues.", "وحّدت شكل الواجهة على مختلف المتصفحات ومقاسات الشاشات بمعالجة مشكلات التوافق بين المتصفحات والأجهزة."),
    ],
    lighthouse: [
      { label: "Performance", score: 96 },
      { label: "Accessibility", score: 93 },
      { label: "SEO", score: 100 },
      { label: "Best Practices", score: 57 },
    ],
  },
  {
    id: "crocoit",
    name: "CrocoIT Company Website",
    category: L("Corporate · Bilingual EN/AR", "موقع شركة · بلغتين EN/AR"),
    url: "https://crocoit.com",
    domain: "crocoit.com",
    image: crocoitImg,
    stack: ["Next.js 16", "React", "Tailwind CSS"],
    summary:
      L("Bilingual (English/Arabic) corporate site covering services, case studies, products and blog.", "موقع شركة بالعربية والإنجليزية يعرض الخدمات ودراسات الحالة والمنتجات والمدونة."),
    points: [
      L("Developed a bilingual English/Arabic corporate website with Next.js 16 and Tailwind CSS.", "طوّرت موقع الشركة بالعربية والإنجليزية باستخدام Next.js 16 و Tailwind CSS."),
      L("Scored 98 Performance and 100 in Accessibility, SEO and Best Practices on mobile using static generation, Priority Hints and Open Graph metadata.", "سجّل الموقع 98 في الأداء و100 في إمكانية الوصول و SEO وأفضل الممارسات على الموبايل، بالاعتماد على التوليد الثابت و Priority Hints وبيانات Open Graph."),
    ],
    lighthouse: [
      { label: "Performance", score: 98 },
      { label: "Accessibility", score: 100 },
      { label: "SEO", score: 100 },
      { label: "Best Practices", score: 100 },
    ],
  },
  {
    id: "etlala",
    name: "Etlala",
    ecom: true,
    category: L("E-commerce · Fashion", "تجارة إلكترونية · أزياء"),
    url: "https://etlala.sa",
    domain: "etlala.sa",
    image: etlalaImg,
    stack: ["Magento 2", "GraphQL"],
    summary:
      L("Custom Magento 2 storefront themes tailored to the brand's identity.", "قوالب متجر Magento 2 مخصصة تعكس هوية العلامة التجارية."),
    perfNote: L("My scope here was the storefront theme and the GraphQL integration, so I don't claim the performance score.", "اقتصر دوري هنا على قالب المتجر وربط GraphQL، لذلك لا أنسب نتيجة الأداء إلى نفسي."),
    points: [
      L("Customized Magento 2 storefront themes to match brand identity and UX requirements.", "خصّصت قوالب متجر Magento 2 لتوافق هوية العلامة التجارية ومتطلبات تجربة المستخدم."),
      L("Integrated GraphQL data fetching in close collaboration with backend developers.", "ربطت جلب البيانات عبر GraphQL بتعاون وثيق مع مطوّري الواجهة الخلفية."),
    ],
    lighthouse: [
      { label: "Accessibility", score: 84 },
      { label: "SEO", score: 100 },
      { label: "Best Practices", score: 89 },
    ],
  },
];

export const SIDE_PROJECTS = [
  {
    name: "Yummy",
    text: L("Meal & recipe explorer for global cuisines, powered by a public API.", "مستكشف وجبات ووصفات من مطابخ العالم، يعتمد على API عام."),
    stack: ["JavaScript", "jQuery", "Bootstrap 5"],
    image: yummyImg,
    repo: "https://github.com/mazen323/yummy-project",
    demo: "https://mazen323.github.io/yummy-project/",
  },
  {
    name: "Game Over",
    text: L("Catalogue of the best free-to-play and MMO games in one place.", "دليل لأفضل الألعاب المجانية وألعاب MMO في مكان واحد."),
    stack: ["JavaScript", "jQuery", "Bootstrap 5"],
    image: gameOverImg,
    repo: "https://github.com/mazen323/Game-over",
    demo: "https://mazen323.github.io/Game-over/",
  },
  {
    name: "Book Store",
    text: L("Book shop with login and registration flows.", "متجر كتب مع تسجيل الدخول وإنشاء الحساب."),
    stack: ["JavaScript", "HTML5", "CSS3"],
    image: bookStoreImg,
    repo: "https://github.com/mazen323/Book-store",
    demo: "https://mazen323.github.io/Book-store/",
  },
  {
    name: "Quiz App",
    text: L("Configurable quiz with question types, counts and result summaries.", "اختبار قابل للتخصيص: نوع الأسئلة وعددها وملخص للنتيجة."),
    stack: ["JavaScript", "RegEx", "Bootstrap 5"],
    image: quizAppImg,
    repo: "https://github.com/mazen323/Quiz",
    demo: "https://mazen323.github.io/Quiz/",
  },
  {
    name: "Weather",
    text: L("Live forecast page with geolocation support.", "صفحة لحالة الطقس المباشرة تدعم تحديد الموقع الجغرافي."),
    stack: ["JavaScript", "REST API", "Bootstrap 5"],
    image: weatherImg,
    repo: "https://github.com/mazen323/weather-App",
    demo: "https://mazen323.github.io/weather-App/",
  },
  {
    name: "CRUDS System",
    text: L("Create, read, update, delete and search records in the browser.", "إضافة السجلات وعرضها وتعديلها وحذفها والبحث فيها داخل المتصفح."),
    stack: ["JavaScript", "HTML5", "CSS3"],
    image: crudsImg,
    repo: "https://github.com/mazen323/CRUD-Syestem",
    demo: "https://mazen323.github.io/CRUD-Syestem/",
  },
];

export const SKILL_GROUPS = [
  {
    key: "lang",
    title: L("Languages", "لغات البرمجة"),
    items: ["JavaScript (ES6+)", "TypeScript", "HTML5", "CSS3"],
  },
  {
    key: "fw",
    title: L("Frameworks & Libraries", "إطارات العمل والمكتبات"),
    items: ["React.js", "Next.js", "Redux", "Tailwind CSS", "jQuery", "Bootstrap"],
  },
  {
    key: "ecom",
    title: L("E-Commerce", "التجارة الإلكترونية"),
    items: ["Magento 2", "PWA Studio", "Progressive Web Apps"],
  },
  {
    key: "api",
    title: L("APIs & Data", "الواجهات البرمجية والبيانات"),
    items: ["GraphQL", "RESTful APIs", "MySQL", "SQL Server"],
  },
  {
    key: "tools",
    title: L("Tools & Delivery", "الأدوات والنشر"),
    items: ["Git", "GitHub", "npm", "Figma", "Production Deployment", "Server Management"],
  },
  {
    key: "practice",
    title: L("Practices", "الممارسات"),
    items: [
      "Server-Side Rendering",
      "User Flow & UX Design",
      "Responsive & Mobile-First",
      "Cross-Browser Compatibility",
      "Web Performance",
      "Web Accessibility",
      "SEO",
      "Agile Collaboration",
    ],
  },
];

export const EDUCATION = {
  degree: L("B.Sc. in Computer Science", "بكالوريوس علوم الحاسب"),
  school: L("Future Academy, Higher Future Institute for Specialized Technological Studies", "أكاديمية المستقبل، معهد المستقبل العالي للدراسات التكنولوجية المتخصصة"),
  period: L("2018 to 2022", "2018 إلى 2022"),
  details: [L("GPA 3.22", "المعدل التراكمي 3.22"), L("Graduation Project: A", "مشروع التخرج: A")],
};

export const CERTIFICATIONS = [
  { title: "Full Stack Developer Course", issuer: "Route Academy" },
  { title: "Front-End React.js Course", issuer: "Eraasoft Academy" },
  {
    title: "MTA: Software Development Fundamentals",
    issuer: "Microsoft",
  },
  {
    title: "MTA: Introduction to Programming using Java",
    issuer: "Microsoft",
  },
];

export const LANGUAGES = [
  { name: L("Arabic", "العربية"), level: L("Native", "اللغة الأم") },
  { name: L("English", "الإنجليزية"), level: L("Conversational", "مستوى المحادثة") },
];

export const NAV_LINKS = [
  { id: "about", label: L("About", "نبذة") },
  { id: "experience", label: L("Experience", "الخبرة") },
  { id: "projects", label: L("Work", "الأعمال") },
  { id: "skills", label: L("Skills", "المهارات") },
  { id: "resume", label: L("Resume", "السيرة الذاتية") },
  { id: "contact", label: L("Contact", "تواصل") },
];

/** Lighthouse categories keep their English label as the key; this is what is shown. */
const LH_AR = {
  Performance: "الأداء",
  Accessibility: "إمكانية الوصول",
  SEO: "SEO",
  "Best Practices": "أفضل الممارسات",
};
export const lhLabel = (label) => L(label, LH_AR[label] || label);
