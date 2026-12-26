/**
 * Writes build/ar/index.html: the same app, served at /ar/ with Arabic
 * language, direction, title and link-preview tags, so GitHub Pages serves
 * it as a real page and search engines index it as the Arabic version.
 */
const fs = require("fs");
const path = require("path");

const BUILD = path.join(__dirname, "..", "build");
const SITE = "https://mazen323.github.io/Mazen-Portfolio/";
const FONTS =
  "https://fonts.googleapis.com/css2?family=Alexandria:wght@500;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap";

const TITLE = "مازن أحمد | مطوّر واجهات أمامية (React.js · Next.js · Magento 2)";
const SHORT_TITLE = "مازن أحمد | مطوّر واجهات أمامية";
const DESC =
  "مازن أحمد عوض مطوّر واجهات أمامية في القاهرة، يبني تطبيقات تجارة إلكترونية وتعليم سريعة وسهلة الوصول باستخدام React.js و Next.js و Magento 2. ستة تطبيقات على بيئة الإنتاج، بنتائج تصل إلى 98 في أداء Lighthouse على الموبايل.";
const OG_DESC =
  "React.js · Next.js · Magento 2. ستة تطبيقات تجارة إلكترونية وتعليم على بيئة الإنتاج، بنتائج تصل إلى 98 في أداء Lighthouse على الموبايل.";

let html = fs.readFileSync(path.join(BUILD, "index.html"), "utf8");
let count = 0;
const swap = (re, to) => {
  if (!re.test(html)) throw new Error(`postbuild-ar: nothing matched ${re}`);
  html = html.replace(re, to);
  count += 1;
};
const meta = (attr, key, value) =>
  swap(new RegExp(`(<meta ${attr}="${key}"\\s+content=")[^"]*(")`), `$1${value}$2`);

swap(/<html lang="en"/, '<html lang="ar" dir="rtl"');
swap(/<title>[^<]*<\/title>/, `<title>${TITLE}</title>`);
meta("name", "description", DESC);
meta("name", "keywords", "مازن أحمد, مطوّر واجهات أمامية, مطور React, مطور Next.js, مطور Magento 2, Front-End Developer, القاهرة, مصر");
meta("property", "og:locale", "ar_EG");
meta("property", "og:title", SHORT_TITLE);
meta("property", "og:description", OG_DESC);
meta("property", "og:url", `${SITE}ar/`);
meta("property", "og:image:alt", "مازن أحمد، مطوّر واجهات أمامية. React.js و Next.js و Magento 2.");
meta("name", "twitter:title", SHORT_TITLE);
meta("name", "twitter:description", OG_DESC);
swap(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${SITE}ar/"/>`);
swap(/<\/head>/, `<link id="ar-fonts" rel="stylesheet" href="${FONTS}"/></head>`);
swap(/"inLanguage":\s*"en"/, '"inLanguage":"ar"');
swap(
  /<noscript>[\s\S]*?<\/noscript>/,
  `<noscript><h1>${SHORT_TITLE}</h1><p>مطوّر واجهات أمامية في القاهرة، مصر، يبني تطبيقات التجارة الإلكترونية والتعليم باستخدام React.js و Next.js و Magento 2. ستة تطبيقات على بيئة الإنتاج.</p><p><a href="mailto:mazen.ahmed.dev@gmail.com">mazen.ahmed.dev@gmail.com</a> · <a href="https://github.com/mazen323">GitHub</a> · <a href="https://www.linkedin.com/in/mazen-elbardan-364061250/">LinkedIn</a></p><p>يحتاج هذا الموقع إلى JavaScript لعرض الصفحة كاملة. <a href="${SITE}">English version</a></p></noscript>`
);

fs.mkdirSync(path.join(BUILD, "ar"), { recursive: true });
fs.writeFileSync(path.join(BUILD, "ar", "index.html"), html);
console.log(`build/ar/index.html written (${count} replacements)`);
