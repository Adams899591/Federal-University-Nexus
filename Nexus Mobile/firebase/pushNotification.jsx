import { useEffect } from "react";
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import { api, clearSession } from "../utils/api";

/* 1. show the notification even when the app is open */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/* 2. ask permission and get this phone's push token (your code) */
export async function registerForPushNotificationsAsync() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#0a5c2e",
    });
  }

  if (!Device.isDevice) {
    throw new Error("Must use physical device for push notifications");
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== "granted") {
    throw new Error("Permission not granted to get push token for push notification!");
  }

  const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
  if (!projectId) {
    throw new Error("Project ID not found");
  }

  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  console.log("PUSH TOKEN:", token);
  return token;
}

/* 3. send the token to Next.js so the server knows this phone */
export async function savePushToken(token) {
  await api.post("/push-token", { token });
  console.log("Token was sent to the server");
}
 
/* 4. one hook: register, save, and listen */
export function usePushNotifications() {
  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const token = await registerForPushNotificationsAsync();
        if (alive && token) await savePushToken(token);
      } catch (e) {
        console.log("PUSH SETUP:", e?.message);
      }
    })();

    // a notification arrived while the app is open
    const received = Notifications.addNotificationReceivedListener((n) => {
      console.log("RECEIVED:", n.request.content.title);
    });

    // the student tapped a notification
    const tapped = Notifications.addNotificationResponseReceivedListener((r) => {
      console.log("TAPPED:", r.notification.request.content.data);
    });

    return () => {
      alive = false;
      received.remove();
      tapped.remove();
    };
  }, []);
}