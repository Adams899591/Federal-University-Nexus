import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { CURRENT_SESSION, CURRENT_SEMESTER } from "@/app/_lib/academic";
import TimetableClient from "./TimetableClient";

export default async function TimetablePage() {
  const session = await auth();
  const studentId = (session?.user as any)?.studentId as string | undefined;
  if (!studentId) redirect("/auth/login");

  // courses this student registered in the current semester
  const registrations = await prisma.registration.findMany({
    where: {
      studentId,
      session: CURRENT_SESSION,
      semester: CURRENT_SEMESTER,
      status: "REGISTERED",
    },
    select: { courseId: true },
  });
  const courseIds = registrations.map((r) => r.courseId);

  // lecture + exam slots of those courses, with the lecturer
  const slots = await prisma.timetable.findMany({
    where: { courseId: { in: courseIds } },
    include: {
      course: {
        select: {
          code: true,
          title: true,
          units: true,
          lecturer: { select: { name: true, title: true } },
        },
      },
    },
  });

  return (
    <TimetableClient
      semesterLabel={`${CURRENT_SEMESTER === "FIRST" ? "1st" : "2nd"} Semester ${CURRENT_SESSION}`}
      slots={slots.map((s) => ({
        id: s.id,
        type: s.type,
        day: s.day,
        date: s.date ? s.date.toISOString() : null,
        startTime: s.startTime,
        endTime: s.endTime,
        venue: s.venue,
        code: s.course.code,
        title: s.course.title,
        units: s.course.units,
        lecturer: `${s.course.lecturer.title ? s.course.lecturer.title + " " : ""}${s.course.lecturer.name}`,
      }))}
    />
  );
}