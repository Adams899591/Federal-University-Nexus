import { useCallback, useContext, useEffect, useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { UserContext } from "../../context/UserContext";
import { api, clearSession } from "../../utils/api";

/* --------------------------------- helpers -------------------------------- */
const naira = (n) => `₦${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
const semesterName = (s) => (s === "FIRST" ? "First Semester" : "Second Semester");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function fmtDate(iso) {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

const clearanceNo = (d) => `CLR/${d.student.matricNo}/${d.session}/${d.semester === "FIRST" ? "1" : "2"}`;

// the three requirements, worked out from the data
function buildChecks(d) {
  const feePaid = d.fee?.status === "PAID";
  return [
    {
      key: "fees",
      icon: "credit-card",
      title: "School Fees",
      ok: feePaid,
      detail: !d.fee
        ? "No fee record found for this semester."
        : feePaid
        ? "Fully paid for this semester."
        : `Outstanding balance of ${naira(d.fee.balance)}.`,
    },
    {
      key: "units",
      icon: "clipboard",
      title: "Course Registration",
      ok: d.units >= d.minUnits,
      detail: `${d.units} units registered (minimum ${d.minUnits}).`,
    },
    {
      key: "approval",
      icon: "shield",
      title: "Registration Approval",
      ok: d.approved,
      detail: d.approved ? "Approved by Exam Officer, HOD and Dean." : "Waiting for Exam Officer, HOD and Dean approval.",
    },
  ];
}

function Skeleton({ className }) {
  const o = useSharedValue(0.5);
  useEffect(() => {
    o.value = withRepeat(withTiming(1, { duration: 800 }), -1, true);
  }, []);
  const anim = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View className={`rounded-2xl bg-[#d3e3d9] ${className}`} style={anim} />;
}

/* ------------------------------- status card ------------------------------- */
function StatusCard({ d, cleared }) {
  return (
    <View className={`overflow-hidden rounded-[20px] p-4 ${cleared ? "bg-[#0a5328]" : "bg-[#8a2f10]"}`}>
      <View className={`absolute -right-10 -top-12 h-44 w-44 rounded-full ${cleared ? "bg-[#0b6030]" : "bg-[#9a3412]"}`} />
      <View className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-black/15" />

      <View className="flex-row items-center gap-3.5">
        <View className="h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
          <Feather name={cleared ? "check-circle" : "x-circle"} size={30} color={cleared ? "#e0c280" : "#f5c9a8"} />
        </View>
        <View className="flex-1">
          <Text className="text-[11px] font-bold tracking-widest text-[#e0c280]">
            {d.session} • {semesterName(d.semester).toUpperCase()}
          </Text>
          <Text className="text-2xl font-extrabold text-white">{cleared ? "Cleared for Exams" : "Not Yet Cleared"}</Text>
          <Text className="mt-0.5 text-xs text-white/85">
            {cleared
              ? "You have met every requirement to sit for examinations."
              : "Complete the requirements below to get your clearance slip."}
          </Text>
        </View>
      </View>
    </View>
  );
}

/* -------------------------------- checklist -------------------------------- */
function Checklist({ checks }) {
  return (
    <View className="rounded-[18px] bg-white p-3.5 shadow-sm">
      <Text className="mb-2.5 text-base font-extrabold text-slate-900">Clearance Requirements</Text>
      <View className="gap-2.5">
        {checks.map((c) => (
          <View
            key={c.key}
            className={`flex-row items-center gap-3 rounded-xl px-3.5 py-3 ${c.ok ? "bg-[#f3f8f5]" : "bg-red-50"}`}
          >
            <View className={`h-9 w-9 items-center justify-center rounded-lg ${c.ok ? "bg-[#dcefe3]" : "bg-red-100"}`}>
              <Feather name={c.icon} size={18} color={c.ok ? "#0a5c2e" : "#dc2626"} />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-bold text-slate-900">{c.title}</Text>
              <Text className="mt-0.5 text-xs text-slate-600">{c.detail}</Text>
            </View>
            <Feather name={c.ok ? "check-circle" : "x-circle"} size={22} color={c.ok ? "#059669" : "#ef4444"} />
          </View>
        ))}
      </View>
    </View>
  );
}

/* ------------------------------ clearance slip ------------------------------ */
function SlipRow({ label, value }) {
  return (
    <View className="flex-row justify-between gap-3 border-b border-slate-100 py-2.5">
      <Text className="text-xs font-semibold text-slate-500">{label}</Text>
      <Text className="flex-1 text-right text-[13px] font-bold text-slate-900">{value}</Text>
    </View>
  );
}

function Slip({ d }) {
  const qr = [
    "FUDMA EXAM CLEARANCE",
    `Name: ${d.student.name}`,
    `Matric: ${d.student.matricNo}`,
    `Session: ${d.session} ${semesterName(d.semester)}`,
    `Clearance No: ${clearanceNo(d)}`,
    "Status: CLEARED",
  ].join("\n");

  return (
    <View className="overflow-hidden rounded-[18px] bg-white shadow-sm">
      <View className="items-center bg-[#0a5c2e] px-4 py-4">
        <Image
          source={require("../../assets/images/logo.jpg")}
          className="h-14 w-14 rounded-full"
          resizeMode="cover"
        />
        <Text className="mt-2 text-base font-extrabold text-white">FEDERAL UNIVERSITY NEXUS</Text>
        <Text className="mt-0.5 text-[11px] font-bold tracking-[3px] text-[#e0c280]">EXAMINATION CLEARANCE SLIP</Text>
      </View>

      <View className="px-4 pb-4 pt-3">
        <View className="flex-row justify-between">
          <Text className="text-[11px] text-slate-500">
            No: <Text className="font-bold text-slate-900">{clearanceNo(d)}</Text>
          </Text>
        </View>
        <Text className="mt-0.5 text-[11px] text-slate-500">
          Issued: <Text className="font-bold text-slate-900">{fmtDate(d.issuedAt)}</Text>
        </Text>

        <View className="mt-1">
          <SlipRow label="Full Name" value={d.student.name} />
          <SlipRow label="Matric Number" value={d.student.matricNo} />
          <SlipRow label="Programme" value={d.student.programme} />
          <SlipRow label="Department" value={d.student.department} />
          <SlipRow label="Level" value={`${d.student.currentLevel} Level`} />
          <SlipRow label="Session" value={`${d.session} • ${semesterName(d.semester)}`} />
        </View>

        <View className="mt-3 flex-row gap-2">
          {["Fees paid", `${d.units} units`, "Approved"].map((t) => (
            <View key={t} className="flex-1 flex-row items-center justify-center gap-1 rounded-lg bg-[#f3f8f5] py-2">
              <Feather name="check" size={12} color="#0a5c2e" />
              <Text className="text-[11px] font-bold text-[#0a5c2e]">{t}</Text>
            </View>
          ))}
        </View>

        <View className="mt-5 flex-row items-end justify-between">
          <View className="flex-1 pr-3">
            <View className="-rotate-6 self-start rounded-lg border-4 border-[#0a5c2e] px-4 py-1">
              <Text className="text-2xl font-extrabold tracking-widest text-[#0a5c2e]">CLEARED</Text>
            </View>
            <Text className="mt-3 text-[10.5px] leading-[15px] text-slate-500">
              The student named above has met all requirements and is cleared to sit for the examinations of this
              session and semester.
            </Text>
          </View>
          <View className="rounded-lg border border-slate-200 bg-white p-1.5">
            <QRCode value={qr} size={92} color="#0f172a" backgroundColor="#ffffff" />
          </View>
        </View>
      </View>
    </View>
  );
}

/* ----------------------------------- screen -------------------------------- */
export default function ClearanceScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setUser } = useContext(UserContext);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  // keep content inside the safe area on all four sides
  const sideLeft = Math.max(insets.left, 16);
  const sideRight = Math.max(insets.right, 16);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/clearance");
      setData(res.data);
      setError("");
    } catch (e) {
      if (e?.response?.status === 401) {
        await clearSession();
        setUser(null);
        router.replace("/");
        return;
      }
      setError(e?.response?.data?.message ?? "Couldn't check your clearance. Check your connection and try again.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const checks = data ? buildChecks(data) : [];
  const cleared = checks.length > 0 && checks.every((c) => c.ok);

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
          <Text className="text-lg font-extrabold text-white">Exam Clearance Slip</Text>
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
            <Skeleton className="h-[110px]" />
            <Skeleton className="h-[250px]" />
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
            <StatusCard d={data} cleared={cleared} />
            <Checklist checks={checks} />
            {cleared && <Slip d={data} />}

            <View className="flex-row items-start gap-3 rounded-xl bg-[#faf3e3] px-4 py-3">
              <Feather name="printer" size={16} color="#7a5d1c" style={{ marginTop: 2 }} />
              <Text className="flex-1 text-xs text-[#7a5d1c]">
                To print or download your clearance slip, sign in to the student portal on the web.
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}