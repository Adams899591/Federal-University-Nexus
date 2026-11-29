import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { CURRENT_SESSION, CURRENT_SEMESTER } from "@/app/_lib/academic";
import DashboardClient from "./DashboardClient";

export default async function DashboardPage() {
  const session = await auth();
  const studentId = (session?.user as any)?.studentId as string | undefined;
  if (!studentId) redirect("/auth/login");

  const student = await prisma.student.findUnique({ where: { id: studentId } });
  if (!student) redirect("/auth/login");

  const [semesterResults, registrations, announcements] = await Promise.all([
    // all semester summaries, oldest first
    prisma.semesterResult.findMany({
      where: { studentId },
      orderBy: [{ session: "asc" }, { semester: "asc" }],
    }),
    // courses registered in the current semester
    prisma.registration.findMany({
      where: {
        studentId,
        session: CURRENT_SESSION,
        semester: CURRENT_SEMESTER,
        status: "REGISTERED",
      },
      include: { course: { select: { units: true } } },
    }),
    // general announcements (sent to everyone)
    prisma.notification.findMany({
      where: { studentId: null },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
  ]);

  // CGPA = the latest semester summary
  const latest = semesterResults[semesterResults.length - 1];
  const cgpa = latest ? latest.cgpa : null;

  const registeredUnits = registrations.reduce((sum, r) => sum + r.course.units, 0);

  // Bar chart: CGPA at the end of each level. Levels not reached yet -> null (Pending)
  const levels = [100, 200, 300, 400].map((level) => {
    if (level > student.currentLevel) return { level, cgpa: null };
    const rows = semesterResults.filter((r) => r.level === level);
    const last = rows[rows.length - 1];
    return { level, cgpa: last ? last.cgpa : null };
  });

  const semesterLabel = `${CURRENT_SEMESTER === "FIRST" ? "1st" : "2nd"} Semester ${CURRENT_SESSION}`;

  return (
    <DashboardClient
      student={{
        name: student.name,
        department: student.department,
        level: student.currentLevel,
        matricNo: student.matricNo,
      }}
      cgpa={cgpa}
      registeredUnits={registeredUnits}
      semesterLabel={semesterLabel}
      session={CURRENT_SESSION}
      levels={levels}
      announcements={announcements.map((a) => ({
        id: a.id,
        title: a.title,
        body: a.body,
        createdAt: a.createdAt.toISOString(),
      }))}
    />
  );
}