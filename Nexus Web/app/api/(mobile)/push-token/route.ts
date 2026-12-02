import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStudentId } from "../_lib/token";

export async function POST(request) {
  const studentId = await getStudentId(request);
  if (!studentId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { token } = await request.json();
  if (!token || !String(token).startsWith("Expo")) {
    return NextResponse.json({ message: "Invalid push token" }, { status: 400 });
  }

  // if this phone was used by another student before, take the token away from them
  await prisma.student.updateMany({
    where: { pushToken: token, NOT: { id: studentId } },
    data: { pushToken: null },
  });

  await prisma.student.update({
    where: { id: studentId },
    data: { pushToken: token },
  });

  return NextResponse.json({ ok: true });
}