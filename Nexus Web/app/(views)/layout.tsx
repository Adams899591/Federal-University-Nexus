import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import PortalShell from "../_components/portal/PortalShell";
import NextTopLoader from "nextjs-toploader";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const studentId = (session?.user as any)?.studentId as string | undefined;
  if (!studentId) redirect("/auth/login");

  const student = await prisma.student.findUnique({
    where: { id: studentId },
    select: { name: true, matricNo: true },
  });
  if (!student) redirect("/auth/login");

  // global notifications (studentId = null) + this student's own
  const notes = await prisma.notification.findMany({
    where: { OR: [{ studentId: null }, { studentId }] },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  return (
  

    <PortalShell
      student={student}
      notifications={notes.map((n) => ({
        id: n.id,
        title: n.title,
        isUrgent: n.isUrgent,
        createdAt: n.createdAt.toISOString(),
      }))}
    >

      {/* Next.js Top Loader */}
      <NextTopLoader
        color="#b8923e"
        height={3}
        showSpinner={false}
        crawlSpeed={200}
        speed={250}
        shadow="0 0 10px #c9a867, 0 0 5px #c9a867"
      />
      
      {children}
    </PortalShell>
  );
}