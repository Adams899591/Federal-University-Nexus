import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStudentId } from "../../../_lib/token";

export async function GET(request, { params }) {
  const studentId = await getStudentId(request);
  if (!studentId) return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });

  // URL uses "2024-2025" and "first", the database uses "2024/2025" and "FIRST"
  const { session: slug, semester: sem } = await params;
  const session = slug.replace("-", "/");
  const semester = sem === "first" ? "FIRST" : sem === "second" ? "SECOND" : null;
  if (!semester) return NextResponse.json({ message: "Result not found." }, { status: 404 });

  const summary = await prisma.semesterResult.findUnique({
    where: { studentId_session_semester: { studentId, session, semester } },
  });
  if (!summary) return NextResponse.json({ message: "Result not found." }, { status: 404 });

  const regs = await prisma.registration.findMany({
    where: { studentId, session, semester, status: "REGISTERED" },
    orderBy: { course: { code: "asc" } },
    select: {
      id: true,
      course: { select: { code: true, title: true, units: true } },
      result: true,
    },
  });

  return NextResponse.json({
    session,
    semester,
    level: summary.level,
    summary: {
      tcr: summary.tcr,
      tce: summary.tce,
      tgp: summary.tgp,
      lcgpa: summary.lcgpa,
      gpa: summary.gpa,
      cgpa: summary.cgpa,
    },
    courses: regs.map((r) => ({
      id: r.id,
      code: r.course.code,
      title: r.course.title,
      units: r.course.units,
      result: r.result
        ? {
            ca1: r.result.ca1,
            ca2: r.result.ca2,
            ca3: r.result.ca3,
            ca4: r.result.ca4,
            exam: r.result.exam,
            total: r.result.total,
            grade: r.result.grade,
            gradePoint: r.result.gradePoint,
          }
        : null,
    })),
  });
}