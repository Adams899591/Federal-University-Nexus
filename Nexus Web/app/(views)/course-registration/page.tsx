import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { CURRENT_SESSION, CURRENT_SEMESTER } from "@/app/_lib/academic";
import CourseRegistrationClient from "./CourseRegistrationClient";

export default async function CourseRegistrationPage() {
  const session = await auth();
  const studentId = (session?.user as any)?.studentId as string | undefined;
  if (!studentId) redirect("/auth/login");

  const student = await prisma.student.findUnique({
    where: { id: studentId },
    select: { name: true, matricNo: true, programme: true, department: true, faculty: true },
  });
  if (!student) redirect("/auth/login");

  // every course this student registered, newest semester first
  const registrations = await prisma.registration.findMany({
    where: { studentId, status: "REGISTERED" },
    include: { course: { select: { code: true, title: true, units: true } } },
    orderBy: [{ session: "desc" }, { semester: "desc" }, { course: { code: "asc" } }],
  });

  return (
    <CourseRegistrationClient
      student={student}
      currentKey={`${CURRENT_SESSION}|${CURRENT_SEMESTER}`}
      generatedAt={new Date().toISOString()}
      rows={registrations.map((r) => ({
        id: r.id,
        session: r.session,
        semester: r.semester,
        level: r.level,
        category: r.category,
        code: r.course.code,
        title: r.course.title,
        units: r.course.units,
        examOfficer: r.confirmedByExamOfficer,
        hod: r.confirmedByHod,
        dean: r.confirmedByDean,
      }))}
    />
  );
}