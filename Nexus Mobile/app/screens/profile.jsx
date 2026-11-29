import { useCallback, useContext, useEffect, useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { UserContext } from "../../context/UserContext";
import { api, clearSession } from "../../utils/api";

/* --------------------------------- helpers -------------------------------- */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const titleCase = (s) => s.charAt(0) + s.slice(1).toLowerCase();

function fmtExpiry(iso) {
  const d = new Date(iso);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

const STATUS = {
  ACTIVE: { label: "Active", box: "bg-emerald-400/20 border-emerald-300/40", text: "text-emerald-100" },
  GRADUATED: { label: "Graduated", box: "bg-sky-400/20 border-sky-300/40", text: "text-sky-100" },
  SUSPENDED: { label: "Suspended", box: "bg-red-400/20 border-red-300/40", text: "text-red-100" },
  WITHDRAWN: { label: "Withdrawn", box: "bg-slate-400/20 border-slate-300/40", text: "text-slate-100" },
};

function Skeleton({ className }) {
  const o = useSharedValue(0.5);
  useEffect(() => {
    o.value = withRepeat(withTiming(1, { duration: 800 }), -1, true);
  }, []);
  const anim = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View className={`rounded-2xl bg-[#d3e3d9] ${className}`} style={anim} />;
}

/* ------------------------------ profile header ----------------------------- */
function ProfileHeader({ p }) {
  const st = STATUS[p.status] ?? STATUS.ACTIVE;
  return (
    <View className="overflow-hidden rounded-[20px] bg-[#0a5328] p-4">
      <View className="absolute -right-10 -top-12 h-44 w-44 rounded-full bg-[#0b6030]" />
      <View className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-[#063a1d]/60" />

      <View className="flex-row items-center gap-4">
        <Image
          source={require("../../assets/images/profile.jpg")}
          className="h-[72px] w-[72px] rounded-full border-[3px] border-[#c9a867]"
          resizeMode="cover"
        />
        <View className="flex-1">
          <Text className="text-xl font-extrabold leading-6 text-white">{p.name}</Text>
          <Text className="mt-0.5 text-[13px] font-bold text-[#e0c280]">Matric No: {p.matricNo}</Text>
          <Text className="mt-1 text-xs text-white/85" numberOfLines={1}>
            {p.department} • {p.level}L
          </Text>
          <View className={`mt-2 self-start rounded-full border px-3 py-0.5 ${st.box}`}>
            <Text className={`text-[11px] font-bold ${st.text}`}>{st.label} Student</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

function ReadOnlyNote() {
  return (
    <View className="flex-row items-start gap-3 rounded-xl bg-[#faf3e3] px-4 py-3">
      <Feather name="lock" size={15} color="#7a5d1c" style={{ marginTop: 2 }} />
      <Text className="flex-1 text-xs text-[#7a5d1c]">
        These details are managed by the university and can&apos;t be changed here.
      </Text>
    </View>
  );
}

/* ---------------------------------- fields --------------------------------- */
function Field({ label, value }) {
  return (
    <View className="rounded-xl bg-[#f6faf7] px-4 py-3">
      <Text className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</Text>
      {value ? (
        <Text className="mt-1 text-[15px] font-bold text-slate-900">{value}</Text>
      ) : (
        <Text className="mt-1 text-[15px] font-medium text-slate-400">Not available</Text>
      )}
    </View>
  );
}

function Section({ title, icon, children }) {
  return (
    <View className="rounded-[18px] bg-white p-4 shadow-sm">
      <View className="flex-row items-center gap-3">
        <View className="h-9 w-9 items-center justify-center rounded-lg bg-[#dcefe3]">
          <Feather name={icon} size={18} color="#0a5c2e" />
        </View>
        <Text className="text-base font-extrabold text-slate-900">{title}</Text>
      </View>
      <View className="mt-3 gap-2.5">{children}</View>
    </View>
  );
}

/* ----------------------------------- screen -------------------------------- */
export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setUser } = useContext(UserContext);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  // keep content inside the safe area on all four sides (notch, gesture bar, rounded corners)
  const sideLeft = Math.max(insets.left, 16);
  const sideRight = Math.max(insets.right, 16);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/profile");
      setData(res.data);
      setError("");
    } catch (e) {
      if (e?.response?.status === 401) {
        await clearSession();
        setUser(null);
        router.replace("/");
        return;
      }
      setError(e?.response?.data?.message ?? "Couldn't load your profile. Check your connection and try again.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <View className="flex-1 bg-[#eef5f0]">
      <StatusBar style="light" />

      {/* green header with back button */}
      <View
        className="bg-[#0a5c2e] pb-4"
        style={{ paddingTop: insets.top + 8, paddingLeft: sideLeft, paddingRight: sideRight }}
      >
        <View className="flex-row items-center gap-3">
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.back();
            }}
            hitSlop={10}
            className="h-9 w-9 items-center justify-center rounded-full bg-white/15"
          >
            <Feather name="arrow-left" size={20} color="#ffffff" />
          </Pressable>
          <Text className="text-lg font-extrabold text-white">My Profile</Text>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-[18px] py-5"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24, paddingLeft: sideLeft, paddingRight: sideRight }}
        showsVerticalScrollIndicator={false}
      >
        {!data && !error && (
          <View className="gap-4">
            <Skeleton className="h-[130px]" />
            <Skeleton className="h-[200px]" />
            <Skeleton className="h-[260px]" />
          </View>
        )}

        {!data && !!error && (
          <View className="items-center gap-3 rounded-[18px] bg-white px-4 py-7 shadow-sm">
            <Feather name="wifi-off" size={30} color="#dc2626" />
            <Text className="text-center text-slate-600">{error}</Text>
            <Pressable onPress={load} className="rounded-xl bg-[#0a5c2e] px-6 py-3 active:opacity-80">
              <Text className="font-extrabold text-white">Try again</Text>
            </Pressable>
          </View>
        )}

        {data && (
          <>
            <ProfileHeader p={data} />
            <ReadOnlyNote />

            <Section title="Personal Information" icon="user">
              <Field label="Full Name" value={data.name} />
              <Field label="Matric Number" value={data.matricNo} />
              <Field label="Email Address" value={data.email} />
            </Section>

            <Section title="Academic Information" icon="award">
              <Field label="Programme" value={data.programme} />
              <Field label="Department" value={data.department} />
              <Field label="Faculty" value={data.faculty} />
              <Field label="Current Level" value={`${data.level} Level`} />
              <Field label="Entry Session" value={data.entrySession} />
              <Field label="Academic Status" value={titleCase(data.status)} />
              <Field label="Current CGPA" value={data.cgpa !== null ? data.cgpa.toFixed(2) : null} />
            </Section>

            <Section title="Campus Records" icon="credit-card">
              <Field label="Digital ID Card No" value={data.idCardNo} />
              <Field label="ID Card Status" value={data.idStatus ? titleCase(data.idStatus) : null} />
              <Field label="ID Card Expiry" value={data.idExpiry ? fmtExpiry(data.idExpiry) : null} />
              <Field label="Hostel Accommodation" value={data.hostel} />
            </Section>
          </>
        )}
      </ScrollView>
    </View>
  );
}