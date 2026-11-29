"use client";

import { useMemo, useState } from "react";
import { BookOpen, CircleCheck, Clock, Lock } from "lucide-react";

/* ------------------------------- constants -------------------------------- */
const SEMESTERS = [
  { key: "FIRST", label: "1st Semester" },
  { key: "SECOND", label: "2nd Semester" },
];

/* --------------------------------- helpers -------------------------------- */
// completed / current / upcoming, compared with the student's own level
function levelStatus(level, currentLevel) {
  if (level < currentLevel) return "completed";
  if (level === currentLevel) return "current";
  return "upcoming";
}

const STATUS_UI = {
  completed: { label: "Completed", icon: CircleCheck, badge: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  current: { label: "Current Level", icon: Clock, badge: "bg-[#faf3e3] text-[#8a6a22] ring-[#e6d3a3]" },
  upcoming: { label: "Upcoming", icon: Lock, badge: "bg-slate-100 text-slate-600 ring-slate-200" },
};

function gradeClass(grade) {
  if (grade === "A" || grade === "B") return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  if (grade === "C" || grade === "D") return "bg-amber-50 text-amber-700 ring-amber-200";
  return "bg-red-50 text-red-700 ring-red-200";
}

const sumUnits = (list) => list.reduce((sum, c) => sum + c.units, 0);

/* ------------------------------- program card ------------------------------ */
function ProgramCard({ student, courses }) {
  const stats = [
    { label: "Current Level", short: "Level", value: `${student.level}L` },
    { label: "Courses", short: "Courses", value: courses.length },
    { label: "Total Units", short: "Units", value: sumUnits(courses) },
  ];
  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0b6030] via-[#0a5328] to-[#063a1d] p-4 text-white shadow-md sm:p-7">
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

      <div className="relative flex items-start gap-3 sm:gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15 sm:h-14 sm:w-14">
          <BookOpen className="h-5 w-5 text-[#e0c280] sm:h-7 sm:w-7" strokeWidth={1.8} />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-extrabold leading-tight tracking-tight sm:text-3xl">{student.programme}</h2>
          <p className="mt-0.5 text-xs text-white/75 sm:mt-1 sm:text-base">
            {student.department} • {student.faculty}
          </p>
        </div>
      </div>

      <div className="relative mt-3 grid grid-cols-3 gap-2 sm:mt-5 sm:flex sm:gap-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="min-w-0 rounded-xl bg-white/10 px-2.5 py-1.5 ring-1 ring-white/10 backdrop-blur-sm sm:px-5 sm:py-3"
          >
            <p className="truncate text-[10px] text-white/70 sm:text-sm">
              <span className="sm:hidden">{s.short}</span>
              <span className="hidden sm:inline">{s.label}</span>
            </p>
            <p className="text-base font-extrabold leading-tight sm:mt-0.5 sm:text-3xl">{s.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------- level tabs ------------------------------- */
// Phone: one row of equal tabs that always fits (no sideways scrolling).
// Desktop: normal pills.
function LevelTabs({ levels, active, onSelect, currentLevel }) {
  return (
    <div
      role="tablist"
      className="grid gap-1.5 sm:flex sm:gap-2"
      style={{ gridTemplateColumns: `repeat(${levels.length}, minmax(0, 1fr))` }}
    >
      {levels.map((level) => {
        const status = levelStatus(level, currentLevel);
        const Icon = STATUS_UI[status].icon;
        const selected = level === active;
        return (
          <button
            key={level}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onSelect(level)}
            className={`flex min-w-0 items-center justify-center gap-1 rounded-lg px-1 py-2 text-xs font-bold transition sm:gap-2 sm:rounded-xl sm:px-5 sm:py-3 sm:text-[15px] ${
              selected
                ? "bg-[#0a5c2e] text-white shadow-md"
                : "bg-white text-slate-700 ring-1 ring-black/5 hover:bg-[#eef5f0]"
            }`}
          >
            <Icon
              className={`h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4 ${
                selected ? "text-[#e0c280]" : status === "completed" ? "text-emerald-600" : "text-slate-400"
              }`}
              strokeWidth={2}
            />
            <span className="sm:hidden">{level}L</span>
            <span className="hidden sm:inline">{level} Level</span>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------ course rows ------------------------------- */
function CourseRow({ course }) {
  return (
    <li className="flex items-start gap-2 border-b border-slate-100 px-3 py-2.5 last:border-b-0 sm:gap-3 sm:px-5 sm:py-3.5">
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-extrabold text-slate-900 sm:text-sm">{course.code}</p>
        <p className="text-sm leading-snug text-slate-700 sm:text-[15px]">{course.title}</p>
        <p className="mt-0.5 text-[11px] text-slate-500 sm:text-xs">{course.lecturer}</p>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1 sm:gap-1.5">
        <span className="whitespace-nowrap rounded-md bg-[#f3f8f5] px-2 py-0.5 text-[11px] font-bold text-[#0a5c2e] sm:px-2.5 sm:py-1 sm:text-xs">
          {course.units} {course.units === 1 ? "Unit" : "Units"}
        </span>
        {course.grade && (
          <span
            className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-extrabold ring-1 sm:px-2.5 sm:text-xs ${gradeClass(
              course.grade
            )}`}
          >
            Grade {course.grade}
          </span>
        )}
      </div>
    </li>
  );
}

function SemesterCard({ label, courses }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 bg-[#f3f8f5] px-3 py-2.5 sm:px-5 sm:py-3.5">
        <h4 className="text-base font-extrabold text-[#0a5c2e] sm:text-lg">{label}</h4>
        <p className="text-xs font-semibold text-slate-500 sm:text-sm">
          {courses.length} {courses.length === 1 ? "Course" : "Courses"} • {sumUnits(courses)} Units
        </p>
      </div>

      {courses.length === 0 ? (
        <p className="px-4 py-6 text-center text-sm text-slate-500">No courses listed for this semester.</p>
      ) : (
        <ul>
          {courses.map((c) => (
            <CourseRow key={c.id} course={c} />
          ))}
        </ul>
      )}
    </section>
  );
}

/* ------------------------------- level panel ------------------------------- */
function LevelPanel({ level, courses, currentLevel }) {
  const status = levelStatus(level, currentLevel);
  const ui = STATUS_UI[status];
  const Icon = ui.icon;

  return (
    <div className="min-w-0 space-y-3 sm:space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <div className="flex items-center gap-2 sm:gap-3">
          <h3 className="text-xl font-extrabold text-slate-900 sm:text-2xl">{level} Level</h3>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 sm:gap-1.5 sm:px-3 sm:py-1 sm:text-xs ${ui.badge}`}
          >
            <Icon className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2.2} />
            {ui.label}
          </span>
        </div>
        <p className="text-xs font-semibold text-slate-500 sm:text-sm">
          {courses.length} Courses • {sumUnits(courses)} Units in total
        </p>
      </div>

      {/* minmax(0,1fr) stops the column from growing wider than the screen */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:gap-5 lg:grid-cols-2">
        {SEMESTERS.map((s) => (
          <SemesterCard key={s.key} label={s.label} courses={courses.filter((c) => c.semester === s.key)} />
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------- page ----------------------------------- */
export default function ProgramClient({ student, courses }) {
  // all levels that exist in the catalogue: 100, 200, 300, 400
  const levels = useMemo(() => [...new Set(courses.map((c) => c.level))].sort((a, b) => a - b), [courses]);

  // open on the student's own level
  const [active, setActive] = useState(levels.includes(student.level) ? student.level : levels[0]);

  if (courses.length === 0) {
    return (
      <div className="min-w-0 max-w-full space-y-4">
        <ProgramCard student={student} courses={courses} />
        <p className="rounded-2xl bg-white px-6 py-14 text-center text-slate-500 shadow-sm ring-1 ring-black/5">
          No courses have been added to your programme yet.
        </p>
      </div>
    );
  }

  return (
    <div className="min-w-0 max-w-full space-y-4 overflow-x-clip sm:space-y-6">
      <ProgramCard student={student} courses={courses} />
      <LevelTabs levels={levels} active={active} onSelect={setActive} currentLevel={student.level} />
      <LevelPanel
        level={active}
        courses={courses.filter((c) => c.level === active)}
        currentLevel={student.level}
      />
    </div>
  );
}