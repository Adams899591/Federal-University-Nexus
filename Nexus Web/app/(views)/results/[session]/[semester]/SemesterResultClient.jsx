"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { ArrowLeft, Download, LoaderCircle } from "lucide-react";

/* ------------------------------- constants -------------------------------- */
const SLIP_WIDTH = 794; // A4 width at 96dpi
const GRADING_KEY = "A 70-100 (5)  •  B 60-69 (4)  •  C 50-59 (3)  •  D 45-49 (2)  •  E 40-44 (1)  •  F 0-39 (0)";

/* --------------------------------- helpers -------------------------------- */
const semesterLabel = (s) => (s === "FIRST" ? "1st Semester" : "2nd Semester");

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// Everything a scanner reads from the QR code
function buildQrValue(student, meta, summary) {
  return [
    "NEXUS SEMESTER RESULT",
    `Name: ${student.name}`,
    `Matric No: ${student.matricNo}`,
    `Session: ${meta.session}`,
    `Semester: ${semesterLabel(meta.semester)}`,
    `Level: ${meta.level}L`,
    `TCR: ${summary.tcr}  TCE: ${summary.tce}`,
    `GPA: ${summary.gpa.toFixed(2)}  CGPA: ${summary.cgpa.toFixed(2)}`,
  ].join("\n");
}

/* ----------------------- scales the slip to fit phones ---------------------- */
// The slip is always 794px wide (so the PDF is perfect). On a smaller screen
// we shrink it visually to fit, without changing the real slip.
function FitToWidth({ width, children }) {
  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState(undefined);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const update = () => {
      const s = Math.min(1, outer.clientWidth / width);
      setScale(s);
      setHeight(inner.offsetHeight * s);
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(outer);
    ro.observe(inner);
    return () => ro.disconnect();
  }, [width]);

  return (
    <div ref={outerRef} className="w-full" style={{ height }}>
      <div ref={innerRef} style={{ width, transform: `scale(${scale})`, transformOrigin: "top left" }}>
        {children}
      </div>
    </div>
  );
}

/* --------------------------------- toolbar --------------------------------- */
function Toolbar({ meta, onDownload, busy }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <Link
          href="/results"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-[#0a5c2e]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to results
        </Link>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0a5c2e] sm:text-3xl">
          {meta.session} • {semesterLabel(meta.semester)}
        </h2>
        <p className="text-slate-600">{meta.level} Level Result</p>
      </div>

      <button
        type="button"
        onClick={onDownload}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-xl bg-[#0a5c2e] px-5 py-3 text-[15px] font-semibold text-white shadow-sm transition hover:bg-[#084d26] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
        {busy ? "Preparing..." : "Download Result PDF"}
      </button>
    </div>
  );
}

/* ------------------------------ slip: pieces ------------------------------- */
function SlipHeader() {
  return (
    <div>
      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/logo.jpg" alt="NEXUS logo" className="h-16 w-16 rounded-full object-contain" />
        <div>
          <p className="text-2xl font-extrabold tracking-wide text-[#0a5c2e]">FEDERAL UNIVERSITY NEXUS</p>
          <p className="text-sm font-semibold uppercase tracking-widest text-[#a8812f]">
            Office of the Registrar • Semester Result Slip
          </p>
        </div>
      </div>
      <div className="mt-4 h-1.5 rounded-full bg-gradient-to-r from-[#0a5c2e] via-[#c9a867] to-[#0a5c2e]" />
    </div>
  );
}

function InfoGrid({ student, meta }) {
  const items = [
    ["Name", student.name],
    ["Matric No", student.matricNo],
    ["Programme", student.programme],
    ["Department", student.department],
    ["Faculty", student.faculty],
    ["Level", `${meta.level}L`],
    ["Session", meta.session],
    ["Semester", semesterLabel(meta.semester)],
  ];
  return (
    <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-2 rounded-xl bg-[#f3f8f5] px-5 py-4 text-[13px]">
      {items.map(([label, value]) => (
        <p key={label} className="text-slate-600">
          <span className="inline-block w-24 font-semibold text-slate-500">{label}:</span>
          <span className="font-bold text-slate-900">{value}</span>
        </p>
      ))}
    </div>
  );
}

function CourseTable({ courses }) {
  const heads = ["S/N", "Code", "Course Title", "Units", "CA1", "CA2", "CA3", "CA4", "Exam", "Total", "Grade", "GP"];
  return (
    <table className="mt-5 w-full border-collapse text-[12.5px]">
      <thead>
        <tr className="bg-[#0a5c2e] text-white">
          {heads.map((h, i) => (
            <th key={h} className={`px-2 py-2.5 font-bold ${i === 2 ? "text-left" : "text-center"}`}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {courses.map((c, i) => (
          <tr key={c.id} className={i % 2 ? "bg-[#f7faf8]" : "bg-white"}>
            <td className="px-2 py-2.5 text-center text-slate-600">{i + 1}</td>
            <td className="whitespace-nowrap px-2 py-2.5 text-center font-bold text-slate-900">{c.code}</td>
            <td className="px-2 py-2.5 text-left text-slate-800">{c.title}</td>
            <td className="px-2 py-2.5 text-center">{c.units}</td>
            <td className="px-2 py-2.5 text-center">{c.ca1}</td>
            <td className="px-2 py-2.5 text-center">{c.ca2}</td>
            <td className="px-2 py-2.5 text-center">{c.ca3}</td>
            <td className="px-2 py-2.5 text-center">{c.ca4}</td>
            <td className="px-2 py-2.5 text-center">{c.exam}</td>
            <td className="px-2 py-2.5 text-center font-bold text-slate-900">{c.total}</td>
            <td
              className={`px-2 py-2.5 text-center font-extrabold ${
                c.grade === "F" ? "text-red-600" : "text-[#0a5c2e]"
              }`}
            >
              {c.grade}
            </td>
            <td className="px-2 py-2.5 text-center">{c.gradePoint}</td>
          </tr>
        ))}
        {courses.length === 0 && (
          <tr>
            <td colSpan={heads.length} className="px-2 py-8 text-center text-slate-500">
              No course results found for this semester.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

function SummaryBoxes({ summary }) {
  const boxes = [
    ["TCR", summary.tcr],
    ["TCE", summary.tce],
    ["TGP", summary.tgp.toFixed(2)],
    ["LCGPA", summary.lcgpa !== null ? summary.lcgpa.toFixed(2) : "—"],
    ["GPA", summary.gpa.toFixed(2)],
    ["CGPA", summary.cgpa.toFixed(2)],
  ];
  return (
    <div className="mt-5 grid grid-cols-6 gap-3">
      {boxes.map(([label, value]) => {
        const highlight = label === "GPA" || label === "CGPA";
        return (
          <div
            key={label}
            className={`rounded-xl px-3 py-3 text-center ${
              highlight ? "bg-[#0a5c2e] text-white" : "bg-[#f3f8f5] text-slate-900"
            }`}
          >
            <p className={`text-[11px] font-semibold ${highlight ? "text-white/75" : "text-slate-500"}`}>{label}</p>
            <p className="mt-0.5 text-xl font-extrabold">{value}</p>
          </div>
        );
      })}
    </div>
  );
}

function SlipFooter({ student, meta, summary }) {
  return (
    <div className="mt-6 flex items-end justify-between gap-6 border-t-2 border-[#c9a867] pt-4">
      <div className="text-[11px] leading-relaxed text-slate-600">
        <p className="font-bold text-slate-800">Grading key</p>
        <p>{GRADING_KEY}</p>
        <p className="mt-2">Generated on {fmtDate(meta.generatedAt)}</p>
        <p className="italic text-[#a8812f]">Integrity &amp; Service</p>
      </div>

      <div className="text-center">
        <div className="rounded-lg border border-slate-200 bg-white p-1.5">
          <QRCodeSVG
            value={buildQrValue(student, meta, summary)}
            size={88}
            level="M"
            bgColor="#ffffff"
            fgColor="#0f1a14"
          />
        </div>
        <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Scan to verify</p>
      </div>
    </div>
  );
}

/* ------------------------------ the result slip ---------------------------- */
function ResultSlip({ innerRef, student, meta, summary, courses }) {
  return (
    <div
      ref={innerRef}
      className="bg-white p-10 text-slate-900 shadow-lg ring-1 ring-black/10"
      style={{ width: SLIP_WIDTH }}
    >
      <SlipHeader />
      <InfoGrid student={student} meta={meta} />
      <CourseTable courses={courses} />
      <SummaryBoxes summary={summary} />
      <SlipFooter student={student} meta={meta} summary={summary} />
    </div>
  );
}

/* ---------------------------------- page ----------------------------------- */
export default function SemesterResultClient({ student, meta, summary, courses }) {
  const slipRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Take a picture of the slip and put it on an A4 PDF page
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
        // very long slip: shrink so it still fits one page
        h = 277;
        w = h / ratio;
      }
      pdf.addImage(png, "PNG", (210 - w) / 2, 10, w, h);
      pdf.save(
        `Result-${student.matricNo.replace(/\//g, "-")}-${meta.session.replace("/", "-")}-${meta.semester.toLowerCase()}.pdf`
      );
    } catch (e) {
      console.error(e);
      setError("Could not create the PDF. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <Toolbar meta={meta} onDownload={downloadPdf} busy={busy} />

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200" role="alert">
          {error}
        </p>
      )}

      <section className="rounded-2xl bg-[#e4ece7] p-3 sm:p-6">
        <FitToWidth width={SLIP_WIDTH}>
          <ResultSlip innerRef={slipRef} student={student} meta={meta} summary={summary} courses={courses} />
        </FitToWidth>
      </section>
    </div>
  );
}