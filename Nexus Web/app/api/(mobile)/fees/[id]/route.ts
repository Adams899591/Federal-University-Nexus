import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStudentId } from "../../_lib/token";

export async function GET(request, { params }) {
  const studentId = await getStudentId(request);
  if (!studentId) return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });

  const { id } = await params;

  // only this student's own fee record can be opened
  const fee = await prisma.fee.findFirst({ where: { id, studentId } });
  if (!fee) return NextResponse.json({ message: "Fee record not found." }, { status: 404 });

  return NextResponse.json({
    id: fee.id,
    session: fee.session,
    semester: fee.semester,
    status: fee.status,
    reference: fee.reference,
    paidAt: fee.paidAt ? fee.paidAt.toISOString() : null,
    items: [
      { label: "Tuition & Registration", amount: fee.tuition },
      { label: "ICT & Technology Levy", amount: fee.ictLevy },
      { label: "Departmental & Faculty Dues", amount: fee.deptDues },
      { label: "Library & Identity Fees", amount: fee.libraryFees },
    ],
    totalFee: fee.totalFee,
    amountPaid: fee.amountPaid,
    balance: fee.balance,
  });
}