"use client";

import { useState, FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { signIn, getSession } from "next-auth/react";

type Errors = { identifier?: string; password?: string };

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-sm text-red-600" role="alert">
      <svg className="mt-0.5 h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z"
          clipRule="evenodd"
        />
      </svg>
      <span>{message}</span>
    </p>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const next: Errors = {};
    if (!identifier.trim()) next.identifier = "Please enter your email address or matric number.";
    if (!password) next.password = "Please enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    const res = await signIn("credentials", {
      identifier: identifier.trim(),
      password,
      redirect: false,
    });

      // get the login user store on the session
      const session = await getSession();
      console.log("user:", session?.user);

    if (!res || res.error) {
      // Same message for "no such student" and "wrong password"
      setErrors({ identifier: "These credentials do not match our records." });
      setLoading(false);
      return;
    }

    // go where the student wanted, or the dashboard
    const cb = new URLSearchParams(window.location.search).get("callbackUrl");
    router.push(cb && cb.startsWith("/") ? cb : "/dashboard");
    router.refresh();
  }

  const inputBase =
    "block w-full rounded-xl border bg-white py-3.5 pl-14 text-[15px] text-slate-800 placeholder-slate-500 shadow-sm outline-none transition focus:border-[#0a5c2e] focus:ring-4 focus:ring-[#0a5c2e]/10";
  return (
    <div className="w-full max-w-[470px]">
        {/* ============================ LOGIN CARD ============================ */}
        <div className="rounded-3xl bg-white/95 px-6 pb-7 pt-8 shadow-[0_20px_60px_-15px_rgba(10,92,46,0.25)] ring-1 ring-black/5 backdrop-blur sm:px-10 sm:pb-8 sm:pt-9">
          {/* Logo + heading */}
          <div className="text-center">
            <Image
              src="/images/logo.jpg"
              alt="Federal University Nexus logo"
              width={128}
              height={128}
              priority
              className="mx-auto h-28 w-28 object-contain sm:h-32 sm:w-32"
            />
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0a5c2e]">Student Login</h1>
            <p className="mt-1 text-[15px] text-slate-600">Welcome back, sign in to continue</p>
          </div>

          <form onSubmit={onSubmit} className="mt-7 space-y-4" noValidate>
            {/* Email or matric number */}
            <div>
              <label htmlFor="identifier" className="sr-only">
                Email or Matric Number
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-800">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
                    />
                  </svg>
                </span>
                <input
                  id="identifier"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  autoComplete="username"
                  autoFocus
                  placeholder="Email or Matric Number"
                  aria-invalid={!!errors.identifier}
                  aria-describedby={errors.identifier ? "identifier-error" : undefined}
                  className={`${inputBase} pr-4 ${errors.identifier ? "border-red-400" : "border-slate-300"}`}
                />
              </div>
              <FieldError id="identifier-error" message={errors.identifier} />
            </div>

            {/* Password with show / hide */}
            <div>
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-800">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
                    />
                  </svg>
                </span>
                <input
                  id="password"
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Password"
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  className={`${inputBase} pr-14 ${errors.password ? "border-red-400" : "border-slate-300"}`}
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center rounded-r-xl px-4 text-slate-800 transition hover:text-[#0a5c2e] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0a5c2e]"
                >
                  {!show ? (
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                      />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  ) : (
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"
                      />
                    </svg>
                  )}
                </button>
              </div>
              <FieldError id="password-error" message={errors.password} />
            </div>

            {/* Forgot password */}
            <div className="flex items-center justify-end pt-0.5">
              <span
                className="text-sm font-semibold text-[#0a5c2e]/70"
                title="Contact the ICT unit to reset your password"
              >
                Forgot password?
              </span>
            </div>

            {/* Sign In button (disabled + spinner while the request runs) */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0a5c2e] px-4 py-3.5 text-base font-semibold text-white shadow-lg shadow-[#0a5c2e]/25 transition hover:bg-[#084d26] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#0a5c2e]/30 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {!loading ? (
                <span className="flex items-center gap-2">
                  Sign In
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                  Signing in...
                </span>
              )}
            </button>
          </form>

          {/* Card footer */}
          <div className="mt-7 text-center">
            <div className="flex items-center gap-3">
              <span className="h-px flex-1 bg-[#0a5c2e]/30" />
              <span className="text-[15px] font-bold text-[#0a5c2e]">Federal University Nexus</span>
              <span className="h-px flex-1 bg-[#0a5c2e]/30" />
            </div>
            <p className="mt-1 text-[15px] font-semibold italic text-[#b8923e]">Integrity &amp; Service</p>
          </div>
        </div>
      <p className="mt-5 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} Federal University Nexus. All rights reserved.
      </p>
    </div>
  );
}
   