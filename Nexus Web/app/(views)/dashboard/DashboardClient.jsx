"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  GraduationCap,
  FileText,
  CreditCard,
  ClipboardCheck,
  IdCard,
  BedDouble,
  FileCheck,
  BookOpen,
  ChevronRight,
  CalendarDays,
} from "lucide-react";

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

const QUICK_ACTIONS = [
  { label: "Course Registration", href: "/course-registration", icon: GraduationCap, tone: "bg-[#0a4a26] text-white" },
  { label: "Semester Results", href: "/results", icon: FileText, tone: "bg-[#c9a867] text-white" },
  { label: "Pay School Fees", href: "/fees", icon: CreditCard, tone: "bg-[#1f7a43] text-white" },
  { label: "CBT Exam", href: "/services/cbt", icon: ClipboardCheck, tone: "bg-[#c9a867] text-white" },
];

const SHORTCUTS = [
  { label: "Digital Student ID Card", href: "/services/id-card", icon: IdCard, tone: "bg-[#dcefe3] text-[#0a5c2e]" },
  { label: "Hostel Accommodation", href: "/services/hostel", icon: BedDouble, tone: "bg-[#dcefe3] text-[#0a5c2e]" },
  { label: "Exam Clearance Slip", href: "/services/clearance", icon: FileCheck, tone: "bg-[#f3ead6] text-[#a8812f]" },
  { label: "Library & E-Resources", href: "/services/library", icon: BookOpen, tone: "bg-[#dcefe3] text-[#0a5c2e]" },
];

/* ------------------------------ Welcome card ------------------------------ */
function WelcomeCard({ student, cgpa, registeredUnits, semesterLabel }) {
  const stats = [
    { label: "CGPA", short: "CGPA", value: cgpa !== null ? cgpa.toFixed(2) : "—", suffix: "" },
    { label: "Current Level", short: "Level", value: `${student.level}L`, suffix: "" },
    { label: "Registered Units", short: "Units", value: `${registeredUnits}`, suffix: " Units" },
  ];

  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0b6030] via-[#0a5328] to-[#063a1d] p-4 text-white shadow-md sm:p-7">
      {/* decorative gold wave lines */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
        viewBox="0 0 800 300"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path d="M0 220C150 150 300 280 460 190C600 110 700 160 800 90" stroke="#c9a867" strokeWidth="1" />
        <path d="M0 245C160 175 310 300 470 215C610 135 710 185 800 115" stroke="#c9a867" strokeWidth="1" />
        <path d="M0 270C170 200 320 320 480 240C620 160 720 210 800 140" stroke="#c9a867" strokeWidth="1" />
      </svg>

      {/* name + photo */}
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-extrabold leading-tight tracking-tight sm:text-3xl">
            Welcome back, {student.name}
          </h2>
          <p className="mt-0.5 text-sm text-white/75 sm:mt-1 sm:text-lg">
            {student.department} • {student.level}L
          </p>

          {/* stats: desktop only here (beside the photo area) */}
          <div className="mt-5 hidden flex-wrap gap-3 sm:flex">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl bg-white/10 px-4 py-3 ring-1 ring-white/10 backdrop-blur-sm">
                <p className="text-sm text-white/70">{s.label}</p>
                <p className="mt-0.5 text-3xl font-extrabold">
                  {s.value}
                  {s.suffix}
                </p>
              </div>
            ))}
          </div>
        </div>

        <Image
          src="/images/profile.jpg"
          alt={student.name}
          width={112}
          height={112}
          className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-[#c9a867] sm:h-28 sm:w-28 sm:ring-4"
        />
      </div>

      {/* stats: phone only, full card width so nothing overflows */}
      <div className="relative mt-3 grid grid-cols-3 gap-2 sm:hidden">
        {stats.map((s) => (
          <div
            key={s.label}
            className="min-w-0 rounded-xl bg-white/10 px-3 py-2 ring-1 ring-white/10 backdrop-blur-sm"
          >
            <p className="truncate text-[11px] text-white/70">{s.short}</p>
            <p className="mt-0.5 truncate text-lg font-extrabold leading-tight">{s.value}</p>
          </div>
        ))}
      </div>

      {/* semester + edit profile (one row on phone) */}
      <div className="relative mt-3 flex items-center justify-between gap-2 sm:mt-5 sm:flex-wrap sm:gap-3">
        <div className="flex min-w-0 items-center gap-2 rounded-full bg-white/10 py-1.5 pl-3 pr-1.5 text-[11px] ring-1 ring-white/10 sm:gap-3 sm:py-2 sm:pl-4 sm:pr-2 sm:text-sm">
          <span className="truncate">
            <span className="hidden sm:inline">Semester: </span>
            {semesterLabel}
          </span>
          <span className="shrink-0 rounded-full bg-[#2f7d4f] px-2 py-0.5 text-[10px] font-semibold sm:px-3 sm:text-xs">
            Active
          </span>
        </div>
        <Link
          href="/profile"
          className="shrink-0 rounded-full bg-[#c9a867] px-4 py-2 text-xs font-bold text-[#073d1f] transition hover:bg-[#d8b977] sm:px-6 sm:py-2.5 sm:text-sm"
        >
          Edit Profile
        </Link>
      </div>
    </section>
  );
}

/* ------------------------------ Quick actions ----------------------------- */
function QuickActions() {
  return (
    <section>
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-extrabold text-slate-900">Quick Actions</h3>
        <Link href="/services" className="text-sm font-medium text-slate-600 hover:text-[#0a5c2e]">
          See all
        </Link>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {QUICK_ACTIONS.map(({ label, href, icon: Icon, tone }) => (
          <Link
            key={label}
            href={href}
            className="flex flex-col items-center gap-3 rounded-xl bg-white px-3 py-5 text-center shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className={`flex h-11 w-11 items-center justify-center rounded-lg ${tone}`}>
              <Icon className="h-6 w-6" strokeWidth={1.8} />
            </span>
            <span className="text-[15px] font-medium text-slate-800">{label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------ Announcements ----------------------------- */
function Announcements({ items, session }) {
  return (
    <section className="rounded-xl border-l-4 border-[#0a5c2e] bg-white p-5 shadow-sm ring-1 ring-black/5">
      <h3 className="text-xl font-extrabold text-slate-900">Announcements / Latest news</h3>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">No announcements yet.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {items.map((a) => (
            <li key={a.id} className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#dcefe3] text-[#0a5c2e]">
                <CalendarDays className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <div>
                <p className="font-semibold text-slate-900">{a.title}</p>
                <p className="text-sm text-slate-600">{a.body}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Published: {fmtDate(a.createdAt)} • {session} Academic Session
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ------------------------------- Shortcuts -------------------------------- */
function Shortcuts() {
  return (
    <section className="rounded-2xl bg-white p-2 shadow-sm ring-1 ring-black/5">
      {SHORTCUTS.map(({ label, href, icon: Icon, tone }, i) => (
        <Link
          key={label}
          href={href}
          className={`flex items-center gap-3 rounded-xl px-4 py-3.5 transition hover:bg-slate-50 ${
            i !== SHORTCUTS.length - 1 ? "border-b border-slate-100" : ""
          }`}
        >
          <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${tone}`}>
            <Icon className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <span className="flex-1 text-[15px] font-medium text-slate-800">{label}</span>
          <ChevronRight className="h-4 w-4 text-slate-400" />
        </Link>
      ))}
    </section>
  );
}

/* ----------------------------- Performance chart -------------------------- */
function PerformanceChart({ levels, currentLevel }) {
  const [ready, setReady] = useState(false);
  const MAX = 5;

  // start with empty bars, then grow them (smooth animation)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 120);
    return () => clearTimeout(t);
  }, []);

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-lg font-extrabold text-slate-900">Academic Performance</h3>
        <span className="text-xs text-slate-500">CGPA by level (out of {MAX}.0)</span>
      </div>

      <div className="mt-10">
        {/* chart area */}
        <div className="relative h-52">
          {/* grid lines */}
          {[5, 4, 3, 2, 1, 0].map((v) => (
            <div
              key={v}
              className="absolute left-0 right-0 flex items-center"
              style={{ bottom: `${(v / MAX) * 100}%` }}
            >
              <span className="w-6 -translate-y-px text-[11px] text-slate-400">{v}</span>
              <span className="h-px flex-1 bg-slate-100" />
            </div>
          ))}

          {/* bars */}
          <div className="absolute inset-y-0 left-8 right-0 flex items-end justify-around">
            {levels.map(({ level, cgpa }) => {
              const hasData = cgpa !== null;
              const pct = hasData ? (cgpa / MAX) * 100 : 22;
              const isCurrent = level === currentLevel;

              return (
                // h-full is what makes the % height of the bar work
                <div key={level} className="group flex h-full w-14 cursor-pointer items-end justify-center">
                  <div
                    className={`relative w-full rounded-t-lg transition-all duration-700 ease-out ${
                      hasData
                        ? isCurrent
                          ? "bg-gradient-to-t from-[#b8923e] to-[#e0c280] group-hover:brightness-110"
                          : "bg-gradient-to-t from-[#0a5c2e] to-[#2f9a5b] group-hover:brightness-125"
                        : "border-2 border-dashed border-slate-300 bg-slate-50"
                    }`}
                    style={{ height: ready ? `${pct}%` : "0%" }}
                  >
                    {hasData ? (
                      /* tooltip shown on hover */
                      <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-center text-white opacity-0 shadow-lg transition group-hover:opacity-100">
                        <p className="text-[10px] uppercase tracking-wide text-white/60">{level}L CGPA</p>
                        <p className="text-sm font-bold">{cgpa.toFixed(2)}</p>
                        <span className="absolute left-1/2 top-full -translate-x-1/2 border-4 border-transparent border-t-slate-900" />
                      </div>
                    ) : (
                      <span className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-medium text-slate-400">
                        Pending
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* level labels */}
        <div className="ml-8 mt-2 flex justify-around">
          {levels.map(({ level }) => (
            <span
              key={level}
              className={`w-14 text-center text-xs font-semibold ${
                level === currentLevel ? "text-[#a8812f]" : "text-slate-500"
              }`}
            >
              {level}L
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------- Page ----------------------------------- */
export default function DashboardClient({
  student,
  cgpa,
  registeredUnits,
  semesterLabel,
  session,
  levels,
  announcements,
}) {
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      {/* left column */}
      <div className="space-y-6">
        <WelcomeCard
          student={student}
          cgpa={cgpa}
          registeredUnits={registeredUnits}
          semesterLabel={semesterLabel}
        />
        <QuickActions />
        <Announcements items={announcements} session={session} />
      </div>

      {/* right column */}
      <div className="space-y-6">
        <Shortcuts />
        <PerformanceChart levels={levels} currentLevel={student.level} />
      </div>
    </div>
  );
}