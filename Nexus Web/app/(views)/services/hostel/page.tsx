import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { CURRENT_SESSION } from "../../../_lib/academic";
import HostelClient from "./HostelClient";

export default async function HostelPage() {
  const session = await auth();
  const studentId = (session?.user as any)?.studentId as string | undefined;
  if (!studentId) redirect("/auth/login");

  const rows = await prisma.accommodation.findMany({
    where: { studentId },
    orderBy: { session: "desc" },
  });

  const allocations = rows.map((r) => ({
    id: r.id,
    session: r.session,
    hostelName: r.hostelName,
    roomNo: r.roomNo,
    occupancy: r.occupancy,
    status: r.status,
    allocatedAt: r.allocatedAt.toISOString(),
  }));

  return <HostelClient currentSession={CURRENT_SESSION} allocations={allocations} />;
}