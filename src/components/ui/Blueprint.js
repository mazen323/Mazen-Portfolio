import React from "react";
import { PROFILE, CASE_STUDIES } from "../../data/profile";

/**
 * Technical drawings for the chapter breaks. Every stroke carries `data-s`
 * (when it starts, 0–1 of the scroll through the break) and optionally
 * `data-d` (how long it takes); ChapterBreak scrubs them with the scroll.
 * Canvas: 360 × 220.
 */

const R = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
const L = (x1, y1, x2, y2) => `M${x1} ${y1}L${x2} ${y2}`;
const O = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

const P = ({ d, s = 0, dur = 0.35, k = "thin" }) => (
  <path d={d} pathLength="1" className={`bp-${k}`} data-s={s} data-d={dur} />
);
const T = ({ x, y, s = 0.6, anchor = "middle", children }) => (
  <text x={x} y={y} textAnchor={anchor} className="bp-label" data-s={s} data-d="0.15" data-fade="">
    {children}
  </text>
);
/** a dimension line with end ticks and a label, like on a drawing */
const Dim = ({ x1, x2, y, s = 0.6, children }) => (
  <>
    <P k="dim" s={s} dur={0.2} d={`${L(x1, y, x2, y)}${L(x1, y - 4, x1, y + 4)}${L(x2, y - 4, x2, y + 4)}`} />
    <T x={(x1 + x2) / 2} y={y + 15} s={s + 0.12}>
      {children}
    </T>
  </>
);
const Fill = ({ d, s = 0.7 }) => <path d={d} className="bp-fill" data-s={s} data-d="0.15" data-fade="" />;

const SHIPPED = CASE_STUDIES.length;
const TOP = Math.max(...CASE_STUDIES.flatMap((p) => p.lighthouse.filter((m) => m.label === "Performance").map((m) => m.score)));

function About() {
  return (
    <>
      <P k="main" s={0} dur={0.4} d="M120 62L72 110L120 158" />
      <P k="main" s={0.15} dur={0.4} d="M200 52L160 168" />
      <P k="main" s={0.3} dur={0.4} d="M240 62L288 110L240 158" />
      <P k="dim" s={0.5} dur={0.15} d={L(96, 62, 96, 46)} />
      <T x={96} y={40} s={0.55}>React.js</T>
      <P k="dim" s={0.56} dur={0.15} d={L(180, 52, 180, 34)} />
      <T x={180} y={28} s={0.61}>Next.js</T>
      <P k="dim" s={0.62} dur={0.15} d={L(264, 62, 264, 46)} />
      <T x={264} y={40} s={0.67}>Magento 2</T>
      <Dim x1={72} x2={288} y={184} s={0.7}>{PROFILE.role.toLowerCase()} · cairo</Dim>
    </>
  );
}

function Library() {
  const groups = [
    { w: [20, 16, 22, 14, 20, 18], h: [96, 78, 104, 70, 90, 100], label: `${SHIPPED} products` },
    { w: [18, 20, 16, 18], h: [84, 98, 72, 90], label: "4 about me" },
  ];
  let x = 62;
  let n = 0;
  const out = [<P key="shelf" k="main" s={0} dur={0.3} d={L(40, 170, 320, 170)} />];
  groups.forEach((g, gi) => {
    const start = x;
    g.w.forEach((w, i) => {
      const h = g.h[i];
      const lifted = gi === 0 && i === 0 ? 12 : 0;
      const s = 0.1 + n * 0.045;
      if (lifted) out.push(<Fill key={`f${n}`} s={0.75} d={R(x, 170 - h - lifted, w, h)} />);
      out.push(<P key={`b${n}`} s={s} dur={0.3} d={R(x, 170 - h - lifted, w, h)} />);
      out.push(<P key={`l${n}`} s={s + 0.1} dur={0.15} d={L(x, 158 - lifted, x + w, 158 - lifted)} />);
      x += w + 4;
      n += 1;
    });
    out.push(
      <Dim key={`d${gi}`} x1={start} x2={x - 4} y={186} s={0.66 + gi * 0.08}>
        {g.label}
      </Dim>
    );
    x += 28;
  });
  return <>{out}</>;
}

function Experience() {
  const xs = Array.from({ length: SHIPPED }, (_, i) => 76 + (i * 204) / (SHIPPED - 1));
  return (
    <>
      <P k="main" s={0} dur={0.5} d={`${L(40, 130, 320, 130)}M320 130l-9 -5M320 130l-9 5`} />
      <P s={0.05} dur={0.15} d={L(40, 122, 40, 138)} />
      <P s={0.2} dur={0.4} d="M118 130C136 84 180 84 198 130" />
      {xs.map((x, i) => (
        <React.Fragment key={x}>
          {i === SHIPPED - 1 && <Fill s={0.7} d={O(x, 130, 7)} />}
          <P k="main" s={0.2 + i * 0.07} dur={0.2} d={O(x, 130, 7)} />
        </React.Fragment>
      ))}
      <T x={40} y={158} s={0.3} anchor="start">May 2024</T>
      <T x={320} y={158} s={0.62} anchor="end">now</T>
      <Dim x1={xs[0]} x2={xs[SHIPPED - 1]} y={58} s={0.66}>{SHIPPED} products shipped</Dim>
    </>
  );
}

function Projects() {
  return (
    <>
      <P k="main" s={0} dur={0.4} d={R(46, 40, 196, 132)} />
      <P s={0.15} dur={0.2} d={L(46, 62, 242, 62)} />
      <P s={0.2} dur={0.15} d={`${O(60, 51, 3)}${O(71, 51, 3)}${O(82, 51, 3)}`} />
      <P k="main" s={0.28} dur={0.2} d={L(62, 86, 150, 86)} />
      <P s={0.34} dur={0.2} d={`${L(62, 102, 206, 102)}${L(62, 114, 184, 114)}`} />
      <Fill s={0.72} d={R(62, 132, 58, 20)} />
      <P s={0.4} dur={0.2} d={R(62, 132, 58, 20)} />
      <P k="main" s={0.36} dur={0.35} d={R(266, 72, 54, 100)} />
      <P s={0.5} dur={0.15} d={`${L(284, 80, 302, 80)}${L(276, 98, 310, 98)}${L(276, 110, 300, 110)}`} />
      <T x={293} y={60} s={0.6}>mobile first</T>
      <Dim x1={46} x2={242} y={188} s={0.64}>{SHIPPED} products live</Dim>
      <T x={293} y={203} s={0.8}>top score {TOP}</T>
    </>
  );
}

function Skills() {
  const layers = ["React · Next.js", "Magento 2 · PWA", "GraphQL · REST"];
  return (
    <>
      {layers.map((label, k) => {
        const y = 44 + k * 44;
        return (
          <React.Fragment key={label}>
            {k === 0 && <Fill s={0.74} d={`M130 ${y}l84 24l-84 24l-84 -24z`} />}
            <P k="main" s={k * 0.16} dur={0.4} d={`M130 ${y}l84 24l-84 24l-84 -24z`} />
            <P k="dim" s={0.5 + k * 0.07} dur={0.15} d={L(218, y + 24, 238, y + 24)} />
            <T x={242} y={y + 28} s={0.55 + k * 0.07} anchor="start">{label}</T>
          </React.Fragment>
        );
      })}
      <T x={130} y={208} s={0.82}>the stack, top to bottom</T>
    </>
  );
}

function Resume() {
  return (
    <>
      <P k="main" s={0} dur={0.5} d="M128 26h82l24 24v144h-106z" />
      <P s={0.3} dur={0.15} d="M210 26v24h24" />
      <P k="main" s={0.36} dur={0.15} d={L(144, 58, 196, 58)} />
      <P s={0.42} dur={0.2} d={`${L(144, 76, 218, 76)}${L(144, 88, 218, 88)}${L(144, 100, 200, 100)}`} />
      <P k="main" s={0.5} dur={0.12} d={L(144, 122, 178, 122)} />
      <P s={0.55} dur={0.2} d={`${L(144, 138, 218, 138)}${L(144, 150, 218, 150)}${L(144, 162, 206, 162)}`} />
      <P k="dim" s={0.66} dur={0.2} d={`${L(254, 26, 254, 194)}${L(250, 26, 258, 26)}${L(250, 194, 258, 194)}`} />
      <T x={264} y={114} s={0.76} anchor="start">1 page</T>
      <T x={116} y={114} s={0.8} anchor="end">PDF · ATS</T>
    </>
  );
}

function Contact() {
  return (
    <>
      <P k="main" s={0} dur={0.45} d={R(90, 54, 180, 116)} />
      <P k="main" s={0.25} dur={0.35} d="M90 54L180 122L270 54" />
      <P s={0.45} dur={0.2} d={`${L(90, 170, 156, 104)}${L(270, 170, 204, 104)}`} />
      <Fill s={0.74} d={O(180, 122, 9)} />
      <P s={0.55} dur={0.15} d={O(180, 122, 9)} />
      <Dim x1={90} x2={270} y={190} s={0.64}>{PROFILE.email}</Dim>
    </>
  );
}

const FIGURES = { about: About, library: Library, experience: Experience, projects: Projects, skills: Skills, resume: Resume, contact: Contact };

const two = (v) => String(v).padStart(2, "0");

function Blueprint({ name, n, total }) {
  const Figure = FIGURES[name];
  if (!Figure) return null;
  return (
    <svg className="bp" viewBox="-12 -26 384 262" aria-hidden="true" focusable="false">
      {/* sheet furniture: crop marks, figure number, live plot readout */}
      <path className="bp-crop" d="M-8 2V-8H2M358 -8H368V2M368 218V228H358M2 228H-8V218" />
      <text className="bp-fig" x="-8" y="-14">
        FIG. {two(n)} / {two(total)} · {name}
      </text>
      <text className="bp-fig" x="368" y="-14" textAnchor="end" data-readout="">
        plot 000%
      </text>
      <Figure />
      {/* the plotter head rides the tip of the stroke being drawn */}
      <g className="bp-pen" data-pen="">
        <circle r="5" />
        <path d="M-9 0H9M0 -9V9" />
      </g>
    </svg>
  );
}

export default Blueprint;
