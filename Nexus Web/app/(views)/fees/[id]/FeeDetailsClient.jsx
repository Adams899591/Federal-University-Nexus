"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { ArrowLeft, Download, LoaderCircle } from "lucide-react";

/* ------------------------------- constants -------------------------------- */
const SLIP_WIDTH = 794; // A4 width at 96dpi

const STATUS = {
  PAID: { label: "Paid", stamp: "PAID", color: "#0a5c2e", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  PART: { label: "Part Payment", stamp: "PART PAYMENT", color: "#b7791f", cls: "bg-amber-50 text-amber-700 ring-amber-200" },
  UNPAID: { label: "Unpaid", stamp: "UNPAID", color: "#c53030", cls: "bg-red-50 text-red-700 ring-red-200" },
};

/* --------------------------------- helpers -------------------------------- */
const naira = (n) =>
  "₦" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const semesterLabel = (s) => (s === "FIRST" ? "1st Semester" : "2nd Semester");

const fmtDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    : "—";

// The fee items that make up the total
const feeItems = (fee) => [
  ["Tuition & Registration Fees", fee.tuition],
  ["ICT & Technology Levy", fee.ictLevy],
  ["Departmental & Faculty Dues", fee.deptDues],
  ["Library & Identity Fees", fee.libraryFees],
];

// Everything a scanner reads from the QR code
function buildQrValue(student, fee) {
  return [
    "FUDMA FEE RECEIPT",
    `Name: ${student.name}`,
    `Matric No: ${student.matricNo}`,
    `Session: ${fee.session}`,
    `Semester: ${semesterLabel(fee.semester)}`,
    `Reference: ${fee.reference ?? "N/A"}`,
    `Total Fee: ${naira(fee.totalFee)}`,
    `Amount Paid: ${naira(fee.amountPaid)}`,
    `Balance: ${naira(fee.balance)}`,
    `Status: ${STATUS[fee.status]?.label ?? fee.status}`,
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
function Toolbar({ fee, onDownload, busy }) {
  const hasPayment = fee.amountPaid > 0;
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <Link
          href="/fees"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-[#0a5c2e]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to fees
        </Link>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0a5c2e] sm:text-3xl">
          {fee.session} • {semesterLabel(fee.semester)}
        </h2>
        <p className="text-slate-600">{fee.level} Level Fee Breakdown</p>
      </div>

      <button
        type="button"
        onClick={onDownload}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-xl bg-[#0a5c2e] px-5 py-3 text-[15px] font-semibold text-white shadow-sm transition hover:bg-[#084d26] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
        {busy ? "Preparing..." : hasPayment ? "Download Receipt" : "Download Fee Invoice"}
      </button>
    </div>
  );
}

/* ------------------------------ summary tiles ------------------------------ */
function SummaryTiles({ fee }) {
  const st = STATUS[fee.status] ?? STATUS.UNPAID;
  const tiles = [
    ["Total Fee", naira(fee.totalFee), "text-slate-900"],
    ["Amount Paid", naira(fee.amountPaid), "text-[#0a5c2e]"],
    ["Balance", naira(fee.balance), fee.balance > 0 ? "text-red-600" : "text-slate-900"],
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-4">
      {tiles.map(([label, value, color]) => (
        <div key={label} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
          <p className="text-sm font-semibold text-slate-500">{label}</p>
          <p className={`mt-2 text-xl font-extrabold sm:text-2xl ${color}`}>{value}</p>
        </div>
      ))}
      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <p className="text-sm font-semibold text-slate-500">Status</p>
        <span className={`mt-2.5 inline-flex rounded-full px-3 py-1 text-sm font-bold ring-1 ${st.cls}`}>
          {st.label}
        </span>
      </div>
    </div>
  );
}

/* ------------------------------ slip: pieces ------------------------------- */
function SlipHeader({ fee }) {
  const hasPayment = fee.amountPaid > 0;
  return (
    <div>
      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/logo.jpg" alt="FUDMA logo" className="h-16 w-16 rounded-full object-contain" />
        <div>
          <p className="text-2xl font-extrabold tracking-wide text-[#0a5c2e]">FEDERAL UNIVERSITY NEXUS</p>
          <p className="text-sm font-semibold uppercase tracking-widest text-[#a8812f]">
            Bursary Unit • {hasPayment ? "Payment Receipt" : "Fee Invoice"}
          </p>
        </div>
      </div>
      <div className="mt-4 h-1.5 rounded-full bg-gradient-to-r from-[#0a5c2e] via-[#c9a867] to-[#0a5c2e]" />
    </div>
  );
}

function TitleRow({ fee }) {
  const st = STATUS[fee.status] ?? STATUS.UNPAID;
  const hasPayment = fee.amountPaid > 0;
  return (
    <div className="mt-5 flex items-center justify-between gap-6">
      <div className="text-[13px] text-slate-600">
        <p className="text-xl font-extrabold uppercase tracking-wide text-slate-900">
          {hasPayment ? "Payment Receipt" : "Fee Invoice"}
        </p>
        <p className="mt-1">
          {hasPayment ? "Receipt No" : "Reference"}:{" "}
          <span className="font-bold text-slate-900">{fee.reference ?? "—"}</span>
        </p>
        <p>
          Date Paid: <span className="font-bold text-slate-900">{fmtDate(fee.paidAt)}</span>
        </p>
      </div>

      {/* status stamp */}
      <div
        className="rounded-lg px-5 py-1.5 text-2xl font-extrabold tracking-widest"
        style={{ color: st.color, border: `4px solid ${st.color}`, transform: "rotate(-8deg)", opacity: 0.85 }}
      >
        {st.stamp}
      </div>
    </div>
  );
}

function InfoGrid({ student, fee }) {
  const items = [
    ["Name", student.name],
    ["Matric No", student.matricNo],
    ["Programme", student.programme],
    ["Department", student.department],
    ["Faculty", student.faculty],
    ["Level", `${fee.level}L`],
    ["Session", fee.session],
    ["Semester", semesterLabel(fee.semester)],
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

function BreakdownTable({ fee }) {
  const items = feeItems(fee);
  return (
    <table className="mt-5 w-full border-collapse text-[13px]">
      <thead>
        <tr className="bg-[#0a5c2e] text-white">
          <th className="w-14 px-3 py-2.5 text-center font-bold">S/N</th>
          <th className="px-3 py-2.5 text-left font-bold">Description</th>
          <th className="w-48 px-3 py-2.5 text-right font-bold">Amount</th>
        </tr>
      </thead>
      <tbody>
        {items.map(([label, amount], i) => (
          <tr key={label} className={i % 2 ? "bg-[#f7faf8]" : "bg-white"}>
            <td className="px-3 py-3 text-center text-slate-600">{i + 1}</td>
            <td className="px-3 py-3 text-slate-800">{label}</td>
            <td className="px-3 py-3 text-right font-semibold text-slate-900">{naira(amount)}</td>
          </tr>
        ))}
        <tr className="border-t-2 border-[#c9a867] bg-[#f3f8f5]">
          <td colSpan={2} className="px-3 py-3 text-right text-sm font-extrabold uppercase tracking-wide text-slate-700">
            Total Fee
          </td>
          <td className="px-3 py-3 text-right text-base font-extrabold text-slate-900">{naira(fee.totalFee)}</td>
        </tr>
      </tbody>
    </table>
  );
}

function PaymentSummary({ fee }) {
  const rows = [
    ["Total Fee", naira(fee.totalFee), "text-slate-900"],
    ["Amount Paid", naira(fee.amountPaid), "text-[#0a5c2e]"],
    ["Balance", naira(fee.balance), fee.balance > 0 ? "text-red-600" : "text-slate-900"],
  ];
  return (
    <div className="mt-5 grid grid-cols-3 gap-3">
      {rows.map(([label, value, color]) => (
        <div key={label} className="rounded-xl bg-[#f3f8f5] px-4 py-3 text-center">
          <p className="text-[11px] font-semibold text-slate-500">{label}</p>
          <p className={`mt-0.5 text-lg font-extrabold ${color}`}>{value}</p>
        </div>
      ))}
    </div>
  );
}

function SlipFooter({ student, fee, generatedAt }) {
  return (
    <div className="mt-6 flex items-end justify-between gap-6 border-t-2 border-[#c9a867] pt-4">
      <div className="text-[11px] leading-relaxed text-slate-600">
        <p className="font-bold text-slate-800">Note</p>
        <p>This document is computer generated and valid without a signature.</p>
        <p>Scan the QR code to read the payment details.</p>
        <p className="mt-2">Generated on {fmtDate(generatedAt)}</p>
        <p className="italic text-[#a8812f]">Integrity &amp; Service</p>
      </div>

      <div className="text-center">
        <div className="rounded-lg border border-slate-200 bg-white p-1.5">
          <QRCodeSVG value={buildQrValue(student, fee)} size={88} level="M" bgColor="#ffffff" fgColor="#0f1a14" />
        </div>
        <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Scan to verify</p>
      </div>
    </div>
  );
}

/* ------------------------------ the receipt slip --------------------------- */
function ReceiptSlip({ innerRef, student, fee, generatedAt }) {
  return (
    <div
      ref={innerRef}
      className="bg-white p-10 text-slate-900 shadow-lg ring-1 ring-black/10"
      style={{ width: SLIP_WIDTH }}
    >
      <SlipHeader fee={fee} />
      <TitleRow fee={fee} />
      <InfoGrid student={student} fee={fee} />
      <BreakdownTable fee={fee} />
      <PaymentSummary fee={fee} />
      <SlipFooter student={student} fee={fee} generatedAt={generatedAt} />
    </div>
  );
}

/* ---------------------------------- page ----------------------------------- */
export default function FeeDetailClient({ student, fee, generatedAt }) {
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
        h = 277;
        w = h / ratio;
      }
      pdf.addImage(png, "PNG", (210 - w) / 2, 10, w, h);

      const kind = fee.amountPaid > 0 ? "Receipt" : "Invoice";
      pdf.save(
        `${kind}-${student.matricNo.replace(/\//g, "-")}-${fee.session.replace("/", "-")}-${fee.semester.toLowerCase()}.pdf`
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
      <Toolbar fee={fee} onDownload={downloadPdf} busy={busy} />
      <SummaryTiles fee={fee} />

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200" role="alert">
          {error}
        </p>
      )}

      <section className="rounded-2xl bg-[#e4ece7] p-3 sm:p-6">
        <FitToWidth width={SLIP_WIDTH}>
          <ReceiptSlip innerRef={slipRef} student={student} fee={fee} generatedAt={generatedAt} />
        </FitToWidth>
      </section>
    </div>
  );
}