import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CURRENT_SESSION } from "../../../_lib/academic";
import { getStudentId } from "../_lib/token";

export async function GET(request) {
  const studentId = await getStudentId(request);
  if (!studentId) return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });

  const student = await prisma.student.findUnique({
    where: { id: studentId },
    include: {
      user: { select: { email: true } },
      digitalId: true,
      accommodations: { where: { session: CURRENT_SESSION }, take: 1 }, // hostel for this session
      semesterResults: { orderBy: [{ session: "desc" }, { semester: "desc" }], take: 1 }, // latest CGPA
    },
  });
  if (!student) return NextResponse.json({ message: "Student not found." }, { status: 404 });

  const hostel = student.accommodations[0];
  const latest = student.semesterResults[0];
  const card = student.digitalId;

  return NextResponse.json({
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
  });
}