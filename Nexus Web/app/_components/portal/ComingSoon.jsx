"use client";

import Link from "next/link";
import { ArrowLeft, BellRing, Sparkles } from "lucide-react";

/* ------------------------------- animations -------------------------------- */
// One 10s loop. Each of the 4 lines is "written" in turn while the pen follows it.
const LINE_Y = [112, 134, 156, 178];

const lineFrames = (k) => `
@keyframes cs-write-${k} {
  0%, ${k * 20}% { stroke-dashoffset: 100; opacity: 1; }
  ${k * 20 + 16}% { stroke-dashoffset: 0; }
  92% { stroke-dashoffset: 0; opacity: 1; }
  98% { stroke-dashoffset: 0; opacity: 0; }
  100% { stroke-dashoffset: 100; opacity: 0; }
}`;

const penFrames = `
@keyframes cs-pen {
  ${LINE_Y.map(
    (y, k) => `${k * 20}% { transform: translate(228px, ${y}px); }
  ${k * 20 + 16}% { transform: translate(328px, ${y}px); }`
  ).join("\n  ")}
  100% { transform: translate(228px, 112px); }
}`;

const CSS = `
${[0, 1, 2, 3].map(lineFrames).join("\n")}
${penFrames}
@keyframes cs-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
@keyframes cs-shine { 0%,100% { opacity: .5; } 50% { opacity: 1; } }
.cs-line { stroke-dasharray: 100; stroke-dashoffset: 100; animation-duration: 10s; animation-iteration-count: infinite; animation-timing-function: linear; }
.cs-l0 { animation-name: cs-write-0; } .cs-l1 { animation-name: cs-write-1; }
.cs-l2 { animation-name: cs-write-2; } .cs-l3 { animation-name: cs-write-3; }
.cs-pen { animation: cs-pen 10s ease-in-out infinite; }
.cs-book { animation: cs-float 5s ease-in-out infinite; }
.cs-spark { animation: cs-shine 2.4s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .cs-line { animation: none; stroke-dashoffset: 0; }
  .cs-pen, .cs-book, .cs-spark { animation: none; }
  .cs-pen { transform: translate(328px, 178px); }
}`;

/* ------------------------------- illustration ------------------------------ */
function BookIllustration() {
  return (
    <svg viewBox="0 0 400 300" className="h-auto w-full" role="img" aria-label="An open book with a hand writing in it">
      <style>{CSS}</style>
      <defs>
        <linearGradient id="csCover" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0b6030" />
          <stop offset="1" stopColor="#063a1d" />
        </linearGradient>
        <linearGradient id="csPageL" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#ebe6d6" />
        </linearGradient>
        <linearGradient id="csPageR" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#ebe6d6" />
        </linearGradient>
      </defs>

      {/* soft shadow */}
      <ellipse cx="200" cy="268" rx="150" ry="11" fill="#000" opacity="0.12" />

      <g className="cs-book">
        {/* cover */}
        <path d="M36 88 L36 242 Q118 220 200 248 Q282 220 364 242 L364 88 Z" fill="url(#csCover)" />
        <path d="M36 242 Q118 220 200 248 Q282 220 364 242" fill="none" stroke="#c9a867" strokeWidth="2" />
        {/* page stack edge */}
        <path d="M46 92 L46 236 Q124 214 200 240 L200 94 Q124 70 46 92 Z" fill="#d9d2bd" />
        <path d="M354 92 L354 236 Q276 214 200 240 L200 94 Q276 70 354 92 Z" fill="#d9d2bd" />
        {/* pages */}
        <path d="M50 86 L50 230 Q124 208 200 234 L200 90 Q124 64 50 86 Z" fill="url(#csPageL)" />
        <path d="M350 86 L350 230 Q276 208 200 234 L200 90 Q276 64 350 86 Z" fill="url(#csPageR)" />
        {/* spine */}
        <path d="M200 90 L200 234" stroke="#c9a867" strokeWidth="2.5" />

        {/* left page: printed text */}
        <rect x="76" y="106" width="64" height="8" rx="4" fill="#c9a867" />
        <path d="M76 130 H170" stroke="#d6ddd8" strokeWidth="4" strokeLinecap="round" />
        <path d="M76 148 H164" stroke="#d6ddd8" strokeWidth="4" strokeLinecap="round" />
        <path d="M76 166 H172" stroke="#d6ddd8" strokeWidth="4" strokeLinecap="round" />
        <path d="M76 184 H150" stroke="#d6ddd8" strokeWidth="4" strokeLinecap="round" />
        <path d="M76 202 H166" stroke="#d6ddd8" strokeWidth="4" strokeLinecap="round" />

        {/* right page: guide lines + handwriting */}
        <path d="M228 112 H328 M228 134 H328 M228 156 H328 M228 178 H328" stroke="#e6e2d3" strokeWidth="1.5" strokeDasharray="3 4" />
        <path className="cs-line cs-l0" pathLength="100" d="M228 112 q8 -9 16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="#0a5c2e" strokeWidth="3" strokeLinecap="round" />
        <path className="cs-line cs-l1" pathLength="100" d="M228 134 q8 -9 16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="#0a5c2e" strokeWidth="3" strokeLinecap="round" />
        <path className="cs-line cs-l2" pathLength="100" d="M228 156 q8 -9 16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="#c9a867" strokeWidth="3" strokeLinecap="round" />
        <path className="cs-line cs-l3" pathLength="100" d="M228 178 q8 -9 16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="#0a5c2e" strokeWidth="3" strokeLinecap="round" />

        {/* ribbon bookmark */}
        <path d="M300 232 V262 L310 254 L320 262 V228" fill="#c9a867" />
      </g>

    {/* pen only. The group's origin is the pen tip. */}
      <g className="cs-pen">
        <g className="cs-book">
          <g transform="rotate(32)">
            {/* nib */}
            <path d="M0 0 L-4 -16 H4 Z" fill="#2b2b2b" />
            {/* body */}
            <rect x="-4" y="-104" width="8" height="90" rx="2.5" fill="#0a5c2e" />
            {/* highlight */}
            <rect x="-2" y="-100" width="2" height="80" rx="1" fill="#fff" opacity="0.25" />
            {/* gold grip ring and cap */}
            <rect x="-4" y="-34" width="8" height="5" fill="#c9a867" />
            <rect x="-4" y="-104" width="8" height="14" rx="2.5" fill="#c9a867" />
          </g>
        </g>
      </g>


      {/* sparkles */}
      <g className="cs-spark" fill="#c9a867">
        <path d="M44 52 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" />
        <path d="M352 40 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z" />
      </g>
    </svg>
  );
}

/* ---------------------------------- page ----------------------------------- */
export default function ComingSoon({ title, description, features = [] }) {
  return (
    <div className="min-w-0 max-w-full overflow-x-clip">
      <section className="relative overflow-hidden rounded-2xl bg-white px-4 py-8 text-center shadow-sm ring-1 ring-black/5 sm:px-10 sm:py-12">
        {/* soft green glow behind the illustration */}
        <div className="pointer-events-none absolute left-1/2 top-4 h-56 w-56 -translate-x-1/2 rounded-full bg-[#dcefe3] blur-3xl sm:h-72 sm:w-72" />

        <div className="relative mx-auto w-full max-w-[340px] sm:max-w-[440px]">
          <BookIllustration />
        </div>

        <span className="relative mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#faf3e3] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-widest text-[#a8812f] ring-1 ring-[#e6d3a3] sm:text-xs">
          <Sparkles className="h-3.5 w-3.5" /> Coming Soon
        </span>

        <h2 className="relative mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{title}</h2>
        <p className="relative mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">{description}</p>

        {features.length > 0 && (
          <ul className="relative mx-auto mt-6 grid max-w-xl grid-cols-[minmax(0,1fr)] gap-2.5 text-left sm:grid-cols-2">
            {features.map((f) => (
              <li key={f} className="flex items-center gap-2.5 rounded-xl bg-[#f3f8f5] px-3.5 py-2.5 text-[13px] font-semibold text-slate-800 ring-1 ring-[#dcefe3] sm:text-sm">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#c9a867]" />
                <span className="min-w-0">{f}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="relative mx-auto mt-6 flex max-w-xl items-start gap-3 rounded-xl bg-[#0a5c2e] px-4 py-3 text-left text-xs text-white sm:items-center sm:text-sm">
          <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-[#e0c280] sm:mt-0" />
          <p>This feature isn&apos;t available yet. Watch your portal notifications for the announcement when it goes live.</p>
        </div>

        <Link
          href="/dashboard"
          className="relative mt-6 inline-flex items-center gap-2 rounded-xl bg-[#c9a867] px-5 py-2.5 text-sm font-bold text-[#073d1f] transition hover:bg-[#b8923e]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
      </section>
    </div>
  );
}