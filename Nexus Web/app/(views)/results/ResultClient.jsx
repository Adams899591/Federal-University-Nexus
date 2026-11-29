"use client";

import Link from "next/link";
import { Printer, ChevronRight } from "lucide-react";

/* ------------------------------- constants -------------------------------- */
// Print: only the results table is printed, not the menu or header
const PRINT_CSS = `
  @media print {
    body * { visibility: hidden !important; }
    #results-print, #results-print * { visibility: visible !important; }
    #results-print {
      position: absolute; left: 0; top: 0; width: 100%;
      -webkit-print-color-adjust: exact; print-color-adjust: exact;
    }
    .no-print { display: none !important; }
    .mobile-cards { display: none !important; }
    .desktop-table { display: block !important; }
  }
`;

/* --------------------------------- helpers -------------------------------- */
const semesterLabel = (s) => (s === "FIRST" ? "1st Semester" : "2nd Semester");

// "2024/2025" + "FIRST"  ->  "/results/2024-2025/first"
const detailHref = (session, semester) =>
  `/results/${session.replace("/", "-")}/${semester.toLowerCase()}`;

// 5-point scale degree classes
function degreeClass(cgpa) {
  if (cgpa >= 4.5) return "FIRST CLASS";
  if (cgpa >= 3.5) return "SECOND CLASS UPPER";
  if (cgpa >= 2.4) return "SECOND CLASS LOWER";
  if (cgpa >= 1.5) return "THIRD CLASS";
  return "PASS";
}

/* ------------------------------ small pieces ------------------------------ */
function ViewButton({ href }) {
  return (
    <Link
      href={href}
      className="no-print inline-flex items-center gap-1 rounded-lg border border-[#c9a867] bg-[#faf3e3] px-3.5 py-1.5 text-sm font-semibold text-[#8a6a22] transition hover:bg-[#f3e6c4]"
    >
      View <ChevronRight className="h-4 w-4" />
    </Link>
  );
}

function PageHeader({ onPrint, disabled }) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-7">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-[#0a5c2e] sm:text-3xl">
          Senate Approved Results
        </h2>
        <p className="mt-1 text-slate-600">Official summary of your academic performance per semester</p>
      </div>
      <button
        type="button"
        onClick={onPrint}
        disabled={disabled}
        className="no-print inline-flex items-center gap-2 rounded-xl bg-[#0a5c2e] px-5 py-3 text-[15px] font-semibold text-white shadow-sm transition hover:bg-[#084d26] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Printer className="h-5 w-5" />
        Print Summary
      </button>
    </section>
  );
}

/* ----------------------------- desktop table ------------------------------ */
function ResultsTable({ rows }) {
  const heads = ["S/N", "Session", "Semester", "Level", "TCR", "TCE", "TGP", "LCGPA", "GPA", "CGPA", "Action"];
  return (
    <div className="desktop-table hidden md:block">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
            {heads.map((h) => (
              <th key={h} className={`px-4 py-4 font-bold ${h === "Action" ? "text-right" : ""}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id} className="border-b border-slate-100 transition hover:bg-slate-50/70">
              <td className="px-4 py-4 text-slate-700">{i + 1}</td>
              <td className="px-4 py-4 font-bold text-slate-900">{r.session}</td>
              <td className="px-4 py-4 text-slate-700">{semesterLabel(r.semester)}</td>
              <td className="px-4 py-4 text-slate-700">{r.level}</td>
              <td className="px-4 py-4 font-bold text-slate-900">{r.tcr}</td>
              <td className="px-4 py-4 font-bold text-slate-900">{r.tce}</td>
              <td className="px-4 py-4 font-bold text-slate-900">{r.tgp.toFixed(2)}</td>
              <td className="px-4 py-4 font-bold text-slate-900">{r.lcgpa !== null ? r.lcgpa.toFixed(2) : "—"}</td>
              <td className="px-4 py-4 font-bold text-[#b8923e]">{r.gpa.toFixed(2)}</td>
              <td className="px-4 py-4 font-bold text-slate-900">{r.cgpa.toFixed(2)}</td>
              <td className="px-4 py-4 text-right">
                <ViewButton href={detailHref(r.session, r.semester)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ------------------------------ mobile cards ------------------------------ */
function ResultsCards({ rows }) {
  return (
    <ul className="mobile-cards space-y-3 p-3 md:hidden">
      {rows.map((r) => (
        <li key={r.id} className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-100">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-extrabold text-slate-900">{r.session}</p>
              <p className="text-sm text-slate-600">
                {semesterLabel(r.semester)} • {r.level}L
              </p>
            </div>
            <ViewButton href={detailHref(r.session, r.semester)} />
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {[
              ["TCR", r.tcr],
              ["TCE", r.tce],
              ["TGP", r.tgp.toFixed(2)],
              ["LCGPA", r.lcgpa !== null ? r.lcgpa.toFixed(2) : "—"],
              ["GPA", r.gpa.toFixed(2)],
              ["CGPA", r.cgpa.toFixed(2)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg bg-white px-2 py-2 ring-1 ring-slate-100">
                <p className="text-[11px] font-semibold text-slate-500">{label}</p>
                <p className={`text-base font-extrabold ${label === "GPA" ? "text-[#b8923e]" : "text-slate-900"}`}>
                  {value}
                </p>
              </div>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------- table footer ------------------------------ */
function SummaryFooter({ count, cgpa }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-4">
      <p className="text-sm font-semibold text-slate-500">Showing {count} records</p>
      <div className="flex flex-wrap items-center gap-4 rounded-xl bg-white px-4 py-2.5 ring-1 ring-slate-200">
        <p className="text-sm text-slate-600">
          Degree Class: <span className="font-bold text-[#a8812f]">{degreeClass(cgpa)}</span>
        </p>
        <span className="hidden h-6 w-px bg-slate-200 sm:block" />
        <p className="text-sm text-slate-600">
          Current CGPA: <span className="text-xl font-extrabold text-slate-900">{cgpa.toFixed(2)}</span>
        </p>
      </div>
    </div>
  );
}

/* ---------------------------------- page ----------------------------------- */
export default function ResultsClient({ student, rows }) {
  const latest = rows[rows.length - 1];

  return (
    <div className="space-y-6">
      <style>{PRINT_CSS}</style>

      <div id="results-print" className="space-y-6">
        <PageHeader onPrint={() => window.print()} disabled={rows.length === 0} />

        <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
          {rows.length === 0 ? (
            <p className="px-6 py-14 text-center text-slate-500">
              No approved results yet. They will appear here once the Senate releases them.
            </p>
          ) : (
            <>
              <ResultsTable rows={rows} />
              <ResultsCards rows={rows} />
              <SummaryFooter count={rows.length} cgpa={latest.cgpa} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}