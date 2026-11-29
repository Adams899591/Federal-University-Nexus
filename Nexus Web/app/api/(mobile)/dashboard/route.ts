import {NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CURRENT_SESSION, CURRENT_SEMESTER } from "../../../_lib/academic";
import { getStudentId } from "../_lib/token";

export async function GET(request) {
  const studentId = await getStudentId(request);
  if (!studentId) return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });

  const [student, results, regs, notes] = await Promise.all([
    prisma.student.findUnique({
      where: { id: studentId },
      select: { name: true, matricNo: true, department: true, currentLevel: true },
    }),
    // oldest to newest, so the last row is the current CGPA
    prisma.semesterResult.findMany({
      where: { studentId },
      orderBy: [{ session: "asc" }, { semester: "asc" }],
      select: { level: true, cgpa: true },
    }),
    prisma.registration.findMany({
      where: { studentId, session: CURRENT_SESSION, semester: CURRENT_SEMESTER, status: "REGISTERED" },
      select: { course: { select: { units: true } } },
    }),
    prisma.notification.findMany({
      where: { studentId: null },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
  ]);

  if (!student) return NextResponse.json({ message: "Student not found." }, { status: 404 });

  // CGPA at the end of each level (later rows overwrite earlier ones); null = not reached yet
  const byLevel = {};
  results.forEach((r) => {
    byLevel[r.level] = r.cgpa;
  });

  return NextResponse.json({
    student,
    cgpa: results.length ? results[results.length - 1].cgpa : null,
    units: regs.reduce((sum, r) => sum + r.course.units, 0),
    levels: [100, 200, 300, 400].map((level) => ({ level, cgpa: byLevel[level] ?? null })),
    announcements: notes.map((n) => ({
      id: n.id,
      title: n.title,
      body: n.body,
      isUrgent: n.isUrgent,
      createdAt: n.createdAt.toISOString(),
    })),
  });
}