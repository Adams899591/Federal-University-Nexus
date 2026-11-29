import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { prisma } from "@/lib/prisma";
import { signToken } from "../_lib/token";

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const identifier = String(body.identifier ?? "").trim();
  const password = String(body.password ?? "");

  if (!identifier || !password) {
    return NextResponse.json({ message: "Enter your email or matric number and password." }, { status: 422 });
  }

  // email (users table) or matric number (students table)
  const student = await prisma.student.findFirst({
    where: identifier.includes("@")
      ? { user: { email: identifier.toLowerCase() } }
      : { matricNo: identifier.toUpperCase() },
    include: { user: true },
  });

  const valid =
    student && student.user.role === "STUDENT" && (await bcrypt.compare(password, student.user.passwordHash));

  if (!valid) {
    return NextResponse.json({ message: "These credentials do not match our records." }, { status: 401 });
  }

  const token = await signToken(student.id);
  return NextResponse.json({
    token,
    student: { id: student.id, name: student.name, matricNo: student.matricNo, level: student.currentLevel },
  });
}