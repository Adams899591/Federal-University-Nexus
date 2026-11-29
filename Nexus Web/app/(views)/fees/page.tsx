import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import FeesClient from "../fees/FeeClient";
import { notFound } from "next/navigation";




export default async function FeesPage() {
  const session = await auth();
  const studentId = (session?.user as any)?.studentId as string | undefined;
  if (!studentId) redirect("/auth/login");

  const student = await prisma.student.findUnique({
    where: { id: studentId },
    select: { currentLevel: true, entrySession: true },
  });
  if (!student) notFound();
  // if (!student) redirect("/auth/login");

  // newest first, so the current semester is at the top
  const fees = await prisma.fee.findMany({
    where: { studentId },
    orderBy: [{ session: "desc" }, { semester: "desc" }],
  });

  // level of the student in each session, worked out from the entry session
  const entryStart = parseInt(student.entrySession.slice(0, 4));
  const levelOf = (sessionName: string) => (parseInt(sessionName.slice(0, 4)) - entryStart + 1) * 100;

  const rows = fees
    .map((f) => ({
      id: f.id,
      session: f.session,
      semester: f.semester,
      level: levelOf(f.session),
      totalFee: f.totalFee,
      amountPaid: f.amountPaid,
      balance: f.balance,
      status: f.status,
    }))
    .filter((r) => r.level >= 100 && r.level <= student.currentLevel);

  return (
    <FeesClient
      rows={rows}
      totalPaid={rows.reduce((sum, r) => sum + r.amountPaid, 0)}
      outstanding={rows.reduce((sum, r) => sum + r.balance, 0)}
    />
  );
}