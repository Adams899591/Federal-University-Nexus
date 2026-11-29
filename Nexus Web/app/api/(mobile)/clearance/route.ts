import {NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CURRENT_SESSION, CURRENT_SEMESTER } from "../../../_lib/academic";
import { getStudentId } from "../_lib/token";

const MIN_UNITS = 15;

export async function GET(request: NextRequest) {
  const studentId = await getStudentId(request);
  if (!studentId) return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });

  const [student, fee, regs] = await Promise.all([
    prisma.student.findUnique({
      where: { id: studentId },
      select: { name: true, matricNo: true, programme: true, department: true, currentLevel: true },
    }),
    prisma.fee.findUnique({
      where: {
        studentId_session_semester: { studentId, session: CURRENT_SESSION, semester: CURRENT_SEMESTER },
      },
    }),
    prisma.registration.findMany({
      where: { studentId, session: CURRENT_SESSION, semester: CURRENT_SEMESTER, status: "REGISTERED" },
      include: { course: { select: { units: true } } },
    }),
  ]);

  if (!student) return NextResponse.json({ message: "Student not found." }, { status: 404 });

  return NextResponse.json({
    student,
    session: CURRENT_SESSION,
    semester: CURRENT_SEMESTER,
    issuedAt: new Date().toISOString(),
    minUnits: MIN_UNITS,
    units: regs.reduce((sum, r) => sum + r.course.units, 0),
    approved:
      regs.length > 0 && regs.every((r) => r.confirmedByExamOfficer && r.confirmedByHod && r.confirmedByDean),
    fee: fee ? { status: fee.status, balance: fee.balance } : null,
  });
}