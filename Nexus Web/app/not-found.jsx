import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, LogIn } from "lucide-react";

export const metadata = {
  title: "Page Not Found | Federal University Dutsin-Ma",
};

const CSS = `
@keyframes nf-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-9px); } }
@keyframes nf-spin { to { transform: rotate(360deg); } }
.nf-float { animation: nf-float 4s ease-in-out infinite; }
.nf-spin { animation: nf-spin 30s linear infinite; transform-origin: 60px 60px; }
@media (prefers-reduced-motion: reduce) { .nf-float, .nf-spin { animation: none; } }
`;

/* the "0" of 404: a gold ring with a graduation cap on top */
function CapZero() {
  return (
    <span className="relative mx-1 inline-block h-[76px] w-[76px] sm:mx-2 sm:h-[124px] sm:w-[124px]">
      <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
        <circle cx="60" cy="60" r="46" fill="none" stroke="#c9a867" strokeWidth="14" />
        <circle
          className="nf-spin"
          cx="60"
          cy="60"
          r="58"
          fill="none"
          stroke="#0a5c2e"
          strokeWidth="2"
          strokeDasharray="2 9"
          strokeLinecap="round"
          opacity="0.45"
        />
      </svg>
      <svg
        viewBox="0 0 70 50"
        className="nf-float absolute left-1/2 top-0 w-[46px] -translate-x-1/2 -translate-y-[58%] sm:w-[76px]"
        aria-hidden="true"
      >
        <path d="M17 28 V40 Q35 50 53 40 V28 L35 36 Z" fill="#0a5c2e" />
        <polygon points="35,4 68,20 35,36 2,20" fill="#073d1f" />
        <path d="M62 22 V38" stroke="#c9a867" strokeWidth="2" strokeLinecap="round" />
        <circle cx="62" cy="40" r="3" fill="#c9a867" />
      </svg>
    </span>
  );
}

export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#eef5f0] px-4 py-10">
      <style>{CSS}</style>

      {/* decorative gold waves */}
      <svg
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-1/2 w-full opacity-40"
        viewBox="0 0 800 300"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path d="M0 220C150 150 300 280 460 190C600 110 700 160 800 90" stroke="#c9a867" strokeWidth="1.2" />
        <path d="M0 245C160 175 310 300 470 215C610 135 710 185 800 115" stroke="#c9a867" strokeWidth="1.2" />
        <path d="M0 270C170 200 320 320 480 240C620 160 720 210 800 140" stroke="#0a5c2e" strokeWidth="1" />
      </svg>
      <div className="pointer-events-none absolute -left-24 -top-24 -z-10 h-72 w-72 rounded-full bg-[#dcefe3] blur-3xl" />

      <section className="w-full max-w-[520px] rounded-3xl bg-white px-5 py-9 text-center shadow-xl ring-1 ring-black/5 sm:px-10 sm:py-12">
        <Image
          src="/images/logo.jpg"
          alt="Federal University Dutsin-Ma"
          width={56}
          height={56}
          className="mx-auto h-12 w-12 rounded-full object-cover ring-2 ring-[#c9a867] sm:h-14 sm:w-14"
        />

        {/* 4 [cap-0] 4 */}
        <div
          className="mt-10 flex items-center justify-center text-[80px] font-extrabold leading-none tracking-tighter text-[#0a5c2e] sm:mt-14 sm:text-[128px]"
          aria-label="404"
        >
          <span aria-hidden="true">4</span>
          <CapZero />
          <span aria-hidden="true">4</span>
        </div>

        <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Page not found</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-600 sm:text-base">
          The page you are looking for doesn&apos;t exist or may have been moved. Check the address or head back to your portal.
        </p>

        <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#c9a867] px-5 py-3 text-sm font-bold text-[#073d1f] transition hover:bg-[#b8923e]"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
          <Link
            href="/auth/login"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a5c2e] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#073d1f]"
          >
            <LogIn className="h-4 w-4" /> Student Login
          </Link>
        </div>

        <p className="mt-8 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
          FUDMA Student Portal
        </p>
      </section>
    </main>
  );
}