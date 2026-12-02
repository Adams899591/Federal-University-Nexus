//  this file is no longer in use, the push notification functionality has been moved to the inngest function in lib/inngest/functions/recurring-tasks.ts

// import { NextResponse } from "next/server";
// import { prisma } from "@/lib/prisma";
// import { sendPush } from "../_lib/push";
 
// function buildMessage(type, name) {
//   const first = (name || "Student").split(" ")[0];

//   if (type === "birthday") {
//     return { title: "Happy Birthday! 🎉", body: `Happy birthday ${first}! Wishing you a wonderful year ahead from all of us at FUDMA.` };
//   }
//   if (type === "reminder") {
//     return { title: "Reminder ⏰", body: `Hi ${first}, don't forget to check your timetable and clearance status today.` };
//   }
//   return { title: "Good morning ☀️", body: `Good morning ${first}! Have a great day at school.` };
// }

// export async function GET(request) {
//   const { searchParams } = new URL(request.url);

//   if (searchParams.get("key") !== process.env.PUSH_SECRET) {
//     return NextResponse.json({ message: "Forbidden" }, { status: 403 });
//   }

//   const type = searchParams.get("type") || "morning";
//   const matricNo = searchParams.get("matricNo");

//   // one student if matricNo is given, otherwise every student that has a token
//   const students = await prisma.student.findMany({
//     where: {
//       pushToken: { not: null },
//       ...(matricNo ? { matricNo: matricNo.toUpperCase() } : {}),
//     },
//     include: { user: true },
//   });

//   if (students.length === 0) {
//     return NextResponse.json({ message: "No student with a push token found." }, { status: 404 });
//   }

//   const results = [];
//   for (const s of students) {
//     const msg = buildMessage(type, s.user?.name);
//     const r = await sendPush([s.pushToken], msg.title, msg.body, { type });
//     results.push({ matricNo: s.matricNo, ...r });
//   }

//   return NextResponse.json({ type, results });
// }