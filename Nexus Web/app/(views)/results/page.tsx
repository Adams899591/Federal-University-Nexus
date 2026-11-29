import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import ResultsClient from "../results/ResultClient";

export default async function ResultsPage() {
  const session = await auth();
  const studentId = (session?.user as any)?.studentId as string | undefined;
  if (!studentId) redirect("/auth/login");

  const student = await prisma.student.findUnique({
    where: { id: studentId },
    select: { name: true, matricNo: true, currentLevel: true },
  });
  if (!student) redirect("/auth/login");

  // only semesters up to the student's own level, oldest first
  const rows = await prisma.semesterResult.findMany({
    where: { studentId, level: { lte: student.currentLevel } },
    orderBy: [{ session: "asc" }, { semester: "asc" }],
  });

  return (
    <ResultsClient
      student={{ name: student.name, matricNo: student.matricNo }}
      rows={rows.map((r) => ({
        id: r.id,
        session: r.session,
        semester: r.semester,
        level: r.level,
        tcr: r.tcr,
        tce: r.tce,
        tgp: r.tgp,
        lcgpa: r.lcgpa,
        gpa: r.gpa,
        cgpa: r.cgpa,
      }))}
    />
  );
}