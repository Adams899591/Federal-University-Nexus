"use client";

import { useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2, ClipboardCheck, Download, Loader2, ShieldCheck, Wallet, XCircle } from "lucide-react";

/* --------------------------------- helpers -------------------------------- */
const naira = (n) => `₦${Number(n).toLocaleString("en-NG")}`;
const semesterLabel = (s) => (s === "FIRST" ? "First Semester" : "Second Semester");
const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// the three requirements, worked out from the data
function buildChecks(d) {
  const feePaid = d.fee?.status === "PAID";
  return [
    {
      key: "fees",
      icon: Wallet,
      title: "School Fees",
      ok: feePaid,
      detail: !d.fee
        ? "No fee record found for this semester."
        : feePaid
        ? "Fully paid for this semester."
        : `Outstanding balance of ${naira(d.fee.balance)}.`,
    },
    {
      key: "units",
      icon: ClipboardCheck,
      title: "Course Registration",
      ok: d.units >= d.minUnits,
      detail: `${d.units} units registered (minimum ${d.minUnits}).`,
    },
    {
      key: "approval",
      icon: ShieldCheck,
      title: "Registration Approval",
      ok: d.approved,
      detail: d.approved
        ? "Approved by Exam Officer, HOD and Dean."
        : "Waiting for Exam Officer, HOD and Dean approval.",
    },
  ];
}

const clearanceNo = (d) =>
  `CLR/${d.student.matricNo}/${d.session}/${d.semester === "FIRST" ? "1" : "2"}`;

/* ------------------------------- status card ------------------------------- */
function StatusCard({ d, cleared }) {
  return (
    <section
      className={`relative overflow-hidden rounded-2xl p-5 text-white shadow-md sm:p-8 ${
        cleared
          ? "bg-gradient-to-br from-[#0b6030] via-[#0a5328] to-[#063a1d]"
          : "bg-gradient-to-br from-[#9a3412] via-[#8a2f10] to-[#5f1f0a]"
      }`}
    >
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        viewBox="0 0 800 300"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path d="M0 220C150 150 300 280 460 190C600 110 700 160 800 90" stroke="#e0c280" strokeWidth="1" />
        <path d="M0 245C160 175 310 300 470 215C610 135 710 185 800 115" stroke="#e0c280" strokeWidth="1" />
      </svg>
      <div className="relative flex items-center gap-4 sm:gap-6">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 sm:h-20 sm:w-20">
          {cleared ? (
            <CheckCircle2 className="h-8 w-8 text-[#e0c280] sm:h-11 sm:w-11" strokeWidth={1.8} />
          ) : (
            <XCircle className="h-8 w-8 text-[#f5c9a8] sm:h-11 sm:w-11" strokeWidth={1.8} />
          )}
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#e0c280] sm:text-xs">
            {d.session} • {semesterLabel(d.semester)}
          </p>
          <h2 className="mt-0.5 text-2xl font-extrabold leading-tight sm:text-4xl">
            {cleared ? "Cleared for Exams" : "Not Yet Cleared"}
          </h2>
          <p className="mt-1 text-sm text-white/85 sm:text-base">
            {cleared
              ? "You have met every requirement to sit for examinations."
              : "Complete the requirements below to get your clearance slip."}
          </p>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- checklist -------------------------------- */
function Checklist({ checks }) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-6">
      <h3 className="text-base font-extrabold text-slate-900 sm:text-lg">Clearance Requirements</h3>
      <ul className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-3">
        {checks.map(({ key, icon: Icon, title, ok, detail }) => (
          <li
            key={key}
            className={`flex min-w-0 items-center gap-3 rounded-xl px-4 py-3 ring-1 ${
              ok ? "bg-[#f3f8f5] ring-[#dcefe3]" : "bg-red-50 ring-red-100"
            }`}
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                ok ? "bg-[#dcefe3] text-[#0a5c2e]" : "bg-red-100 text-red-600"
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={1.8} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900 sm:text-base">{title}</p>
              <p className="text-xs text-slate-600 sm:text-sm">{detail}</p>
            </div>
            {ok ? (
              <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
            ) : (
              <XCircle className="h-6 w-6 shrink-0 text-red-500" />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ----------------------- printable slip (captured to PDF) ------------------- */
// fixed 794px wide (A4 at 96dpi); rendered off-screen and captured
function Slip({ d, slipRef }) {
  const qr = [
    "FUDMA EXAM CLEARANCE",
    `Name: ${d.student.name}`,
    `Matric: ${d.student.matricNo}`,
    `Session: ${d.session} ${semesterLabel(d.semester)}`,
    `Clearance No: ${clearanceNo(d)}`,
    "Status: CLEARED",
  ].join("\n");

  const rows = [
    ["Full Name", d.student.name],
    ["Matric Number", d.student.matricNo],
    ["Programme", d.student.programme],
    ["Department", d.student.department],
    ["Level", `${d.student.currentLevel} Level`],
    ["Session / Semester", `${d.session} • ${semesterLabel(d.semester)}`],
  ];

  return (
    <div ref={slipRef} style={{ width: 794 }} className="bg-white p-10 text-slate-900">
      <div className="rounded-xl bg-[#0a5c2e] px-8 py-6 text-center text-white">
        <img src="/images/logo.jpg" alt="" className="mx-auto h-16 w-16 rounded-full object-cover" />
        <p className="mt-3 text-xl font-extrabold tracking-wide">FEDERAL UNIVERSITY DUTSIN-MA</p>
        <p className="mt-1 text-sm font-bold uppercase tracking-[0.25em] text-[#e0c280]">
          Examination Clearance Slip
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Clearance No: <span className="font-bold text-slate-900">{clearanceNo(d)}</span>
        </p>
        <p className="text-sm text-slate-500">
          Issued: <span className="font-bold text-slate-900">{fmtDate(d.issuedAt)}</span>
        </p>
      </div>

      <table className="mt-4 w-full border-collapse text-sm">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k} className="border-b border-slate-200">
              <td className="w-1/3 py-3 font-semibold text-slate-500">{k}</td>
              <td className="py-3 font-bold">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-6 grid grid-cols-3 gap-3">
        {["School fees paid", `${d.units} units registered`, "Registration approved"].map((t) => (
          <div key={t} className="rounded-lg bg-[#f3f8f5] px-3 py-3 text-center text-xs font-bold text-[#0a5c2e]">
            ✓ {t}
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-end justify-between">
        <div>
          <div className="inline-block -rotate-6 rounded-lg border-4 border-[#0a5c2e] px-6 py-2 text-3xl font-extrabold tracking-widest text-[#0a5c2e]">
            CLEARED
          </div>
          <p className="mt-4 max-w-sm text-xs leading-relaxed text-slate-500">
            The student named above has met all requirements and is cleared to sit for the examinations of the stated
            session and semester.
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 p-2">
          <QRCodeSVG value={qr} size={110} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ download action ----------------------------- */
function DownloadButton({ onClick, busy }) {
  return (
    <button
      onClick={onClick}
      disabled={busy}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#c9a867] px-5 py-3 text-sm font-bold text-[#073d1f] transition hover:bg-[#b8923e] disabled:opacity-60 sm:w-auto"
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
      {busy ? "Preparing PDF..." : "Download Clearance Slip"}
    </button>
  );
}

/* ---------------------------------- page ----------------------------------- */
export default function ClearanceClient({ data }) {
  const slipRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const checks = buildChecks(data);
  const cleared = checks.every((c) => c.ok);

  async function downloadPdf() {
    if (!slipRef.current) return;
    setBusy(true);
    try {
      const [{ toPng }, { jsPDF }] = await Promise.all([import("html-to-image"), import("jspdf")]);
      const img = await toPng(slipRef.current, { pixelRatio: 2.5, backgroundColor: "#ffffff" });
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const w = pdf.internal.pageSize.getWidth();
      const h = (slipRef.current.offsetHeight / slipRef.current.offsetWidth) * w;
      pdf.addImage(img, "PNG", 0, 0, w, h);
      pdf.save(`Exam-Clearance-${data.student.matricNo.replace(/\//g, "-")}.pdf`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-w-0 max-w-full space-y-4 overflow-x-clip sm:space-y-6">
      <StatusCard d={data} cleared={cleared} />
      <Checklist checks={checks} />

      {cleared && (
        <>
          <DownloadButton onClick={downloadPdf} busy={busy} />
          {/* off-screen copy used for the PDF */}
          <div className="fixed -left-[10000px] top-0" aria-hidden="true">
            <Slip d={data} slipRef={slipRef} />
          </div>
        </>
      )}
    </div>
  );
}