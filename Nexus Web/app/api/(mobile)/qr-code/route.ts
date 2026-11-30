import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { getStudentId } from "../_lib/token";

export async function GET(request) {
  const studentId = await getStudentId(request);
  if (!studentId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  // give the student a code only if they don't have one yet
  await prisma.student.updateMany({
    where: { id: studentId, qrCode: null },
    data: { qrCode: randomUUID() },
  });

  const student = await prisma.student.findUnique({
    where: { id: studentId },
    select: { name: true, matricNo: true, currentLevel: true, qrCode: true },
  });

  if (!student) {
    return NextResponse.json({ message: "Student not found" }, { status: 404 });
  }

  return NextResponse.json(student);
}