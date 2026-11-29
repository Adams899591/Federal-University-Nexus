"use client";

import { useMemo, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CircleCheck, Clock, Download, LoaderCircle } from "lucide-react";

/* ------------------------------- constants -------------------------------- */
const MIN_UNITS = 15;
const MAX_UNITS = 24;
const SLIP_WIDTH = 794; // A4 width at 96dpi

/* --------------------------------- helpers -------------------------------- */
const semesterLabel = (s) => (s === "FIRST" ? "1st Semester" : "2nd Semester");
const categoryLabel = (c) => (c === "CORE" ? "Core" : "Elective");
const sumUnits = (list) => list.reduce((sum, r) => sum + r.units, 0);

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// the three approvals of a semester (all courses share them)
function approvalsOf(rows) {
  return [
    { label: "Exam Officer", done: rows.every((r) => r.examOfficer) },
    { label: "HOD", done: rows.every((r) => r.hod) },
    { label: "Dean", done: rows.every((r) => r.dean) },
  ];
}

function CategoryBadge({ category }) {
  return (
    <span
      className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 sm:text-xs ${
        category === "CORE"
          ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
          : "bg-amber-50 text-amber-700 ring-amber-200"
      }`}
    >
      {categoryLabel(category)}
    </span>
  );
}

/* --------------------------------- toolbar --------------------------------- */
function Toolbar({ semesters, selected, onSelect, onDownload, busy }) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl font-extrabold tracking-tight text-[#0a5c2e] sm:text-3xl">Course Registration</h2>
          <p className="mt-0.5 text-sm text-slate-600 sm:mt-1 sm:text-base">
            Courses registered for {selected.level} Level {semesterLabel(selected.semester)}, {selected.session}
          </p>
        </div>

        <button
          type="button"
          onClick={onDownload}
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0a5c2e] px-5 py-3 text-[15px] font-semibold text-white shadow-sm transition hover:bg-[#084d26] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {busy ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
          {busy ? "Preparing..." : "Download Course Form"}
        </button>
      </div>

      {/* semester picker */}
      <div className="mt-4">
        <label htmlFor="semester" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          Select semester
        </label>
        <select
          id="semester"
          value={selected.key}
          onChange={(e) => onSelect(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-[#0a5c2e] focus:ring-4 focus:ring-[#0a5c2e]/10 sm:max-w-sm sm:text-[15px]"
        >
          {semesters.map((s) => (
            <option key={s.key} value={s.key}>
              {s.session} • {semesterLabel(s.semester)} ({s.level}L)
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}

/* ------------------------------ summary tiles ------------------------------ */
function SummaryTiles({ rows }) {
  const units = sumUnits(rows);
  const approvals = approvalsOf(rows);
  const confirmed = approvals.every((a) => a.done);

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5">
        <p className="text-xs font-semibold text-slate-500 sm:text-sm">Registered Units</p>
        <p className="mt-1.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {units} <span className="text-sm font-bold text-slate-400">/ {MAX_UNITS}</span>
        </p>
        <p className="mt-0.5 text-[11px] text-slate-500 sm:text-xs">
          Minimum {MIN_UNITS} • Maximum {MAX_UNITS}
        </p>
      </div>

      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5">
        <p className="text-xs font-semibold text-slate-500 sm:text-sm">Courses</p>
        <p className="mt-1.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">{rows.length}</p>
        <p className="mt-0.5 text-[11px] text-slate-500 sm:text-xs">
          {rows.filter((r) => r.category === "CORE").length} core •{" "}
          {rows.filter((r) => r.category === "ELECTIVE").length} elective
        </p>
      </div>

      <div
        className={`col-span-2 rounded-2xl p-4 shadow-sm ring-1 sm:col-span-1 sm:p-5 ${
          confirmed ? "bg-[#0a5c2e] text-white ring-[#0a5c2e]" : "bg-white text-slate-900 ring-black/5"
        }`}
      >
        <p className={`text-xs font-semibold sm:text-sm ${confirmed ? "text-white/75" : "text-slate-500"}`}>
          Registration Status
        </p>
        <p className="mt-1.5 text-xl font-extrabold sm:text-2xl">{confirmed ? "Confirmed" : "Pending approval"}</p>
        <p className={`mt-0.5 text-[11px] sm:text-xs ${confirmed ? "text-white/75" : "text-slate-500"}`}>
          {confirmed ? "Approved by all three officers" : "Waiting for one or more approvals"}
        </p>
      </div>
    </div>
  );
}

/* ----------------------------- approval steps ------------------------------ */
function ApprovalSteps({ rows }) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5">
      <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-500">Approvals</h3>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-4">
        {approvalsOf(rows).map(({ label, done }) => (
          <div
            key={label}
            className={`flex min-w-0 flex-col items-center gap-1 rounded-xl px-2 py-3 text-center ring-1 sm:flex-row sm:justify-center sm:gap-2.5 sm:py-3.5 ${
              done ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : "bg-slate-50 text-slate-500 ring-slate-200"
            }`}
          >
            {done ? <CircleCheck className="h-5 w-5 shrink-0" /> : <Clock className="h-5 w-5 shrink-0" />}
            <div className="min-w-0">
              <p className="text-xs font-bold sm:text-sm">{label}</p>
              <p className="text-[11px] sm:text-xs">{done ? "Confirmed" : "Pending"}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------- course list ------------------------------- */
function CourseTable({ rows }) {
  return (
    <div className="hidden md:block">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
            <th className="px-5 py-4 font-bold">S/N</th>
            <th className="px-5 py-4 font-bold">Course Code</th>
            <th className="px-5 py-4 font-bold">Course Title</th>
            <th className="px-5 py-4 text-center font-bold">Units</th>
            <th className="px-5 py-4 font-bold">Category</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id} className="border-b border-slate-100 transition hover:bg-slate-50/70">
              <td className="px-5 py-4 text-slate-600">{i + 1}</td>
              <td className="px-5 py-4 font-extrabold text-slate-900">{r.code}</td>
              <td className="px-5 py-4 text-slate-700">{r.title}</td>
              <td className="px-5 py-4 text-center font-bold text-[#0a5c2e]">{r.units}</td>
              <td className="px-5 py-4">
                <CategoryBadge category={r.category} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CourseCards({ rows }) {
  return (
    <ul className="md:hidden">
      {rows.map((r) => (
        <li key={r.id} className="flex items-start gap-2 border-b border-slate-100 px-3 py-3 last:border-b-0">
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-extrabold text-slate-900">{r.code}</p>
            <p className="text-sm leading-snug text-slate-700">{r.title}</p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <span className="whitespace-nowrap rounded-md bg-[#f3f8f5] px-2 py-0.5 text-[11px] font-bold text-[#0a5c2e]">
              {r.units} {r.units === 1 ? "Unit" : "Units"}
            </span>
            <CategoryBadge category={r.category} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function CoursesCard({ rows }) {
  return (
    <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
      <CourseTable rows={rows} />
      <CourseCards rows={rows} />
      <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-[#f3f8f5] px-4 py-3.5 sm:px-5">
        <p className="text-sm font-bold text-slate-600">Total Registered Units</p>
        <p className="text-lg font-extrabold text-[#0a5c2e]">{sumUnits(rows)} Units</p>
      </div>
    </section>
  );
}

/* ---------------------- course form (used for the PDF) --------------------- */
// Drawn off-screen at a fixed A4 width, so the PDF always looks the same.
function buildQrValue(student, selected, rows) {
  const confirmed = approvalsOf(rows).every((a) => a.done);
  return [
    "NEXUS COURSE REGISTRATION FORM",
    `Name: ${student.name}`,
    `Matric No: ${student.matricNo}`,
    `Session: ${selected.session}`,
    `Semester: ${semesterLabel(selected.semester)}`,
    `Level: ${selected.level}L`,
    `Units: ${sumUnits(rows)}`,
    `Courses: ${rows.map((r) => r.code).join(", ")}`,
    `Status: ${confirmed ? "Confirmed" : "Pending approval"}`,
  ].join("\n");
}

function FormSlip({ innerRef, student, selected, rows, generatedAt }) {
  const info = [
    ["Name", student.name],
    ["Matric No", student.matricNo],
    ["Programme", student.programme],
    ["Department", student.department],
    ["Faculty", student.faculty],
    ["Level", `${selected.level}L`],
    ["Session", selected.session],
    ["Semester", semesterLabel(selected.semester)],
  ];

  return (
    <div ref={innerRef} className="bg-white p-10 text-slate-900" style={{ width: SLIP_WIDTH }}>
      {/* header */}
      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/logo.jpg" alt="NEXUS logo" className="h-16 w-16 rounded-full object-contain" />
        <div>
          <p className="text-2xl font-extrabold tracking-wide text-[#0a5c2e]">FEDERAL UNIVERSITY NEXUS</p>
          <p className="text-sm font-semibold uppercase tracking-widest text-[#a8812f]">
            Office of the Registrar • Course Registration Form
          </p>
        </div>
      </div>
      <div className="mt-4 h-1.5 rounded-full bg-gradient-to-r from-[#0a5c2e] via-[#c9a867] to-[#0a5c2e]" />

      {/* student info */}
      <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-2 rounded-xl bg-[#f3f8f5] px-5 py-4 text-[13px]">
        {info.map(([label, value]) => (
          <p key={label} className="text-slate-600">
            <span className="inline-block w-24 font-semibold text-slate-500">{label}:</span>
            <span className="font-bold text-slate-900">{value}</span>
          </p>
        ))}
      </div>

      {/* courses */}
      <table className="mt-5 w-full border-collapse text-[13px]">
        <thead>
          <tr className="bg-[#0a5c2e] text-white">
            <th className="w-14 px-3 py-2.5 text-center font-bold">S/N</th>
            <th className="w-28 px-3 py-2.5 text-center font-bold">Code</th>
            <th className="px-3 py-2.5 text-left font-bold">Course Title</th>
            <th className="w-20 px-3 py-2.5 text-center font-bold">Units</th>
            <th className="w-28 px-3 py-2.5 text-center font-bold">Category</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id} className={i % 2 ? "bg-[#f7faf8]" : "bg-white"}>
              <td className="px-3 py-2.5 text-center text-slate-600">{i + 1}</td>
              <td className="px-3 py-2.5 text-center font-bold">{r.code}</td>
              <td className="px-3 py-2.5 text-left">{r.title}</td>
              <td className="px-3 py-2.5 text-center">{r.units}</td>
              <td className="px-3 py-2.5 text-center">{categoryLabel(r.category)}</td>
            </tr>
          ))}
          <tr className="border-t-2 border-[#c9a867] bg-[#f3f8f5]">
            <td colSpan={3} className="px-3 py-3 text-right text-sm font-extrabold uppercase tracking-wide text-slate-700">
              Total Registered Units
            </td>
            <td className="px-3 py-3 text-center text-base font-extrabold text-[#0a5c2e]">{sumUnits(rows)}</td>
            <td />
          </tr>
        </tbody>
      </table>

      {/* approvals */}
      <div className="mt-5 grid grid-cols-3 gap-3">
        {approvalsOf(rows).map(({ label, done }) => (
          <div
            key={label}
            className={`rounded-xl px-3 py-3 text-center ${done ? "bg-emerald-50" : "bg-slate-100"}`}
          >
            <p className="text-[11px] font-semibold text-slate-500">{label}</p>
            <p className={`mt-0.5 text-sm font-extrabold ${done ? "text-emerald-700" : "text-slate-500"}`}>
              {done ? "Confirmed" : "Pending"}
            </p>
          </div>
        ))}
      </div>

      {/* footer */}
      <div className="mt-6 flex items-end justify-between gap-6 border-t-2 border-[#c9a867] pt-4">
        <div className="text-[11px] leading-relaxed text-slate-600">
          <p className="font-bold text-slate-800">Note</p>
          <p>This document is computer generated and valid without a signature.</p>
          <p>Scan the QR code to read the registration details.</p>
          <p className="mt-2">Generated on {fmtDate(generatedAt)}</p>
          <p className="italic text-[#a8812f]">Integrity &amp; Service</p>
        </div>
        <div className="text-center">
          <div className="rounded-lg border border-slate-200 bg-white p-1.5">
            <QRCodeSVG value={buildQrValue(student, selected, rows)} size={88} level="M" bgColor="#ffffff" fgColor="#0f1a14" />
          </div>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Scan to verify</p>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- page ----------------------------------- */
export default function CourseRegistrationClient({ student, rows, currentKey, generatedAt }) {
  const slipRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // group the registrations by session + semester (newest first)
  const semesters = useMemo(() => {
    const map = new Map();
    rows.forEach((r) => {
      const key = `${r.session}|${r.semester}`;
      if (!map.has(key)) map.set(key, { key, session: r.session, semester: r.semester, level: r.level, rows: [] });
      map.get(key).rows.push(r);
    });
    return [...map.values()];
  }, [rows]);

  const [key, setKey] = useState(semesters.some((s) => s.key === currentKey) ? currentKey : semesters[0]?.key);
  const selected = semesters.find((s) => s.key === key) ?? semesters[0];

  // Take a picture of the form and put it on an A4 PDF page
  async function downloadPdf() {
    setBusy(true);
    setError("");
    try {
      const [{ toPng }, { jsPDF }] = await Promise.all([import("html-to-image"), import("jspdf")]);
      const png = await toPng(slipRef.current, { pixelRatio: 2.5, cacheBust: true, backgroundColor: "#ffffff" });

      const el = slipRef.current;
      const ratio = el.offsetHeight / el.offsetWidth;

      const pdf = new jsPDF({ unit: "mm", format: "a4" });
      let w = 190;
      let h = w * ratio;
      if (h > 277) {
        h = 277;
        w = h / ratio;
      }
      pdf.addImage(png, "PNG", (210 - w) / 2, 10, w, h);
      pdf.save(
        `Course-Form-${student.matricNo.replace(/\//g, "-")}-${selected.session.replace("/", "-")}-${selected.semester.toLowerCase()}.pdf`
      );
    } catch (e) {
      console.error(e);
      setError("Could not create the PDF. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!selected) {
    return (
      <p className="rounded-2xl bg-white px-6 py-14 text-center text-slate-500 shadow-sm ring-1 ring-black/5">
        You have not registered any courses yet.
      </p>
    );
  }

  return (
    <div className="min-w-0 max-w-full space-y-4 overflow-x-clip sm:space-y-6">
      <Toolbar semesters={semesters} selected={selected} onSelect={setKey} onDownload={downloadPdf} busy={busy} />

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200" role="alert">
          {error}
        </p>
      )}

      <SummaryTiles rows={selected.rows} />
      <ApprovalSteps rows={selected.rows} />
      <CoursesCard rows={selected.rows} />

      {/* the form that becomes the PDF, kept off-screen */}
      <div aria-hidden="true" className="pointer-events-none fixed -left-[10000px] top-0">
        <FormSlip innerRef={slipRef} student={student} selected={selected} rows={selected.rows} generatedAt={generatedAt} />
      </div>
    </div>
  );
}