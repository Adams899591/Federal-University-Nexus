import {NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CURRENT_SESSION } from "../../../_lib/academic";
import { getStudentId } from "../_lib/token";

export async function GET(request: NextRequest) {
  const studentId = await getStudentId(request);
  if (!studentId) return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });

  const student = await prisma.student.findUnique({
    where: { id: studentId },
    select: { name: true, matricNo: true, department: true, currentLevel: true, digitalId: true },
  });

  if (!student || !student.digitalId) {
    return NextResponse.json({ message: "No ID card has been issued to you yet." }, { status: 404 });
  }

  const card = student.digitalId;
  return NextResponse.json({
    name: student.name,
    matricNo: student.matricNo,
    department: student.department,
    level: student.currentLevel,
    session: CURRENT_SESSION,
    cardNo: card.cardNo,
    securityCode: card.securityCode,
    barcode: card.barcode,
    expiry: card.expiryDate.toISOString(),
    status: card.status,
  });
}