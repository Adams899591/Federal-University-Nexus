import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { CURRENT_SESSION } from "@/app/_lib/academic";
import ProfileClient from "./ProfileClient";

export default async function ProfilePage() {
  const session = await auth();
  const studentId = (session?.user as any)?.studentId as string | undefined;
  if (!studentId) redirect("/auth/login");

  const student = await prisma.student.findUnique({
    where: { id: studentId },
    include: {
      user: { select: { email: true } }, // email lives on the users table
      digitalId: true,
      // hostel for the current session only
      accommodations: { where: { session: CURRENT_SESSION }, take: 1 },
      // latest semester summary -> current CGPA
      semesterResults: { orderBy: [{ session: "desc" }, { semester: "desc" }], take: 1 },
    },
  });
  if (!student) redirect("/auth/login");

  const hostel = student.accommodations[0];
  const latest = student.semesterResults[0];
  const card = student.digitalId;

  return (
    <ProfileClient
      profile={{
        name: student.name,
        matricNo: student.matricNo,
        email: student.user.email,
        programme: student.programme,
        department: student.department,
        faculty: student.faculty,
        level: student.currentLevel,
        entrySession: student.entrySession,
        status: student.status,
        cgpa: latest ? latest.cgpa : null,
        idCardNo: card ? card.cardNo : null,
        idStatus: card ? card.status : null,
        idExpiry: card ? card.expiryDate.toISOString() : null,
        hostel: hostel ? `${hostel.hostelName}, Room ${hostel.roomNo}` : null,
      }}
    />
  );
}