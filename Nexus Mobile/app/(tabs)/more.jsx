import { useContext, useState } from "react";
import { Image, Modal, Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { UserContext } from "../../context/UserContext";
import { clearSession } from "../../utils/api";

const GREEN = "#0a5c2e";

// flip ready to true when that screen is built
const PROFILE = { href: "/screens/profile", ready: true };

const SERVICES = [
  { title: "Digital Student ID Card", desc: "View and show your ID card", icon: "credit-card", href: "/screens/id-card", ready: true },
  { title: "Hostel Accommodation", desc: "Your hostel and room details", icon: "home", href: "/screens/hostel", ready: false },
  { title: "Exam Clearance Slip", desc: "Check if you are cleared for exams", icon: "file-text", href: "/screens/clearance", ready: false, gold: true },
  { title: "Library & E-Resources", desc: "Books, journals and past questions", icon: "book", href: "/screens/library", ready: false },
  { title: "Help & Support", desc: "Get help with portal issues", icon: "help-circle", href: "/screens/support", ready: false },
];

function tap() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/* ------------------------------- profile card ------------------------------ */
function ProfileCard({ user, onView }) {
  return (
    <View className="overflow-hidden rounded-[20px] bg-[#0a5328] p-4">
      <View className="absolute -right-10 -top-12 h-44 w-44 rounded-full bg-[#0b6030]" />
      <View className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-[#063a1d]/60" />

      <View className="flex-row items-center gap-3">
        <Image
          source={require("../../assets/images/profile.jpg")}
          className="h-[62px] w-[62px] rounded-full border-[3px] border-[#e0c280]"
          resizeMode="cover"
        />
        <View className="flex-1">
          <Text className="text-[19px] font-extrabold text-white" numberOfLines={1}>
            {user?.name ?? "Student"}
          </Text>
          <Text className="mt-px text-[13px] font-bold text-[#e0c280]">Matric No: {user?.matricNo ?? "—"}</Text>
          {!!user?.level && <Text className="mt-0.5 text-xs text-white/85">{user.level} Level</Text>}
        </View>
      </View>

      <Pressable
        onPress={onView}
        className="mt-4 flex-row items-center justify-center gap-1.5 rounded-xl bg-[#c9a867] py-3 active:opacity-80"
      >
        <Feather name="user" size={14} color="#073d1f" />
        <Text className="text-[13px] font-extrabold text-[#073d1f]">View Profile</Text>
      </Pressable>
    </View>
  );
}

/* ------------------------------- service rows ------------------------------ */
function ServiceRow({ item, onPress }) {
  return (
    <Pressable onPress={onPress} className="flex-row items-center gap-3 rounded-2xl bg-white p-3.5 shadow-sm active:opacity-80">
      <View className={`h-11 w-11 items-center justify-center rounded-xl ${item.gold ? "bg-[#f3ead6]" : "bg-[#dcefe3]"}`}>
        <Feather name={item.icon} size={20} color={item.gold ? "#a8812f" : GREEN} />
      </View>
      <View className="flex-1">
        <Text className="text-sm font-extrabold text-slate-900">{item.title}</Text>
        <Text className="mt-0.5 text-xs text-slate-500">{item.desc}</Text>
      </View>
      {item.ready ? (
        <Feather name="chevron-right" size={18} color={GREEN} />
      ) : (
        <View className="rounded-full bg-slate-100 px-2.5 py-1">
          <Text className="text-[10px] font-bold text-slate-500">Soon</Text>
        </View>
      )}
    </Pressable>
  );
}

/* --------------------------------- modals ---------------------------------- */
function SoonModal({ title, onClose }) {
  return (
    <Modal visible={!!title} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable className="flex-1 justify-center bg-black/50 p-6" onPress={onClose}>
        <Pressable className="items-center rounded-[20px] bg-white p-6" onPress={() => {}}>
          <View className="h-14 w-14 items-center justify-center rounded-2xl bg-[#faf3e3]">
            <Feather name="clock" size={26} color="#a8812f" />
          </View>
          <Text className="mt-3 text-lg font-extrabold text-slate-900">Coming soon</Text>
          <Text className="mt-1 text-center text-sm text-slate-600">
            {title} will be available in the mobile app soon.
          </Text>
          <Pressable onPress={onClose} className="mt-5 w-full items-center rounded-xl bg-[#0a5c2e] py-3 active:opacity-80">
            <Text className="font-extrabold text-white">Okay</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function LogoutModal({ visible, busy, onCancel, onConfirm }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable className="flex-1 justify-center bg-black/50 p-6" onPress={onCancel}>
        <Pressable className="items-center rounded-[20px] bg-white p-6" onPress={() => {}}>
          <View className="h-14 w-14 items-center justify-center rounded-2xl bg-red-100">
            <Feather name="log-out" size={26} color="#dc2626" />
          </View>
          <Text className="mt-3 text-lg font-extrabold text-slate-900">Log out?</Text>
          <Text className="mt-1 text-center text-sm text-slate-600">Are you sure you want to log out?</Text>

          <View className="mt-5 w-full flex-row gap-3">
            <Pressable
              onPress={onCancel}
              disabled={busy}
              className="flex-1 items-center rounded-xl bg-slate-100 py-3 active:opacity-80"
            >
              <Text className="font-extrabold text-slate-700">Cancel</Text>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              disabled={busy}
              className={`flex-1 items-center rounded-xl bg-red-600 py-3 active:opacity-80 ${busy ? "opacity-70" : ""}`}
            >
              <Text className="font-extrabold text-white">{busy ? "Logging out..." : "Yes, Log Out"}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/* ----------------------------------- screen -------------------------------- */
export default function MoreScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, setUser } = useContext(UserContext);
  const [soon, setSoon] = useState(null); // title of the "coming soon" service
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  function openItem(item) {
    tap();
    if (item.ready) router.push(item.href);
    else setSoon(item.title);
  }

  function viewProfile() {
    tap();
    if (PROFILE.ready) router.push(PROFILE.href);
    else setSoon("Your profile");
  }

  async function logout() {
    setLoggingOut(true);
    try {
      await clearSession(); // deletes the token and the saved user
      setUser(null);
      router.replace("/");
    } finally {
      setLoggingOut(false);
      setConfirmLogout(false);
    }
  }

  return (
    <View className="flex-1 bg-[#eef5f0]">
      <StatusBar style="light" />

      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-[18px] px-4 pb-7"
        contentContainerStyle={{ paddingTop: insets.top + 12 }}
        showsVerticalScrollIndicator={false}
      >
        <View>
          <Text className="text-2xl font-extrabold tracking-tight text-slate-900">More</Text>
          <Text className="mt-0.5 text-[13px] text-slate-500">Your profile and student services.</Text>
        </View>

        <ProfileCard user={user} onView={viewProfile} />

        <View>
          <Text className="mb-2.5 text-base font-extrabold text-slate-900">Student Services</Text>
          <View className="gap-2.5">
            {SERVICES.map((item) => (
              <ServiceRow key={item.title} item={item} onPress={() => openItem(item)} />
            ))}
          </View>
        </View>

        <Pressable
          onPress={() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            setConfirmLogout(true);
          }}
          className="flex-row items-center justify-center gap-2 rounded-2xl border border-red-200 bg-white py-3.5 active:opacity-80"
        >
          <Feather name="log-out" size={18} color="#dc2626" />
          <Text className="text-[15px] font-extrabold text-red-600">Log Out</Text>
        </Pressable>

        <Text className="text-center text-xs text-slate-400">Federal University Dutsin-Ma • Student Portal</Text>
      </ScrollView>

      <View pointerEvents="none" className="absolute inset-x-0 top-0 bg-[#0a5c2e]" style={{ height: insets.top }} />

      <SoonModal title={soon} onClose={() => setSoon(null)} />
      <LogoutModal
        visible={confirmLogout}
        busy={loggingOut}
        onCancel={() => setConfirmLogout(false)}
        onConfirm={logout}
      />
    </View>
  );
}