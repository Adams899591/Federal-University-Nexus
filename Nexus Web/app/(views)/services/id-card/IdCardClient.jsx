"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import Barcode from "react-barcode";
import { Download, Printer, CircleCheck, LoaderCircle, Star } from "lucide-react";

/* ------------------------------- constants -------------------------------- */
const EMERGENCY_PHONE = "+234 (0) 803 123 4567";
const SERIF = "Georgia, 'Times New Roman', serif";
const SIGNATURE_FONT = "'Brush Script MT', 'Segoe Script', 'Lucida Handwriting', cursive";

// Print: only the two cards are printed, not the menu or header
const PAGE_CSS = `
  .barcode-fit svg { width: 100%; height: 100%; display: block; }
  @media print {
    body * { visibility: hidden !important; }
    #print-area, #print-area * { visibility: visible !important; }
    #print-area {
      position: absolute; left: 0; top: 0; display: block !important;
      -webkit-print-color-adjust: exact; print-color-adjust: exact;
    }
    #print-area .id-wrap { width: 100mm !important; margin: 0 0 8mm 0 !important; }
    @page { margin: 12mm; }
  }
`;

/* --------------------------------- helpers -------------------------------- */
const fmtExpiry = (iso) =>
  new Date(iso)
    .toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })
    .toUpperCase();

const barcodeValue = (barcode) => barcode.replace(/\s/g, "");

// Everything a scanner reads from the QR code
function buildQrValue(student, card) {
  return [
    "FEDERAL UNIVERSITY NEXUS - STUDENT ID",
    `Name: ${student.name}`,
    `Matric No: ${student.matricNo}`,
    `Card No: ${card.cardNo}`,
    `Security Code: ${card.securityCode}`,
    `Status: ${card.status}`,
    `Expires: ${fmtExpiry(card.expiryDate)}`,
  ].join("\n");
}

/* ------------------------------ small pieces ------------------------------ */
// Every size inside a card uses "cqw" (1% of the card width), so the card
// scales perfectly on any screen and in the PDF.
function CardShell({ innerRef, children }) {
  return (
    <div ref={innerRef} className="id-wrap w-full" style={{ containerType: "inline-size" }}>
      <div
        className="relative aspect-[1.586] w-full overflow-hidden bg-white"
        style={{
          borderRadius: "3cqw",
          boxShadow: "0 0 0 1px rgba(0,0,0,0.08)",
        }}
      >
        {children}
      </div>
    </div>
  );
}

function BarcodeBox({ value, className = "", style }) {
  return (
    <div className={`barcode-fit ${className}`} style={style}>
      <Barcode
        value={value}
        format="CODE128"
        renderer="svg"
        displayValue={false}
        margin={0}
        width={1.6}
        height={40}
        background="transparent"
        lineColor="#111111"
      />
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <p className="text-slate-700" style={{ fontSize: "3.2cqw", lineHeight: "4.4cqw" }}>
      {label}: <span className="font-bold text-slate-900">{value}</span>
    </p>
  );
}

/* -------------------------------- card front ------------------------------- */
function FrontCard({ innerRef, student, card, session }) {
  return (
    <CardShell innerRef={innerRef}>
      {/* green header with gold wave */}
      <svg
        className="absolute left-0 top-0 w-full"
        style={{ height: "31cqw" }}
        viewBox="0 0 466 146"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="goldFront" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#b8923e" />
            <stop offset="0.55" stopColor="#e6cf9a" />
            <stop offset="1" stopColor="#b8923e" />
          </linearGradient>
          <linearGradient id="greenFront" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#0d6b36" />
            <stop offset="1" stopColor="#074021" />
          </linearGradient>
        </defs>
        <path
          d="M0 98C80 114 190 100 270 78C340 58 405 62 466 76V108C412 94 346 92 282 108C192 132 84 138 0 120Z"
          fill="url(#goldFront)"
        />
        <path d="M0 0H466V76C405 62 340 58 270 78C190 100 80 114 0 98Z" fill="url(#greenFront)" />
        <path d="M0 0H215C165 30 92 48 0 56Z" fill="#073d1f" opacity="0.55" />
      </svg>

      {/* logo + university name */}
      <div
        className="absolute flex items-center"
        style={{ left: "3.6cqw", top: "3.4cqw", gap: "2.6cqw" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/logo.jpg"
          alt="NEXUS logo"
          className="rounded-full bg-white object-contain"
          style={{ width: "11.5cqw", height: "11.5cqw", padding: "0.4cqw" }}
        />
        <div className="text-white">
          <p className="font-extrabold tracking-wide" style={{ fontSize: "4.1cqw", lineHeight: "5cqw" }}>
            FEDERAL UNIVERSITY NEXUS
          </p>
          <p className="text-white/85" style={{ fontSize: "2.7cqw", lineHeight: "3.4cqw" }}>
            STUDENT IDENTITY CARD
          </p>
        </div>
      </div>

      {/* photo */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/profile.jpg"
        alt={student.name}
        className="absolute rounded-full bg-slate-200 object-cover"
        style={{
          left: "4.5cqw",
          top: "21.5cqw",
          width: "25cqw",
          height: "25cqw",
          border: "0.9cqw solid #c9a867",
          boxShadow: "0 1cqw 2cqw rgba(0,0,0,0.18)",
        }}
      />

      {/* details */}
      <div className="absolute" style={{ left: "34.5cqw", top: "24.5cqw", right: "3cqw" }}>
        <p
          className="font-extrabold uppercase text-slate-900"
          style={{ fontSize: "5.4cqw", lineHeight: "6.6cqw", letterSpacing: "0.01em" }}
        >
          {student.name}
        </p>
        <div style={{ marginTop: "0.6cqw" }}>
          <InfoRow label="Matric No" value={student.matricNo} />
          <InfoRow label="Department" value={student.department} />
          <InfoRow label="Level" value={`${student.level}L`} />
          <InfoRow label="Session" value={session} />
        </div>
        <span
          className="inline-flex items-center font-bold uppercase text-white"
          style={{
            marginTop: "1.6cqw",
            gap: "1cqw",
            fontSize: "2.4cqw",
            padding: "0.9cqw 2.4cqw",
            borderRadius: "999px",
            background: "linear-gradient(90deg, #b8923e, #d6b46a)",
          }}
        >
          <Star className="fill-current" style={{ width: "2.5cqw", height: "2.5cqw" }} />
          {card.status === "VERIFIED" ? "Verified Student" : card.status}
        </span>
      </div>

      {/* footer bar */}
      <div
        className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-[#0a5c2e] text-white"
        style={{ height: "7.6cqw", padding: "0 3.6cqw", borderTop: "0.7cqw solid #c9a867" }}
      >
        <p style={{ fontSize: "2.6cqw" }}>
          EXPIRY DATE: <span className="font-bold">{fmtExpiry(card.expiryDate)}</span>
        </p>
        <div
          className="rounded bg-white"
          style={{ width: "18cqw", height: "4.6cqw", padding: "0.7cqw 1cqw" }}
        >
          <BarcodeBox value={barcodeValue(card.barcode)} style={{ width: "100%", height: "100%" }} />
        </div>
      </div>
    </CardShell>
  );
}

/* -------------------------------- card back -------------------------------- */
function BackCard({ innerRef, student, card }) {
  return (
    <CardShell innerRef={innerRef}>
      {/* header */}
      <div
        className="absolute inset-x-0 top-0 text-center text-white"
        style={{
          height: "12.4cqw",
          paddingTop: "2cqw",
          background: "linear-gradient(180deg, #0d6b36, #084d26)",
          borderBottom: "0.8cqw solid #c9a867",
        }}
      >
        <p className="font-extrabold tracking-wide" style={{ fontSize: "4.1cqw", lineHeight: "5cqw" }}>
          FEDERAL UNIVERSITY NEXUS
        </p>
        <p className="text-white/80" style={{ fontSize: "2.5cqw", lineHeight: "3.2cqw" }}>
          TERMS &amp; CONDITIONS • NOTICE
        </p>
      </div>

      {/* notice text */}
      <div
        className="absolute text-slate-900"
        style={{ left: "4.5cqw", top: "16cqw", width: "56cqw", fontSize: "2.5cqw", lineHeight: "3.4cqw" }}
      >
        <p className="font-bold">Emergency Contact:</p>
        <p>{EMERGENCY_PHONE}</p>
        <p className="font-bold" style={{ marginTop: "1.6cqw" }}>
          University Security Notice:
        </p>
        <p className="text-slate-700">
          This card is the property of Federal University NEXUS. If found, please return to the
          Student Affairs Division or nearest police station.
        </p>
        <p
          className="font-semibold italic text-[#b8923e]"
          style={{ marginTop: "2cqw", fontSize: "3.4cqw", lineHeight: "4cqw", fontFamily: SERIF }}
        >
          Integrity &amp; Service
        </p>
      </div>

      {/* signature */}
      <div className="absolute" style={{ left: "4.5cqw", bottom: "10.4cqw", width: "25cqw" }}>
        <p
          className="text-slate-800"
          style={{ fontSize: "4.6cqw", lineHeight: "5cqw", fontFamily: SIGNATURE_FONT }}
        >
          Registrar
        </p>
        <div style={{ borderTop: "0.25cqw solid #444", marginTop: "0.4cqw", paddingTop: "0.6cqw" }}>
          <p className="text-slate-700" style={{ fontSize: "2.2cqw" }}>
            Authorized Signature
          </p>
        </div>
      </div>

      {/* QR code */}
      <div
        className="absolute bg-white"
        style={{
          right: "4cqw",
          top: "16cqw",
          width: "21cqw",
          height: "21cqw",
          padding: "1.5cqw",
          borderRadius: "1.8cqw",
          border: "0.3cqw solid #d3d9d5",
          boxShadow: "0 0.6cqw 1.6cqw rgba(0,0,0,0.08)",
        }}
      >
        <QRCodeSVG
          value={buildQrValue(student, card)}
          size={160}
          level="M"
          bgColor="#ffffff"
          fgColor="#0f1a14"
          style={{ width: "100%", height: "100%", display: "block" }}
        />
      </div>

      {/* barcode + number + badge */}
      <BarcodeBox
        value={barcodeValue(card.barcode)}
        className="absolute"
        style={{ right: "4cqw", top: "39.2cqw", width: "21cqw", height: "5cqw" }}
      />
      <p
        className="absolute text-center text-slate-700"
        style={{ right: "4cqw", top: "44.6cqw", width: "21cqw", fontSize: "1.9cqw", letterSpacing: "0.06em" }}
      >
        {card.barcode}
      </p>
      <span
        className="absolute whitespace-nowrap bg-white font-bold uppercase text-slate-900"
        style={{
          right: "4cqw",
          top: "48cqw",
          fontSize: "1.6cqw",
          padding: "0.6cqw 1.2cqw",
          border: "0.25cqw solid #333",
          borderRadius: "0.5cqw",
        }}
      >
        Student Portal Verified
      </span>

      {/* footer bar */}
      <div
        className="absolute inset-x-0 bottom-0 flex items-center bg-[#0a5c2e] text-white"
        style={{ height: "7.6cqw", padding: "0 4.5cqw", borderTop: "0.7cqw solid #c9a867" }}
      >
        <p style={{ fontSize: "2.5cqw" }}>
          SECURITY CODE: <span className="font-bold">{card.securityCode}</span>
        </p>
      </div>
    </CardShell>
  );
}

/* --------------------------------- toolbar --------------------------------- */
function Toolbar({ onDownload, onPrint, busy, disabled }) {
  const base =
    "inline-flex items-center gap-2 rounded-xl bg-[#0a5c2e] px-5 py-3 text-[15px] font-semibold text-white shadow-sm transition hover:bg-[#084d26] disabled:cursor-not-allowed disabled:opacity-60";
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-sm text-slate-500">
          <Link href="/services" className="hover:text-[#0a5c2e]">
            More Services
          </Link>{" "}
          <span className="mx-1">/</span> Digital Student ID Card
        </p>
        <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-[#0a5c2e] sm:text-4xl">
          Digital Student ID Card
        </h2>
      </div>

      <div className="flex gap-3">
        <button type="button" onClick={onDownload} disabled={disabled || busy} className={base}>
          {busy ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
          {busy ? "Preparing..." : "Download ID PDF"}
        </button>
        <button type="button" onClick={onPrint} disabled={disabled} className={base}>
          <Printer className="h-5 w-5" />
          Print Card
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------- page ----------------------------------- */
export default function IdCardClient({ student, card, session }) {
  const frontRef = useRef(null);
  const backRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Download both sides as one A4 PDF
  async function downloadPdf() {
    setBusy(true);
    setError("");
    try {
      const [{ toPng }, { jsPDF }] = await Promise.all([import("html-to-image"), import("jspdf")]);
      const opts = { pixelRatio: 3, cacheBust: true };
      const front = await toPng(frontRef.current, opts);
      const back = await toPng(backRef.current, opts);

      const pdf = new jsPDF({ unit: "mm", format: "a4" });
      const w = 120;
      const h = w / 1.586;
      const x = (210 - w) / 2;

      pdf.setFontSize(15);
      pdf.text("Federal University Nexus - Student ID Card", 105, 28, { align: "center" });
      pdf.setFontSize(9);
      pdf.text("CARD FRONT", 105, 40, { align: "center" });
      pdf.addImage(front, "PNG", x, 44, w, h);
      pdf.text("CARD BACK", 105, 44 + h + 10, { align: "center" });
      pdf.addImage(back, "PNG", x, 44 + h + 14, w, h);
      pdf.save(`ID-Card-${student.matricNo.replace(/\//g, "-")}.pdf`);
    } catch (e) {
      console.error(e);
      setError("Could not create the PDF. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <style>{PAGE_CSS}</style>

      <Toolbar
        onDownload={downloadPdf}
        onPrint={() => window.print()}
        busy={busy}
        disabled={!card}
      />

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200" role="alert">
          {error}
        </p>
      )}

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-7">
        <h3 className="text-xl font-extrabold text-slate-900">Digital Student Identity Card</h3>
        <p className="mt-0.5 text-slate-600">
          Official electronic student identification card for the {session} Academic Session
        </p>

        {!card ? (
          <p className="mt-8 rounded-xl bg-slate-50 px-4 py-10 text-center text-slate-500">
            Your digital ID card has not been issued yet. Please contact the Student Affairs Division.
          </p>
        ) : (
          <>
            <div id="print-area" className="mt-6 grid gap-8 lg:grid-cols-2">
              <div>
                <FrontCard innerRef={frontRef} student={student} card={card} session={session} />
                <p className="mt-3 text-center text-sm tracking-wide text-slate-500">CARD FRONT</p>
              </div>
              <div>
                <BackCard innerRef={backRef} student={student} card={card} />
                <p className="mt-3 text-center text-sm tracking-wide text-slate-500">CARD BACK</p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-center text-sm text-slate-700 ring-1 ring-slate-100">
              <CircleCheck className="h-5 w-5 shrink-0 text-[#1f7a43]" />
              Official Digital Identity • Verified on Student Portal • Valid for Campus Access &amp; Exams
            </div>
          </>
        )}
      </section>
    </div>
  );
}