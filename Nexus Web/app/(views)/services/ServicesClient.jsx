"use client";

import Image from "next/image";
import Link from "next/link";
import { BedDouble, ChevronRight, FileCheck, IdCard, Library, MessageSquare, Pencil } from "lucide-react";

/* ------------------------------- constants -------------------------------- */
// Set ready: true when you have built that service's page.
// Until then the card shows "Coming soon" and can't be clicked (no 404 page).
const SERVICES = [
  {
    title: "Digital Student ID Card",
    text: "View, download, or verify your electronic student identification card.",
    href: "/services/id-card",
    icon: IdCard,
    tone: "bg-[#dcefe3] text-[#0a5c2e]",
    ready: true,
  },
  {
    title: "Hostel Accommodation",
    text: "Apply for campus housing, view allocations, and check hostel status.",
    href: "/services/hostel",
    icon: BedDouble,
    tone: "bg-[#dcefe3] text-[#0a5c2e]",
    ready: true,
  },
  {
    title: "Exam Clearance Slip",
    text: "Generate, print, and verify your official examination clearance slip.",
    href: "/services/clearance",
    icon: FileCheck,
    tone: "bg-[#f3ead6] text-[#a8812f]",
    ready: true,
  },
  {
    title: "Library & E-Resources",
    text: "Access university digital library, academic journals, and reading materials.",
    href: "/services/library",
    icon: Library,
    tone: "bg-[#dcefe3] text-[#0a5c2e]",
    ready: true,
  },
  {
    title: "Help & Support Desk",
    text: "Contact student support, lodge complaints, or submit inquiries.",
    href: "/services/support",
    icon: MessageSquare,
    tone: "bg-[#dcefe3] text-[#0a5c2e]",
    ready: false,
  },
];

/* ------------------------------- page title -------------------------------- */
function PageTitle() {
  return (
    <div>
      <h2 className="text-xl font-extrabold tracking-tight text-[#0a5c2e] sm:text-3xl">
        Student Profile &amp; Campus Services
      </h2>
      <p className="mt-0.5 text-sm text-slate-500 sm:mt-1 sm:text-base">
        <Link href="/dashboard" className="hover:text-[#0a5c2e]">
          Home
        </Link>{" "}
        / More Services
      </p>
    </div>
  );
}

/* ------------------------------ profile card ------------------------------- */
function ProfileCard({ student, session }) {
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

      <div className="relative flex items-center justify-between gap-3 sm:gap-6">
        <div className="min-w-0">
          <h3 className="text-xl font-extrabold leading-tight tracking-tight sm:text-3xl">{student.name}</h3>
          <p className="mt-0.5 text-sm font-semibold text-[#e0c280] sm:mt-1 sm:text-lg">
            Matric No: {student.matricNo}
          </p>
          <p className="mt-3 text-base sm:mt-5 sm:text-xl">
            {student.department} • {student.level}L
          </p>
          <p className="mt-0.5 text-[11px] leading-snug text-white/75 sm:text-sm">
            {student.faculty} • Federal University Dutsin-Ma • {session} Academic Session
          </p>

          {/* phone: button under the text */}
          <Link
            href="/profile"
            className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#c9a867] px-4 py-2 text-xs font-bold text-[#073d1f] transition hover:bg-[#d8b977] sm:hidden"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Profile
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-5 lg:gap-10">
          <Image
            src="/images/profile.jpg"
            alt={student.name}
            width={128}
            height={128}
            className="h-16 w-16 rounded-full object-cover ring-[3px] ring-[#c9a867] sm:h-28 sm:w-28 sm:ring-4 lg:h-32 lg:w-32"
          />
          {/* desktop: button beside the photo */}
          <Link
            href="/profile"
            className="hidden items-center gap-2 rounded-full bg-[#c9a867] px-6 py-2.5 text-sm font-bold text-[#073d1f] transition hover:bg-[#d8b977] sm:inline-flex"
          >
            <Pencil className="h-4 w-4" />
            Edit Profile
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- service cards ------------------------------- */
function ServiceCard({ service }) {
  const { title, text, href, icon: Icon, tone, ready } = service;

  const inner = (
    <>
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full sm:h-12 sm:w-12 ${tone}`}>
        <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.8} />
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-extrabold text-slate-900 sm:text-base">{title}</p>
        <p className="mt-0.5 text-xs leading-snug text-slate-600 sm:text-sm">{text}</p>
      </div>

      {ready ? (
        <ChevronRight className="h-5 w-5 shrink-0 text-slate-400" />
      ) : (
        <span className="shrink-0 whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-500">
          Coming soon
        </span>
      )}
    </>
  );

  const base = "flex min-w-0 items-center gap-3 rounded-xl bg-white p-3.5 shadow-sm ring-1 ring-black/5 sm:gap-4 sm:p-5";

  if (!ready) {
    return <div className={`${base} opacity-70`}>{inner}</div>;
  }
  return (
    <Link href={href} className={`${base} transition hover:-translate-y-0.5 hover:shadow-md`}>
      {inner}
    </Link>
  );
}

function CampusServices() {
  return (
    <section>
      <h3 className="text-lg font-extrabold text-slate-900 sm:text-xl">Campus Services</h3>
      <p className="text-sm text-slate-500">Available Campus Services</p>

      <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
        {SERVICES.map((s) => (
          <ServiceCard key={s.title} service={s} />
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------- page ----------------------------------- */
export default function ServicesClient({ student, session }) {
  return (
    <div className="min-w-0 max-w-full space-y-4 overflow-x-clip sm:space-y-6">
      <PageTitle />
      <ProfileCard student={student} session={session} />
      <CampusServices />
    </div>
  );
}