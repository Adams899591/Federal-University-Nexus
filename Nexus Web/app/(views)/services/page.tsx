import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { CURRENT_SESSION } from "@/app/_lib/academic";
import ServicesClient from "./ServicesClient";

export default async function ServicesPage() {
  const session = await auth();
  const studentId = (session?.user as any)?.studentId as string | undefined;
  if (!studentId) redirect("/auth/login");

  const student = await prisma.student.findUnique({
    where: { id: studentId },
    select: { name: true, matricNo: true, department: true, faculty: true, currentLevel: true },
  });
  if (!student) redirect("/auth/login");

  return (
    <ServicesClient
      student={{
        name: student.name,
        matricNo: student.matricNo,
        department: student.department,
        faculty: student.faculty,
        level: student.currentLevel,
      }}
      session={CURRENT_SESSION}
    />
  );
}