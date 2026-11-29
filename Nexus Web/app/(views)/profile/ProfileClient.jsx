"use client";

import Image from "next/image";
import { GraduationCap, IdCard, Lock, User } from "lucide-react";

/* --------------------------------- helpers -------------------------------- */
const STATUS_UI = {
  ACTIVE: { label: "Active", cls: "bg-emerald-400/20 text-emerald-100 ring-emerald-300/40" },
  GRADUATED: { label: "Graduated", cls: "bg-sky-400/20 text-sky-100 ring-sky-300/40" },
  SUSPENDED: { label: "Suspended", cls: "bg-red-400/20 text-red-100 ring-red-300/40" },
  WITHDRAWN: { label: "Withdrawn", cls: "bg-slate-400/20 text-slate-100 ring-slate-300/40" },
};

const titleCase = (s) => s.charAt(0) + s.slice(1).toLowerCase();

const fmtExpiry = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

/* ------------------------------ profile header ----------------------------- */
function ProfileHeader({ profile }) {
  const status = STATUS_UI[profile.status] ?? STATUS_UI.ACTIVE;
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

      <div className="relative flex items-center gap-4 sm:gap-7">
        <Image
          src="/images/profile.jpg"
          alt={profile.name}
          width={128}
          height={128}
          className="h-16 w-16 shrink-0 rounded-full object-cover ring-[3px] ring-[#c9a867] sm:h-28 sm:w-28 sm:ring-4 lg:h-32 lg:w-32"
        />
        <div className="min-w-0">
          <h2 className="text-xl font-extrabold leading-tight tracking-tight sm:text-3xl">{profile.name}</h2>
          <p className="mt-0.5 text-sm font-semibold text-[#e0c280] sm:mt-1 sm:text-lg">
            Matric No: {profile.matricNo}
          </p>
          <p className="mt-1.5 text-sm text-white/85 sm:mt-2 sm:text-lg">
            {profile.department} • {profile.level}L
          </p>
          <span
            className={`mt-2 inline-flex rounded-full px-3 py-0.5 text-[11px] font-bold ring-1 sm:mt-3 sm:text-xs ${status.cls}`}
          >
            {status.label} Student
          </span>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------- read-only note ---------------------------- */
function ReadOnlyNote() {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-[#faf3e3] px-4 py-3 text-xs text-[#7a5d1c] ring-1 ring-[#e6d3a3] sm:items-center sm:text-sm">
      <Lock className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" />
      <p>These details are managed by the university and can&apos;t be changed here.</p>
    </div>
  );
}

/* ---------------------------------- fields --------------------------------- */
function Field({ label, children }) {
  return (
    <div className="min-w-0 rounded-xl bg-[#f6faf7] px-4 py-3 ring-1 ring-[#e3eee7]">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
      <div className="mt-1 break-words text-[15px] font-bold text-slate-900 sm:text-base">{children}</div>
    </div>
  );
}

function Section({ title, icon: Icon, children }) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#dcefe3] text-[#0a5c2e] sm:h-10 sm:w-10">
          <Icon className="h-5 w-5" strokeWidth={1.8} />
        </span>
        <h3 className="text-base font-extrabold text-slate-900 sm:text-lg">{title}</h3>
      </div>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 sm:gap-4">{children}</div>
    </section>
  );
}

const empty = <span className="font-medium text-slate-400">Not available</span>;

/* ---------------------------------- page ----------------------------------- */
export default function ProfileClient({ profile }) {
  return (
    <div className="min-w-0 max-w-full space-y-4 overflow-x-clip sm:space-y-6">
      <ProfileHeader profile={profile} />
      <ReadOnlyNote />

      <Section title="Personal Information" icon={User}>
        <Field label="Full Name">{profile.name}</Field>
        <Field label="Matric Number">{profile.matricNo}</Field>
        <Field label="Email Address">{profile.email}</Field>
      </Section>

      <Section title="Academic Information" icon={GraduationCap}>
        <Field label="Programme">{profile.programme}</Field>
        <Field label="Department">{profile.department}</Field>
        <Field label="Faculty">{profile.faculty}</Field>
        <Field label="Current Level">{profile.level} Level</Field>
        <Field label="Entry Session">{profile.entrySession}</Field>
        <Field label="Academic Status">{titleCase(profile.status)}</Field>
        <Field label="Current CGPA">{profile.cgpa !== null ? profile.cgpa.toFixed(2) : empty}</Field>
      </Section>

      <Section title="Campus Records" icon={IdCard}>
        <Field label="Digital ID Card No">{profile.idCardNo ?? empty}</Field>
        <Field label="ID Card Status">{profile.idStatus ? titleCase(profile.idStatus) : empty}</Field>
        <Field label="ID Card Expiry">{profile.idExpiry ? fmtExpiry(profile.idExpiry) : empty}</Field>
        <Field label="Hostel Accommodation">{profile.hostel ?? empty}</Field>
      </Section>
    </div>
  );
}