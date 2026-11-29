import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import ProgramClient from "./ProgramClient";

export default async function ProgramPage() {
  const session = await auth();
  const studentId = (session?.user as any)?.studentId as string | undefined;
  if (!studentId) redirect("/auth/login");

  const student = await prisma.student.findUnique({
    where: { id: studentId },
    select: { programme: true, department: true, faculty: true, currentLevel: true },
  });
  if (!student) redirect("/auth/login");

  const [courses, registrations] = await Promise.all([
    // the whole course catalogue, 100L to 400L
    prisma.course.findMany({
      orderBy: [{ level: "asc" }, { semester: "asc" }, { code: "asc" }],
      include: { lecturer: { select: { name: true, title: true } } },
    }),
    // this student's grades so far (a course has a grade once its result is out)
    prisma.registration.findMany({
      where: { studentId, status: "REGISTERED" },
      select: { courseId: true, result: { select: { grade: true } } },
    }),
  ]);

  const gradeByCourse = new Map<string, string>();
  registrations.forEach((r) => {
    if (r.result) gradeByCourse.set(r.courseId, r.result.grade);
  });

  return (
    <ProgramClient
      student={{
        programme: student.programme,
        department: student.department,
        faculty: student.faculty,
        level: student.currentLevel,
      }}
      courses={courses.map((c) => ({
        id: c.id,
        code: c.code,
        title: c.title,
        units: c.units,
        level: c.level,
        semester: c.semester,
        lecturer: `${c.lecturer.title ? c.lecturer.title + " " : ""}${c.lecturer.name}`,
        grade: gradeByCourse.get(c.id) ?? null,
      }))}
    />
  );
}