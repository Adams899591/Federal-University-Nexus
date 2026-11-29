import {NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CURRENT_SESSION, CURRENT_SEMESTER } from "../../../_lib/academic";
import { getStudentId } from "../_lib/token";

const MIN_UNITS = 15;
const MAX_UNITS = 24;

export async function GET(request: NextRequest) {
  const studentId = await getStudentId(request);
  if (!studentId) return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });

  const regs = await prisma.registration.findMany({
    where: { studentId, status: "REGISTERED" },
    orderBy: [{ session: "desc" }, { semester: "desc" }],
    select: {
      session: true,
      semester: true,
      category: true,
      confirmedByExamOfficer: true,
      confirmedByHod: true,
      confirmedByDean: true,
      course: { select: { id: true, code: true, title: true, units: true } },
    },
  });

  // group the registrations by session + semester (newest first)
  const map = new Map();
  for (const r of regs) {
    const key = `${r.session}|${r.semester}`;
    if (!map.has(key)) map.set(key, { session: r.session, semester: r.semester, rows: [] });
    map.get(key).rows.push(r);
  }

  const terms = [...map.values()].map((t) => ({
    session: t.session,
    semester: t.semester,
    units: t.rows.reduce((sum, r) => sum + r.course.units, 0),
    approvals: {
      examOfficer: t.rows.every((r) => r.confirmedByExamOfficer),
      hod: t.rows.every((r) => r.confirmedByHod),
      dean: t.rows.every((r) => r.confirmedByDean),
    },
    courses: t.rows
      .map((r) => ({
        id: r.course.id,
        code: r.course.code,
        title: r.course.title,
        units: r.course.units,
        category: r.category,
      }))
      .sort((a, b) => a.code.localeCompare(b.code)),
  }));

  // always show the current semester, even before any course is registered
  if (!map.has(`${CURRENT_SESSION}|${CURRENT_SEMESTER}`)) {
    terms.unshift({
      session: CURRENT_SESSION,
      semester: CURRENT_SEMESTER,
      units: 0,
      approvals: { examOfficer: false, hod: false, dean: false },
      courses: [],
    });
  }

  return NextResponse.json({ minUnits: MIN_UNITS, maxUnits: MAX_UNITS, terms });
}