//  Note: this is the function that send push notiication to firebase 
import axios from "axios";
import { prisma } from "@/lib/prisma";

const EXPO_URL = "https://exp.host/--/api/v2/push/send";

export async function sendPush(tokens, title, body, data = {}) {
  const valid = tokens.filter((t) => typeof t === "string" && t.startsWith("Expo"));
  let sent = 0;
  let failed = 0;

  // Expo accepts up to 100 messages per request
  for (let i = 0; i < valid.length; i += 100) {
    const chunk = valid.slice(i, i + 100);
    const messages = chunk.map((to) => ({
      to,
      title,
      body,
      data,
      sound: "default",
      channelId: "default",
    }));

    const res = await axios.post(EXPO_URL, messages, {
      headers: { Accept: "application/json", "Content-Type": "application/json" },
    });

    const tickets = res.data.data;
    for (let j = 0; j < tickets.length; j++) {
      if (tickets[j].status === "ok") {
        sent++;
      } else {
        console.error("Failed to send push notification:", tickets[j]);
        failed++;
        // phone uninstalled the app or token is dead: forget it
        if (tickets[j].details?.error === "DeviceNotRegistered") {
          await prisma.student.updateMany({ where: { pushToken: chunk[j] }, data: { pushToken: null } });
        }
      }
    }
  }

  return { sent, failed };
}