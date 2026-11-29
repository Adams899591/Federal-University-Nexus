import { useCallback, useContext, useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import QRCode from "react-native-qrcode-svg";
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { UserContext } from "../../context/UserContext";
import { api, clearSession } from "../../utils/api";

const GREEN = "#0a5c2e";

/* --------------------------------- helpers -------------------------------- */
const naira = (n) => `₦${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
const semesterName = (s) => (s === "FIRST" ? "First Semester" : "Second Semester");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function fmtDate(iso) {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

const STATUS = {
  PAID: { label: "PAID", icon: "check-circle", box: "bg-emerald-100", text: "text-emerald-700", color: "#047857" },
  PART: { label: "PART PAID", icon: "clock", box: "bg-amber-100", text: "text-amber-700", color: "#b45309" },
  UNPAID: { label: "UNPAID", icon: "alert-circle", box: "bg-red-100", text: "text-red-700", color: "#dc2626" },
};

function Skeleton({ className }) {
  const o = useSharedValue(0.5);
  useEffect(() => {
    o.value = withRepeat(withTiming(1, { duration: 800 }), -1, true);
  }, []);
  const anim = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View className={`rounded-2xl bg-[#d3e3d9] ${className}`} style={anim} />;
}

/* ------------------------------- status card ------------------------------- */
function StatusCard({ d }) {
  const st = STATUS[d.status] ?? STATUS.UNPAID;
  return (
    <View className="items-center rounded-[18px] bg-white p-5 shadow-sm">
      <View className={`flex-row items-center gap-1.5 rounded-full px-4 py-1.5 ${st.box}`}>
        <Feather name={st.icon} size={14} color={st.color} />
        <Text className={`text-xs font-extrabold tracking-widest ${st.text}`}>{st.label}</Text>
      </View>
      <Text className="mt-3 text-[11px] font-bold tracking-widest text-slate-500">
        {d.balance > 0 ? "BALANCE DUE" : "AMOUNT PAID"}
      </Text>
      <Text className={`mt-1 text-[32px] font-extrabold ${d.balance > 0 ? "text-red-600" : "text-[#0a5c2e]"}`}>
        {naira(d.balance > 0 ? d.balance : d.amountPaid)}
      </Text>
    </View>
  );
}

/* -------------------------------- breakdown -------------------------------- */
function Row({ label, value, bold, danger }) {
  return (
    <View className="flex-row items-center justify-between py-2.5">
      <Text className={`flex-1 pr-3 text-sm ${bold ? "font-extrabold text-slate-900" : "text-slate-600"}`}>{label}</Text>
      <Text className={`text-sm ${bold ? "font-extrabold" : "font-bold"} ${danger ? "text-red-600" : "text-slate-900"}`}>
        {value}
      </Text>
    </View>
  );
}

function Breakdown({ d }) {
  return (
    <View className="rounded-[18px] bg-white px-4 py-2 shadow-sm">
      <Text className="pb-1 pt-2 text-base font-extrabold text-slate-900">Fee Breakdown</Text>
      {d.items.map((it) => (
        <View key={it.label} className="border-t border-[#eef2ef]">
          <Row label={it.label} value={naira(it.amount)} />
        </View>
      ))}
      <View className="border-t-2 border-[#0a5c2e]/20">
        <Row label="Total Fee" value={naira(d.totalFee)} bold />
      </View>
      <View className="border-t border-[#eef2ef]">
        <Row label="Amount Paid" value={naira(d.amountPaid)} />
      </View>
      <View className="border-t border-[#eef2ef]">
        <Row label="Balance" value={naira(d.balance)} bold danger={d.balance > 0} />
      </View>
    </View>
  );
}

/* ------------------------------ payment details ----------------------------- */
function PaymentDetails({ d }) {
  return (
    <View className="rounded-[18px] bg-white px-4 py-2 shadow-sm">
      <Text className="pb-1 pt-2 text-base font-extrabold text-slate-900">Payment Details</Text>
      <View className="border-t border-[#eef2ef]">
        <Row label="Reference" value={d.reference ?? "—"} />
      </View>
      <View className="border-t border-[#eef2ef]">
        <Row label="Date Paid" value={d.paidAt ? fmtDate(d.paidAt) : "—"} />
      </View>
    </View>
  );
}

/* ------------------------------ QR + print note ----------------------------- */
function ReceiptQr({ d, user }) {
  const value = [
    "NEXUS SCHOOL FEES",
    user?.name ? `Name: ${user.name}` : null,
    user?.matricNo ? `Matric: ${user.matricNo}` : null,
    `Session: ${d.session} ${semesterName(d.semester)}`,
    `Total: ${naira(d.totalFee)}`,
    `Paid: ${naira(d.amountPaid)}`,
    `Balance: ${naira(d.balance)}`,
    `Status: ${d.status}`,
    d.reference ? `Ref: ${d.reference}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <View className="items-center rounded-[18px] bg-white p-4 shadow-sm">
      <Text className="mb-3 text-sm font-extrabold text-slate-900">Receipt QR Code</Text>
      <QRCode value={value} size={130} color="#0a5c2e" backgroundColor="#ffffff" />
      <Text className="mt-3 text-center text-[11px] text-slate-500">Holds this fee summary only.</Text>
    </View>
  );
}

function PrintNote() {
  return (
    <View className="flex-row items-start gap-3 rounded-xl bg-[#faf3e3] px-4 py-3">
      <Feather name="printer" size={16} color="#7a5d1c" style={{ marginTop: 2 }} />
      <Text className="flex-1 text-xs text-[#7a5d1c]">
        To print or download your receipt, sign in to the student portal on the web.
      </Text>
    </View>
  );
}

/* ----------------------------------- screen -------------------------------- */
export default function FeeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams();
  const { user, setUser } = useContext(UserContext);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/fees/${id}`);
      setData(res.data);
      setError("");
    } catch (e) {
      if (e?.response?.status === 401) {
        await clearSession();
        setUser(null);
        router.replace("/");
        return;
      }
      setError(e?.response?.data?.message ?? "Couldn't load this fee. Check your connection and try again.");
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <View className="flex-1 bg-[#eef5f0]">
      <StatusBar style="light" />

      {/* green header with back button */}
      <View className="bg-[#0a5c2e] px-4 pb-4" style={{ paddingTop: insets.top + 8 }}>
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
          <View>
            <Text className="text-lg font-extrabold text-white">Fee Breakdown</Text>
            {data && (
              <Text className="text-xs text-[#e0c280]">
                {data.session} • {semesterName(data.semester)}
              </Text>
            )}
          </View>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-[18px] px-4 py-5"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        {!data && !error && (
          <View className="gap-4">
            <Skeleton className="h-[140px]" />
            <Skeleton className="h-[240px]" />
            <Skeleton className="h-[110px]" />
          </View>
        )}

        {!data && !!error && (
          <View className="items-center gap-3 rounded-[18px] bg-white px-4 py-7 shadow-sm">
            <Feather name="alert-circle" size={30} color="#dc2626" />
            <Text className="text-center text-slate-600">{error}</Text>
            <Pressable onPress={load} className="rounded-xl bg-[#0a5c2e] px-6 py-3 active:opacity-80">
              <Text className="font-extrabold text-white">Try again</Text>
            </Pressable>
          </View>
        )}

        {data && (
          <>
            <StatusCard d={data} />
            <Breakdown d={data} />
            <PaymentDetails d={data} />
            <ReceiptQr d={data} user={user} />
            <PrintNote />
          </>
        )}
      </ScrollView>
    </View>
  );
}