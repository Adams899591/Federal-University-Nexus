"use client";

import Link from "next/link";
import { ArrowLeft, BedDouble, CalendarCheck, Home, Users } from "lucide-react";

/* --------------------------------- helpers -------------------------------- */
const STATUS_UI = {
  CONFIRMED: { label: "Confirmed", cls: "bg-emerald-400/20 text-emerald-100 ring-emerald-300/40" },
  PENDING: { label: "Pending", cls: "bg-amber-300/20 text-amber-100 ring-amber-200/40" },
};
const STATUS_LIGHT = {
  CONFIRMED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  PENDING: "bg-amber-50 text-amber-700 ring-amber-200",
};

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const CSS = `
@keyframes hs-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
@keyframes hs-glow { 0%,100% { opacity: .35; } 50% { opacity: .9; } }
.hs-float { animation: hs-float 4s ease-in-out infinite; }
.hs-glow { animation: hs-glow 2.8s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .hs-float, .hs-glow { animation: none; } }
`;

/* ------------------------------ empty illustration ------------------------- */
function HouseIllustration() {
  return (
    <svg viewBox="0 0 240 190" className="h-auto w-full" role="img" aria-label="An empty house">
      <style>{CSS}</style>
      <ellipse cx="120" cy="172" rx="88" ry="8" fill="#000" opacity="0.1" />
      <g className="hs-float">
        {/* chimney */}
        <rect x="156" y="36" width="16" height="30" rx="2" fill="#073d1f" />
        {/* walls */}
        <rect x="52" y="82" width="136" height="82" rx="4" fill="#f7f3e8" stroke="#e3dcc6" strokeWidth="2" />
        {/* roof */}
        <path d="M34 88 L120 22 L206 88 Z" fill="#0a5c2e" />
        <path d="M34 88 L120 22 L206 88" fill="none" stroke="#c9a867" strokeWidth="3" strokeLinejoin="round" />
        {/* door */}
        <rect x="104" y="112" width="32" height="52" rx="4" fill="#c9a867" />
        <circle cx="129" cy="140" r="2.5" fill="#073d1f" />
        {/* windows (lights are off) */}
        <rect x="66" y="102" width="26" height="26" rx="3" fill="#dcefe3" stroke="#0a5c2e" strokeWidth="2" />
        <rect x="148" y="102" width="26" height="26" rx="3" fill="#dcefe3" stroke="#0a5c2e" strokeWidth="2" />
        <path d="M79 102 V128 M66 115 H92 M161 102 V128 M148 115 H174" stroke="#0a5c2e" strokeWidth="1.5" />
        {/* round window in the roof */}
        <circle cx="120" cy="62" r="9" fill="#f7f3e8" stroke="#c9a867" strokeWidth="2.5" />
        {/* a small "vacancy" sign */}
        <g>
          <path d="M196 146 V170" stroke="#8a6d2b" strokeWidth="3" strokeLinecap="round" />
          <rect x="182" y="124" width="30" height="22" rx="4" fill="#c9a867" />
          <path d="M189 135 H205" stroke="#073d1f" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      </g>
      {/* sparkles */}
      <g className="hs-glow" fill="#c9a867">
        <path d="M30 40 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z" />
        <path d="M210 30 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" />
      </g>
    </svg>
  );
}

function EmptyState({ session }) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-white px-4 py-8 text-center shadow-sm ring-1 ring-black/5 sm:px-10 sm:py-12">
      <div className="pointer-events-none absolute left-1/2 top-4 h-52 w-52 -translate-x-1/2 rounded-full bg-[#dcefe3] blur-3xl sm:h-64 sm:w-64" />
      <div className="relative mx-auto w-full max-w-[230px] sm:max-w-[280px]">
        <HouseIllustration />
      </div>
      <h2 className="relative mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
        No hostel allocation
      </h2>
      <p className="relative mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
        You have not been allocated a hostel for the {session} session. If you are expecting one, watch your portal
        notifications for the allocation announcement.
      </p>
      <Link
        href="/services"
        className="relative mt-6 inline-flex items-center gap-2 rounded-xl bg-[#c9a867] px-5 py-2.5 text-sm font-bold text-[#073d1f] transition hover:bg-[#b8923e]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Services
      </Link>
    </section>
  );
}

/* ------------------------------ current allocation ------------------------- */
function AllocationHero({ a }) {
  const st = STATUS_UI[a.status] ?? STATUS_UI.PENDING;
  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0b6030] via-[#0a5328] to-[#063a1d] p-5 text-white shadow-md sm:p-8">
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
        viewBox="0 0 800 300"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path d="M0 220C150 150 300 280 460 190C600 110 700 160 800 90" stroke="#c9a867" strokeWidth="1" />
        <path d="M0 245C160 175 310 300 470 215C610 135 710 185 800 115" stroke="#c9a867" strokeWidth="1" />
      </svg>
      <div className="relative flex items-center gap-4 sm:gap-6">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#c9a867] text-[#073d1f] sm:h-20 sm:w-20">
          <Home className="h-7 w-7 sm:h-10 sm:w-10" strokeWidth={1.8} />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#e0c280] sm:text-xs">
            {a.session} Session
          </p>
          <h2 className="mt-0.5 break-words text-2xl font-extrabold leading-tight sm:text-4xl">{a.hostelName}</h2>
          <p className="mt-1 text-sm text-white/85 sm:text-lg">Room {a.roomNo}</p>
          <span className={`mt-2 inline-flex rounded-full px-3 py-0.5 text-[11px] font-bold ring-1 sm:text-xs ${st.cls}`}>
            {st.label}
          </span>
        </div>
      </div>
    </section>
  );
}

function Tile({ icon: Icon, label, value }) {
  return (
    <div className="min-w-0 rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#dcefe3] text-[#0a5c2e]">
        <Icon className="h-5 w-5" strokeWidth={1.8} />
      </span>
      <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-0.5 break-words text-base font-extrabold text-slate-900 sm:text-lg">{value}</p>
    </div>
  );
}

function Details({ a }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-3 sm:gap-4">
      <Tile icon={BedDouble} label="Room Number" value={a.roomNo} />
      <Tile icon={Users} label="Room Occupancy" value={a.occupancy} />
      <Tile icon={CalendarCheck} label="Allocated On" value={fmtDate(a.allocatedAt)} />
    </div>
  );
}

/* ------------------------------ previous sessions -------------------------- */
function History({ items }) {
  if (items.length === 0) return null;
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-6">
      <h3 className="text-base font-extrabold text-slate-900 sm:text-lg">Previous Allocations</h3>
      <ul className="mt-3 divide-y divide-slate-100">
        {items.map((h) => (
          <li key={h.id} className="flex min-w-0 items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900 sm:text-base">{h.hostelName}</p>
              <p className="text-xs text-slate-500 sm:text-sm">
                {h.session} • Room {h.roomNo}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${STATUS_LIGHT[h.status] ?? STATUS_LIGHT.PENDING}`}
            >
              {h.status === "CONFIRMED" ? "Confirmed" : "Pending"}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------------------------- page ----------------------------------- */
export default function HostelClient({ currentSession, allocations }) {
  const current = allocations.find((a) => a.session === currentSession);
  const history = allocations.filter((a) => a.session !== currentSession);

  if (!current) {
    return (
      <div className="min-w-0 max-w-full space-y-4 overflow-x-clip sm:space-y-6">
        <EmptyState session={currentSession} />
        <History items={history} />
      </div>
    );
  }

  return (
    <div className="min-w-0 max-w-full space-y-4 overflow-x-clip sm:space-y-6">
      <AllocationHero a={current} />
      <Details a={current} />
      <History items={history} />
    </div>
  );
}