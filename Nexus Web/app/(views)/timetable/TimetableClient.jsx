"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, ClipboardList, MapPin, User } from "lucide-react";

/* ------------------------------- constants -------------------------------- */
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/* --------------------------------- helpers -------------------------------- */
// "14:00" -> "02:00 PM"
function fmtTime(t) {
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${suffix}`;
}

const byStartTime = (a, b) => a.startTime.localeCompare(b.startTime);

const dateParts = (iso) => {
  const d = new Date(iso);
  return {
    day: d.toLocaleDateString("en-GB", { day: "numeric", timeZone: "UTC" }),
    month: d.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" }),
    full: d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }),
  };
};

/* --------------------------------- header --------------------------------- */
function Header({ semesterLabel, mode, onMode, lectureCount, examCount }) {
  const tabs = [
    { key: "LECTURE", label: "Lectures", icon: CalendarDays, count: lectureCount },
    { key: "EXAM", label: "Exams", icon: ClipboardList, count: examCount },
  ];
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-7">
      <h2 className="text-xl font-extrabold tracking-tight text-[#0a5c2e] sm:text-3xl">Lecture Timetable</h2>
      <p className="mt-0.5 text-sm text-slate-600 sm:mt-1 sm:text-base">{semesterLabel}</p>

      {/* Lectures / Exams toggle */}
      <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-[#eef5f0] p-1 sm:inline-grid sm:min-w-[320px]">
        {tabs.map(({ key, label, icon: Icon, count }) => {
          const selected = mode === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onMode(key)}
              className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-bold transition sm:py-2.5 sm:text-[15px] ${
                selected ? "bg-[#0a5c2e] text-white shadow" : "text-slate-600 hover:bg-white/70"
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={2} />
              {label}
              <span
                className={`rounded-full px-1.5 text-[11px] font-extrabold ${
                  selected ? "bg-white/20 text-white" : "bg-white text-slate-500"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/* -------------------------------- day tabs -------------------------------- */
function DayTabs({ active, onSelect, countByDay }) {
  return (
    <div role="tablist" className="grid grid-cols-6 gap-1.5 sm:gap-2">
      {DAYS.map((day) => {
        const selected = day === active;
        const count = countByDay[day] ?? 0;
        return (
          <button
            key={day}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onSelect(day)}
            className={`relative min-w-0 rounded-lg px-1 py-2.5 text-center text-xs font-bold transition sm:rounded-xl sm:py-3 sm:text-[15px] ${
              selected
                ? "bg-[#0a5c2e] text-white shadow-md"
                : "bg-white text-slate-700 ring-1 ring-black/5 hover:bg-[#eef5f0]"
            }`}
          >
            <span className="sm:hidden">{day.slice(0, 3)}</span>
            <span className="hidden sm:inline">{day}</span>
            {count > 0 && (
              <span
                className={`absolute right-1 top-1 h-1.5 w-1.5 rounded-full sm:right-2 sm:top-2 sm:h-2 sm:w-2 ${
                  selected ? "bg-[#e0c280]" : "bg-[#c9a867]"
                }`}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------- lecture list ------------------------------ */
function LectureCard({ slot }) {
  return (
    <li className="flex overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-black/5">
      {/* time */}
      <div className="flex w-[88px] shrink-0 flex-col items-center justify-center bg-[#f3f8f5] px-2 py-3 text-center sm:w-36">
        <p className="text-[13px] font-extrabold text-[#0a5c2e] sm:text-base">{fmtTime(slot.startTime)}</p>
        <p className="text-[11px] text-slate-400 sm:text-xs">to</p>
        <p className="text-[13px] font-bold text-slate-600 sm:text-sm">{fmtTime(slot.endTime)}</p>
      </div>

      {/* details */}
      <div className="min-w-0 flex-1 border-l-4 border-[#c9a867] px-3 py-3 sm:px-5 sm:py-4">
        <p className="text-sm font-extrabold text-slate-900 sm:text-base">
          {slot.code} <span className="font-bold text-slate-400">-</span> {slot.title}
        </p>
        <div className="mt-1.5 flex flex-col gap-1 text-xs text-slate-600 sm:flex-row sm:flex-wrap sm:gap-x-5 sm:text-sm">
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0a5c2e]" />
            {slot.venue}
          </span>
          <span className="flex items-center gap-1.5">
            <User className="h-3.5 w-3.5 shrink-0 text-[#0a5c2e]" />
            {slot.lecturer}
          </span>
        </div>
      </div>
    </li>
  );
}

function LectureList({ slots, day }) {
  if (slots.length === 0) {
    return <EmptyState text={`You have no lectures on ${day}.`} />;
  }
  return (
    <ul className="space-y-3">
      {slots.map((s) => (
        <LectureCard key={s.id} slot={s} />
      ))}
    </ul>
  );
}

/* -------------------------------- exam list -------------------------------- */
function ExamCard({ slot }) {
  const d = dateParts(slot.date);
  return (
    <li className="flex overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-black/5">
      {/* date block */}
      <div className="flex w-[72px] shrink-0 flex-col items-center justify-center bg-[#0a5c2e] px-2 py-3 text-white sm:w-24">
        <p className="text-2xl font-extrabold leading-none sm:text-3xl">{d.day}</p>
        <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-[#e0c280]">{d.month}</p>
      </div>

      <div className="min-w-0 flex-1 px-3 py-3 sm:px-5 sm:py-4">
        <p className="text-sm font-extrabold text-slate-900 sm:text-base">
          {slot.code} <span className="font-bold text-slate-400">-</span> {slot.title}
        </p>
        <p className="mt-0.5 text-xs font-semibold text-[#a8812f] sm:text-sm">{d.full}</p>
        <div className="mt-1.5 flex flex-col gap-1 text-xs text-slate-600 sm:flex-row sm:flex-wrap sm:gap-x-5 sm:text-sm">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5 shrink-0 text-[#0a5c2e]" />
            {fmtTime(slot.startTime)} - {fmtTime(slot.endTime)}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0a5c2e]" />
            {slot.venue}
          </span>
        </div>
      </div>
    </li>
  );
}

function ExamList({ slots }) {
  if (slots.length === 0) {
    return <EmptyState text="No exam timetable has been released yet." />;
  }
  return (
    <ul className="space-y-3">
      {slots.map((s) => (
        <ExamCard key={s.id} slot={s} />
      ))}
    </ul>
  );
}

/* ------------------------------- empty state ------------------------------- */
function EmptyState({ text }) {
  return (
    <p className="rounded-2xl bg-white px-6 py-12 text-center text-sm text-slate-500 shadow-sm ring-1 ring-black/5 sm:text-base">
      {text}
    </p>
  );
}

/* ---------------------------------- page ----------------------------------- */
export default function TimetableClient({ semesterLabel, slots }) {
  const [mode, setMode] = useState("LECTURE");
  const [day, setDay] = useState("Monday");

  // open on today's day (Monday to Saturday); runs in the browser only
  useEffect(() => {
    const i = new Date().getDay(); // 0 = Sunday
    if (i >= 1 && i <= 6) setDay(DAYS[i - 1]);
  }, []);

  const lectures = useMemo(() => slots.filter((s) => s.type === "LECTURE").sort(byStartTime), [slots]);
  const exams = useMemo(
    () =>
      slots
        .filter((s) => s.type === "EXAM" && s.date)
        .sort((a, b) => a.date.localeCompare(b.date) || byStartTime(a, b)),
    [slots]
  );

  const countByDay = useMemo(() => {
    const map = {};
    lectures.forEach((l) => {
      map[l.day] = (map[l.day] ?? 0) + 1;
    });
    return map;
  }, [lectures]);

  return (
    <div className="min-w-0 max-w-full space-y-4 overflow-x-clip sm:space-y-6">
      <Header
        semesterLabel={semesterLabel}
        mode={mode}
        onMode={setMode}
        lectureCount={lectures.length}
        examCount={exams.length}
      />

      {slots.length === 0 ? (
        <EmptyState text="You have not registered any courses this semester, so there is no timetable yet." />
      ) : mode === "LECTURE" ? (
        <>
          <DayTabs active={day} onSelect={setDay} countByDay={countByDay} />
          <LectureList slots={lectures.filter((l) => l.day === day)} day={day} />
        </>
      ) : (
        <ExamList slots={exams} />
      )}
    </div>
  );
}