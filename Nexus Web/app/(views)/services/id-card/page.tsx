import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { CURRENT_SESSION } from "../../../_lib/academic";
import IdCardClient from "./IdCardClient";

export default async function IdCardPage() {
  const session = await auth();
  const studentId = (session?.user as any)?.studentId as string | undefined;
  if (!studentId) redirect("/auth/login");

  // student + their digital ID (digital_ids table)
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    include: { digitalId: true },
  });
  if (!student) redirect("/auth/login");

  const card = student.digitalId;

  return (
    <IdCardClient
      student={{
        name: student.name,
        matricNo: student.matricNo,
        department: student.department,
        level: student.currentLevel,
      }}
      card={
        card
          ? {
              cardNo: card.cardNo,
              securityCode: card.securityCode,
              barcode: card.barcode,
              status: card.status,
              expiryDate: card.expiryDate.toISOString(),
            }
          : null
      }
      session={CURRENT_SESSION}
    />
  );
}