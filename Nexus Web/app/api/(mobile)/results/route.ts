import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStudentId } from "../_lib/token";

function degreeClass(cgpa) {
  if (cgpa >= 4.5) return "First Class";
  if (cgpa >= 3.5) return "Second Class Upper";
  if (cgpa >= 2.4) return "Second Class Lower";
  if (cgpa >= 1.5) return "Third Class";
  return "Pass";
}

export async function GET(request) {
  const studentId = await getStudentId(request);
  if (!studentId) return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });

  // newest first
  const rows = await prisma.semesterResult.findMany({
    where: { studentId },
    orderBy: [{ session: "desc" }, { semester: "desc" }],
    select: { id: true, session: true, semester: true, level: true, tcr: true, tce: true, tgp: true, gpa: true, cgpa: true },
  });

  const cgpa = rows.length ? rows[0].cgpa : null;

  return NextResponse.json({
    cgpa,
    degreeClass: cgpa === null ? null : degreeClass(cgpa),
    totalUnitsEarned: rows.reduce((sum, r) => sum + r.tce, 0),
    semesters: rows,
  });
}