import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { CURRENT_SESSION, CURRENT_SEMESTER } from "../../../_lib/academic";
import ClearanceClient from "./ClearanceClient";

const MIN_UNITS = 15;

export default async function ClearancePage() {
  const session = await auth();
  const studentId = (session?.user as any)?.studentId as string | undefined;
  if (!studentId) redirect("/auth/login");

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
  if (!student) redirect("/auth/login");

  const units = regs.reduce((sum, r) => sum + r.course.units, 0);
  const approved =
    regs.length > 0 && regs.every((r) => r.confirmedByExamOfficer && r.confirmedByHod && r.confirmedByDean);

  return (
    <ClearanceClient
      data={{
        student,
        session: CURRENT_SESSION,
        semester: CURRENT_SEMESTER,
        issuedAt: new Date().toISOString(),
        minUnits: MIN_UNITS,
        units,
        approved,
        fee: fee ? { status: fee.status, balance: fee.balance } : null,
      }}
    />
  );
}