"use client";

import Link from "next/link";
import { ChevronRight, CircleCheck, TriangleAlert, Wallet } from "lucide-react";

/* ------------------------------- constants -------------------------------- */
const STATUS = {
  PAID: { label: "Paid", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  PART: { label: "Part Payment", cls: "bg-amber-50 text-amber-700 ring-amber-200" },
  UNPAID: { label: "Unpaid", cls: "bg-red-50 text-red-700 ring-red-200" },
};

/* --------------------------------- helpers -------------------------------- */
const naira = (n) =>
  "₦" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const semesterLabel = (s) => (s === "FIRST" ? "1st Semester" : "2nd Semester");

/* ------------------------------ small pieces ------------------------------ */
function StatusBadge({ status }) {
  const s = STATUS[status] ?? STATUS.UNPAID;
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ring-1 ${s.cls}`}>
      {s.label}
    </span>
  );
}

function ViewButton({ id }) {
  return (
    <Link
      href={`/fees/${id}`}
      className="inline-flex items-center gap-1 rounded-lg border border-[#c9a867] bg-[#faf3e3] px-3.5 py-1.5 text-sm font-semibold text-[#8a6a22] transition hover:bg-[#f3e6c4]"
    >
      View <ChevronRight className="h-4 w-4" />
    </Link>
  );
}

function PageHeader() {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-7">
      <h2 className="text-2xl font-extrabold tracking-tight text-[#0a5c2e] sm:text-3xl">School Fees</h2>
      <p className="mt-1 text-slate-600">Your fee records for every semester and the status of each payment</p>
    </section>
  );
}

/* ------------------------------ summary tiles ------------------------------ */
function SummaryTiles({ totalPaid, outstanding }) {
  const cleared = outstanding === 0;
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#dcefe3] text-[#0a5c2e]">
            <Wallet className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <p className="text-sm font-semibold text-slate-500">Total Paid</p>
        </div>
        <p className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">{naira(totalPaid)}</p>
      </div>

      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-lg ${
              cleared ? "bg-[#dcefe3] text-[#0a5c2e]" : "bg-red-50 text-red-600"
            }`}
          >
            <TriangleAlert className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <p className="text-sm font-semibold text-slate-500">Outstanding Balance</p>
        </div>
        <p className={`mt-3 text-2xl font-extrabold sm:text-3xl ${cleared ? "text-slate-900" : "text-red-600"}`}>
          {naira(outstanding)}
        </p>
      </div>

      <div
        className={`rounded-2xl p-5 shadow-sm ring-1 ${
          cleared ? "bg-[#0a5c2e] text-white ring-[#0a5c2e]" : "bg-white text-slate-900 ring-black/5"
        }`}
      >
        <div className="flex items-center gap-3">
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-lg ${
              cleared ? "bg-white/15 text-white" : "bg-amber-50 text-amber-600"
            }`}
          >
            <CircleCheck className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <p className={`text-sm font-semibold ${cleared ? "text-white/75" : "text-slate-500"}`}>Fees Status</p>
        </div>
        <p className="mt-3 text-2xl font-extrabold sm:text-3xl">{cleared ? "Fully Cleared" : "Payment Due"}</p>
        <p className={`mt-0.5 text-sm ${cleared ? "text-white/75" : "text-slate-500"}`}>
          {cleared ? "All fees have been paid" : "You have an unpaid balance"}
        </p>
      </div>
    </div>
  );
}

/* ----------------------------- desktop table ------------------------------ */
function FeesTable({ rows }) {
  const heads = ["S/N", "Session", "Semester", "Level", "Total Fee", "Amount Paid", "Balance", "Status", "Action"];
  return (
    <div className="hidden md:block">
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
              <td className="px-4 py-4 font-bold text-slate-900">{naira(r.totalFee)}</td>
              <td className="px-4 py-4 font-bold text-[#0a5c2e]">{naira(r.amountPaid)}</td>
              <td className={`px-4 py-4 font-bold ${r.balance > 0 ? "text-red-600" : "text-slate-900"}`}>
                {naira(r.balance)}
              </td>
              <td className="px-4 py-4">
                <StatusBadge status={r.status} />
              </td>
              <td className="px-4 py-4 text-right">
                <ViewButton id={r.id} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ------------------------------ mobile cards ------------------------------ */
function FeesCards({ rows }) {
  return (
    <ul className="space-y-3 p-3 md:hidden">
      {rows.map((r) => (
        <li key={r.id} className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-100">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-extrabold text-slate-900">{r.session}</p>
              <p className="text-sm text-slate-600">
                {semesterLabel(r.semester)} • {r.level}L
              </p>
            </div>
            <StatusBadge status={r.status} />
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-white px-2 py-2 ring-1 ring-slate-100">
              <p className="text-[11px] font-semibold text-slate-500">Total</p>
              <p className="text-sm font-extrabold text-slate-900">{naira(r.totalFee)}</p>
            </div>
            <div className="rounded-lg bg-white px-2 py-2 ring-1 ring-slate-100">
              <p className="text-[11px] font-semibold text-slate-500">Paid</p>
              <p className="text-sm font-extrabold text-[#0a5c2e]">{naira(r.amountPaid)}</p>
            </div>
            <div className="rounded-lg bg-white px-2 py-2 ring-1 ring-slate-100">
              <p className="text-[11px] font-semibold text-slate-500">Balance</p>
              <p className={`text-sm font-extrabold ${r.balance > 0 ? "text-red-600" : "text-slate-900"}`}>
                {naira(r.balance)}
              </p>
            </div>
          </div>

          <div className="mt-3 flex justify-end">
            <ViewButton id={r.id} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ---------------------------------- page ----------------------------------- */
export default function FeesClient({ rows, totalPaid, outstanding }) {
  return (
    <div className="space-y-6">
      <PageHeader />
      <SummaryTiles totalPaid={totalPaid} outstanding={outstanding} />

      <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
        {rows.length === 0 ? (
          <p className="px-6 py-14 text-center text-slate-500">No fee records found yet.</p>
        ) : (
          <>
            <FeesTable rows={rows} />
            <FeesCards rows={rows} />
            <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4">
              <p className="text-sm font-semibold text-slate-500">Showing {rows.length} records</p>
            </div>
          </>
        )}
      </section>
    </div>
  );
}