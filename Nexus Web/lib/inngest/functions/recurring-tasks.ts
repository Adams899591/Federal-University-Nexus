import { inngest } from "@/lib/inngest/client";
import { prisma } from "@/lib/prisma";
import { sendMail } from "@/lib/mailer";
import { sendPush } from "../../../app/api/(mobile)/_lib/push";


// Task 3: every day at 07:00 (Nigeria time), push notification to all students
export const dailyPush = inngest.createFunction(
  // { id: "daily-push", triggers: [{ cron: "TZ=Africa/Lagos 0 7 * * *" }] },
  { id: "daily-push", triggers: [{ cron: "TZ=Africa/Lagos 46 11 * * *" }] },
  async ({ step }) => {
    const tokens = await step.run("fetch-tokens", async () => {
      const students = await prisma.student.findMany({
        where: { pushToken: { not: null } },
        select: { pushToken: true },
      });
      return students.map((s) => s.pushToken).filter((t): t is string => !!t);
    });

    const result = await step.run("send-push", async () => {
      return sendPush(tokens, "Good morning ☀️", "Have a great day at school.", { type: "morning" });
    });

    return { success: true, ...result };
  }
);










//  Note: you can add more recurring task on @/lib/inngest/functions/recurring-tasks their function 
// need to be register here also on the api/inngest/routs.ts

// export const dailyTask = inngest.createFunction(
//   {
//     id: "daily-task",
//     triggers: [{ cron: "20 22 * * *" }], // every day at 09:00 (UTC)
//     //  triggers: [{ cron: "40 8 * * *" }], // every day at 09:40 (UTC)
//   },
//   async ({ step }) => {
//     await step.run("do-daily-work", async () => {
//       //Note:  put your own daily code here, for example cleaning old records
//       console.log("Daily task ran");
//       return { ok: true };
//     });

//     return { success: true };
//   }
// );




// // Task 1: every day at 09:40 (Nigeria time), email all users
// export const dailyTask = inngest.createFunction(
//   // { id: "daily-task", triggers: [{ cron: "TZ=Africa/Lagos 40 9 * * *" }] },
//   { id: "daily-task", triggers: [{ cron: "25 22 * * *" }] },
//   async ({ step }) => {
//     const users = await step.run("fetch-users", async () => {
//       return prisma.user.findMany({ select: { id: true, name: true, email: true } });
//     });

//     for (const user of users) {
//       await step.run(`email-${user.id}`, async () => {
//         const res = await sendMail({
//           to: user.email,
//           subject: "Daily update",
//           html: `<h1>Hello ${user.name}</h1>`,
//         });
//         if (!res.success) throw new Error("Email failed");
//         return { ok: true };
//       });
//     }

//     return { success: true, sent: users.length };
//   }
// );

// // Task 2: every day at 08:00
// export const morningReport = inngest.createFunction(
//   { id: "morning-report", triggers: [{ cron: "26 22 * * *" }] },
//   async ({ step }) => {
//     await step.run("make-report", async () => {
//       // your code here (database, Excel, PDF...)
//       return { ok: true };
//     });
//     return { success: true };
//   }
// );

// // Task 3: every Friday at 23:00
// export const weeklyCleanup = inngest.createFunction(
//   { id: "weekly-cleanup", triggers: [{ cron: "TZ=Africa/Lagos 0 23 * * 5" }] },
//   async ({ step }) => {
//     await step.run("cleanup", async () => {
//       // your code here
//       return { ok: true };
//     });
//     return { success: true };
//   }
// );