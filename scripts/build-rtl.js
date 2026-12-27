/**
 * Generates style.bidi.css and sections.bidi.css: the two hand-written
 * stylesheets with a right-to-left mirror added after every directional
 * rule, for the Arabic version. The app imports the generated files.
 * `npm start` and `npm run build` run this first.
 */
const fs = require("fs");
const path = require("path");
const postcss = require("postcss");
const rtl = require("postcss-rtlcss");
const postcssRTLCSS = rtl.postcssRTLCSS || rtl.default || rtl;
const { Mode } = require("postcss-rtlcss/options");

const SRC = path.join(__dirname, "..", "src");
const FILES = ["style.css", "sections.css"];

// parts that stay left-to-right in Arabic (code, browser frames, the logo,
// score gauges, JS-positioned pieces): their rules are never mirrored
const KEEP_LTR =
  /\.(browser|terminal|chapter-(cmd|caption|prompt|caret|output|stack|break)|bp\b|bp-|brand-logo|brand-caret|ticker|lh-|nav-pill|peek|skill-trace-cmd|scroll-progress|cv-modal-page|paper\b|paper--|paper-stack|tenure|volt-bar-track|lib-bar-(track|fill)|dock-track|theme-toggle|hero-name|foot-mark|portrait-tick|cursor|tagline-w|lib-spread|lib-leaf|lib-page|lib-shot|lang-(switch|thumb|opt)|bot\b|bot-)/;

// The mirrored rule is written right after the rule it mirrors, with no
// extra specificity (:where), so a later rule in the stylesheet still wins
// exactly as it does in English. This plugin only drops the mirrors of the
// parts that stay left-to-right.
const RTL = ':where([dir="rtl"])';
const dropKeptLtr = () => ({
  postcssPlugin: "drop-kept-ltr",
  OnceExit(root) {
    root.walkRules((rule) => {
      if (!rule.selector.includes(RTL)) return;
      const sels = rule.selectors.filter((sel) => !KEEP_LTR.test(sel));
      if (!sels.length) rule.remove();
      else rule.selectors = sels;
    });
  },
});
dropKeptLtr.postcss = true;

(async () => {
  for (const file of FILES) {
    const css = fs.readFileSync(path.join(SRC, file), "utf8");
    const result = await postcss([
      postcssRTLCSS({ mode: Mode.override, rtlPrefix: RTL, processKeyFrames: true, processUrls: false }),
      dropKeptLtr(),
    ]).process(css, { from: undefined });
    const out = file.replace(/\.css$/, ".bidi.css");
    const head = `/* GENERATED from ${file} by scripts/build-rtl.js: the same stylesheet plus\n   right-to-left mirrors for the Arabic version. Do not edit: change ${file}\n   and run \`npm run rtl\`. Hand-written Arabic rules live in arabic.css. */\n`;
    fs.writeFileSync(path.join(SRC, out), head + result.css);
    console.log(`${out} written`);
  }
})();
