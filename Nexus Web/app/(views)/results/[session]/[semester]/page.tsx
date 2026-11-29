import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import SemesterResultClient from "./SemesterResultClient";

export default async function SemesterResultPage({
  params,
}: {
  params: Promise<{ session: string; semester: string }>;
}) {
  const { session: sessionSlug, semester: semesterSlug } = await params;

  // "2024-2025" -> "2024/2025", "first" -> FIRST
  const semester =
    semesterSlug === "first" ? ("FIRST" as const) : semesterSlug === "second" ? ("SECOND" as const) : null;
  if (!/^\d{4}-\d{4}$/.test(sessionSlug) || !semester) notFound();
  const sessionName = sessionSlug.replace("-", "/");

  const auth_ = await auth();
  const studentId = (auth_?.user as any)?.studentId as string | undefined;
  if (!studentId) redirect("/auth/login");

  const student = await prisma.student.findUnique({ where: { id: studentId } });
  if (!student) redirect("/auth/login");

  // the semester summary (TCR, TCE, GPA ...). Only this student's own, up to their level
  const summary = await prisma.semesterResult.findUnique({
    where: { studentId_session_semester: { studentId, session: sessionName, semester } },
  });
  if (!summary || summary.level > student.currentLevel) notFound();

  // every course registered that semester, with its result
  const registrations = await prisma.registration.findMany({
    where: { studentId, session: sessionName, semester, status: "REGISTERED" },
    include: { course: true, result: true },
    orderBy: { course: { code: "asc" } },
  });

  const courses = registrations
    .filter((r) => r.result)
    .map((r) => ({
      id: r.id,
      code: r.course.code,
      title: r.course.title,
      units: r.course.units,
      category: r.category,
      ca1: r.result!.ca1,
      ca2: r.result!.ca2,
      ca3: r.result!.ca3,
      ca4: r.result!.ca4,
      exam: r.result!.exam,
      total: r.result!.total,
      grade: r.result!.grade,
      gradePoint: r.result!.gradePoint,
    }));

  return (
    <SemesterResultClient
      student={{
        name: student.name,
        matricNo: student.matricNo,
        programme: student.programme,
        department: student.department,
        faculty: student.faculty,
      }}
      meta={{
        session: sessionName,
        semester,
        level: summary.level,
        generatedAt: new Date().toISOString(),
      }}
      summary={{
        tcr: summary.tcr,
        tce: summary.tce,
        tgp: summary.tgp,
        lcgpa: summary.lcgpa,
        gpa: summary.gpa,
        cgpa: summary.cgpa,
      }}
      courses={courses}
    />
  );
}