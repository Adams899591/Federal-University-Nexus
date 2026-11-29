import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import FeeDetailClient from "../[id]/FeeDetailsClient";

export default async function FeeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const session = await auth();
  const studentId = (session?.user as any)?.studentId as string | undefined;
  if (!studentId) redirect("/auth/login");

  const student = await prisma.student.findUnique({ where: { id: studentId } });
  if (!student) redirect("/auth/login");

  // id AND studentId: a student can only open their own fee records
  const fee = await prisma.fee.findFirst({ where: { id, studentId } });
  if (!fee) notFound();

  // level of the student in that session
  const entryStart = parseInt(student.entrySession.slice(0, 4));
  const level = (parseInt(fee.session.slice(0, 4)) - entryStart + 1) * 100;
  if (level > student.currentLevel) notFound();

  return (
    <FeeDetailClient
      student={{
        name: student.name,
        matricNo: student.matricNo,
        programme: student.programme,
        department: student.department,
        faculty: student.faculty,
      }}
      fee={{
        id: fee.id,
        session: fee.session,
        semester: fee.semester,
        level,
        tuition: fee.tuition,
        ictLevy: fee.ictLevy,
        deptDues: fee.deptDues,
        libraryFees: fee.libraryFees,
        totalFee: fee.totalFee,
        amountPaid: fee.amountPaid,
        balance: fee.balance,
        status: fee.status,
        reference: fee.reference,
        paidAt: fee.paidAt ? fee.paidAt.toISOString() : null,
      }}
      generatedAt={new Date().toISOString()}
    />
  );
}