"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Home,
  BookOpen,
  GraduationCap,
  ArrowLeftRight,
  CalendarDays,
  FileText,
  CreditCard,
  LayoutGrid,
  LogOut,
  Bell,
  ChevronDown,
  Menu,
} from "lucide-react";

const MENU = [
  { label: "Home", href: "/dashboard", icon: Home },
  { label: "Course Registration", href: "/course-registration", icon: GraduationCap },
  { label: "Lecture Timetable", href: "/timetable", icon: CalendarDays },
  { label: "Results & GPA", href: "/results", icon: FileText },
  { label: "School Fees", href: "/fees", icon: CreditCard },
  { label: "My Program", href: "/program", icon: BookOpen },
  { label: "More Services", href: "/services", icon: LayoutGrid },
];

// const SHORTCUTS = [
//   { label: "Digital Student ID Card", href: "/services/id-card", icon: IdCard, tone: "bg-[#dcefe3] text-[#0a5c2e]" },
//   { label: "Hostel Accommodation", href: "/services/hostel", icon: BedDouble, tone: "bg-[#dcefe3] text-[#0a5c2e]" },
//   { label: "Exam Clearance Slip", href: "/services/clearance", icon: FileCheck, tone: "bg-[#f3ead6] text-[#a8812f]" },
//   { label: "Library & E-Resources", href: "/services/library", icon: BookOpen, tone: "bg-[#dcefe3] text-[#0a5c2e]" },
// ];

// Header title for each page
const TITLES = {
  "/dashboard": "Student Portal Dashboard",
  "/course-registration": "Course Registration",
  "/timetable": "Lecture Timetable",
  "/results": "Results & GPA",
  "/fees": "School Fees",
  "/program": "My Program",
  "/services": "More Services",
  "/services/id-card": "Digital Student ID Card",
  "/services/cbt": "CBT Exams",
  "services/hostel" : "Hostel Accommodation",
  "/services/library": "Library & E-Resources",
  "services/clearance": "Exam Clearance Slip",
  "/profile": "My Profile",
};

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

function Sidebar({ pathname, onNavigate }) {
  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#0b6030] to-[#063a1d] text-white">
      {/* Logo block */}
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <Image
          src="/images/logo.jpg"
          alt="NEXUS logo"
          width={52}
          height={52}
          className="h-[52px] w-[52px] rounded-full bg-white object-contain"
        />
        <div className="leading-tight">
          <p className="text-[15px] font-extrabold uppercase tracking-wide">
            Federal University
            <br />
            Nexus
          </p>
          <p className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-[#c9a867]">
            Student Portal
          </p>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 space-y-1 py-4 pr-3">
        {MENU.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={`flex items-center gap-3 border-l-4 py-3 pl-4 pr-3 text-[15px] font-medium transition ${
                active
                  ? "rounded-r-lg border-[#c9a867] bg-white/10 text-white"
                  : "border-transparent text-white/80 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? "text-[#e0c280]" : ""}`} strokeWidth={1.8} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Log out */}
      <div className="border-t border-white/10 p-4">
        <button 
          type="button"
          onClick={() => signOut({ callbackUrl: "/auth/login" })}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-[15px] font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-5 w-5" strokeWidth={1.8} />
          Log Out
        </button>
      </div>
    </div>
  );
}

export default function PortalShell({ student, notifications, children }) {
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // const title = TITLES[pathname] ?? "Student Portal";
    const title = TITLES[pathname] ?? (pathname.startsWith("/results/") ? "Semester Result" : "Student Portal");
  const hasUrgent = notifications.some((n) => n.isUrgent);
  const dropdownOpen = bellOpen || menuOpen;

  return (
    <div className="min-h-screen bg-[#eef5f0]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[270px] lg:block">
        <Sidebar pathname={pathname} />
      </aside>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 w-[270px]">
            <Sidebar pathname={pathname} onNavigate={() => setDrawer(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-[270px]">
        {/* Header */}
        <header className="sticky top-0 z-20 flex h-[84px] items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawer(true)}
              className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </button>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">{title}</h1>
          </div>

          {/* click-away layer for the dropdowns */}
          {dropdownOpen && (
            <div
              className="fixed inset-0 z-10"
              onClick={() => {
                setBellOpen(false);
                setMenuOpen(false);
              }}
            />
          )}

          <div className="relative z-20 flex items-center gap-4 sm:gap-6">
            {/* Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setBellOpen((o) => !o);
                  setMenuOpen(false);
                }}
                className="relative rounded-full p-2 text-slate-700 transition hover:bg-slate-100"
                aria-label="Notifications"
              >
                <Bell className="h-6 w-6" strokeWidth={1.7} />
                {hasUrgent && (
                  <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-red-500" />
                )}
              </button>

              {bellOpen && (
                <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-black/5">
                  <p className="border-b border-slate-100 px-4 py-3 text-sm font-bold text-slate-900">
                    Notifications
                  </p>
                  {notifications.length === 0 ? (
                    <p className="px-4 py-6 text-center text-sm text-slate-500">No notifications yet.</p>
                  ) : (
                    <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                      {notifications.map((n) => (
                        <li key={n.id} className="px-4 py-3">
                          <p
                            className={`text-sm font-semibold ${
                              n.isUrgent ? "text-red-600" : "text-slate-800"
                            }`}
                          >
                            {n.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">{fmtDate(n.createdAt)}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Profile */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen((o) => !o);
                  setBellOpen(false);
                }}
                className="flex items-center gap-3 rounded-xl p-1 pr-2 transition hover:bg-slate-50"
              >
                <Image
                  src="/images/profile.jpg"
                  alt={student.name}
                  width={44}
                  height={44}
                  className="h-11 w-11 rounded-full object-cover ring-2 ring-[#c9a867]/60"
                />
                <div className="hidden text-left leading-tight sm:block">
                  <p className="text-[15px] font-bold text-slate-900">{student.name}</p>
                  <p className="text-xs text-slate-500">Matric No: {student.matricNo}</p>
                </div>
                <ChevronDown className="h-4 w-4 text-slate-500" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-2xl bg-white py-1 shadow-xl ring-1 ring-black/5">
                  <Link
                    href="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    Edit Profile
                  </Link>
                  <button
                    type="button"
                    onClick={() => signOut({ callbackUrl: "/auth/login" })}
                    className="block w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"
                  >
                    Log Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}