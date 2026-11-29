import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStudentId } from "../_lib/token";

export async function GET(request) {
  const studentId = await getStudentId(request);
  if (!studentId) return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });

  // newest first
  const fees = await prisma.fee.findMany({
    where: { studentId },
    orderBy: [{ session: "desc" }, { semester: "desc" }],
    select: { id: true, session: true, semester: true, totalFee: true, amountPaid: true, balance: true, status: true },
  });

  return NextResponse.json({
    totals: {
      totalFees: fees.reduce((sum, f) => sum + f.totalFee, 0),
      totalPaid: fees.reduce((sum, f) => sum + f.amountPaid, 0),
      outstanding: fees.reduce((sum, f) => sum + f.balance, 0),
    },
    fees,
  });
}