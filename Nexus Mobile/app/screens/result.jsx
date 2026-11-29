import { useCallback, useContext, useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import QRCode from "react-native-qrcode-svg";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { UserContext } from "../../context/UserContext";
import { api, clearSession } from "../../utils/api";

const GREEN = "#0a5c2e";

/* --------------------------------- helpers -------------------------------- */
const num = (v) => (Number.isInteger(v) ? String(v) : Number(v).toFixed(1));
const semesterName = (s) => (s === "FIRST" ? "First Semester" : "Second Semester");

function gradeTone(grade) {
  if (grade === "A" || grade === "B") return { box: "bg-emerald-100", text: "text-emerald-700" };
  if (grade === "C" || grade === "D") return { box: "bg-amber-100", text: "text-amber-700" };
  return { box: "bg-red-100", text: "text-red-700" };
}

const GRADING = [
  ["A", "70 - 100", "5"],
  ["B", "60 - 69", "4"],
  ["C", "50 - 59", "3"],
  ["D", "45 - 49", "2"],
  ["E", "40 - 44", "1"],
  ["F", "0 - 39", "0"],
];

function Skeleton({ className }) {
  const o = useSharedValue(0.5);
  useEffect(() => {
    o.value = withRepeat(withTiming(1, { duration: 800 }), -1, true);
  }, []);
  const anim = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View className={`rounded-2xl bg-[#d3e3d9] ${className}`} style={anim} />;
}

/* ------------------------------ summary boxes ------------------------------- */
function Box({ label, value, highlight }) {
  return (
    <View className={`flex-1 items-center rounded-xl py-3 shadow-sm ${highlight ? "bg-[#0a5c2e]" : "bg-white"}`}>
      <Text className={`text-lg font-extrabold ${highlight ? "text-[#e0c280]" : "text-slate-900"}`}>{value}</Text>
      <Text className={`text-[10px] font-bold tracking-wider ${highlight ? "text-white/80" : "text-slate-500"}`}>
        {label}
      </Text>
    </View>
  );
}

function Summary({ s }) {
  return (
    <View className="gap-2.5">
      <View className="flex-row gap-2.5">
        <Box label="TCR" value={s.tcr} />
        <Box label="TCE" value={s.tce} />
        <Box label="TGP" value={num(s.tgp)} />
      </View>
      <View className="flex-row gap-2.5">
        <Box label="LCGPA" value={s.lcgpa === null ? "—" : s.lcgpa.toFixed(2)} />
        <Box label="GPA" value={s.gpa.toFixed(2)} highlight />
        <Box label="CGPA" value={s.cgpa.toFixed(2)} highlight />
      </View>
    </View>
  );
}



function PrintNote() {
  return (
    <View className="flex-row items-start gap-3 rounded-xl bg-[#faf3e3] px-4 py-3">
      <Feather name="printer" size={16} color="#7a5d1c" style={{ marginTop: 2 }} />
      <Text className="flex-1 text-xs text-[#7a5d1c]">
        To print or download your result slip, sign in to the student portal on the web.
      </Text>
    </View>
  );
}

function ResultQr({ data, user }) {
  const s = data.summary;
  const value = [
    "NEXUS SEMESTER RESULT",
    user?.name ? `Name: ${user.name}` : null,
    user?.matricNo ? `Matric: ${user.matricNo}` : null,
    `Session: ${data.session} ${semesterName(data.semester)}`,
    `Level: ${data.level}`,
    `TCR: ${s.tcr}  TCE: ${s.tce}  TGP: ${num(s.tgp)}`,
    `GPA: ${s.gpa.toFixed(2)}  CGPA: ${s.cgpa.toFixed(2)}`,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <View className="items-center rounded-[18px] bg-white p-4 shadow-sm">
      <Text className="mb-3 text-sm font-extrabold text-slate-900">Result QR Code</Text>
      <QRCode value={value} size={130} color="#0a5c2e" backgroundColor="#ffffff" />
      <Text className="mt-3 text-center text-[11px] text-slate-500">Holds this semester&apos;s result summary only.</Text>
    </View>
  );
}


/* ------------------------------- course cards ------------------------------ */
function Score({ label, value, strong }) {
  return (
    <View className={`flex-1 items-center rounded-lg py-1.5 ${strong ? "bg-[#dcefe3]" : "bg-[#f6f8f7]"}`}>
      <Text className="text-[9px] font-bold text-slate-500">{label}</Text>
      <Text className={`text-[13px] font-extrabold ${strong ? "text-[#0a5c2e]" : "text-slate-900"}`}>{value}</Text>
    </View>
  );
}

function CourseCard({ c }) {
  const r = c.result;
  const tone = r ? gradeTone(r.grade) : null;

  return (
    <View className="rounded-2xl bg-white p-3.5 shadow-sm">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text className="text-[13px] font-extrabold text-[#0a5c2e]">{c.code}</Text>
          <Text className="mt-0.5 text-sm font-bold text-slate-900">{c.title}</Text>
          <Text className="mt-0.5 text-[11px] font-semibold text-slate-500">{c.units} units</Text>
        </View>
        {r && (
          <View className={`items-center rounded-xl px-3 py-1.5 ${tone.box}`}>
            <Text className={`text-xl font-extrabold ${tone.text}`}>{r.grade}</Text>
            <Text className={`text-[9px] font-bold ${tone.text}`}>{r.gradePoint} pts</Text>
          </View>
        )}
      </View>

      {r ? (
        <View className="mt-3 flex-row gap-1">
          <Score label="CA1" value={num(r.ca1)} />
          <Score label="CA2" value={num(r.ca2)} />
          <Score label="CA3" value={num(r.ca3)} />
          <Score label="CA4" value={num(r.ca4)} />
          <Score label="EXAM" value={num(r.exam)} />
          <Score label="TOTAL" value={num(r.total)} strong />
        </View>
      ) : (
        <Text className="mt-3 text-xs italic text-slate-400">Result not released yet.</Text>
      )}
    </View>
  );
}

/* ------------------------------- grading key ------------------------------- */
function GradingKey() {
  return (
    <View className="rounded-[18px] bg-white p-3.5 shadow-sm">
      <Text className="mb-2 text-sm font-extrabold text-slate-900">Grading Key</Text>
      {GRADING.map(([grade, range, point], i) => (
        <View key={grade} className={`flex-row items-center justify-between py-2 ${i > 0 ? "border-t border-[#eef2ef]" : ""}`}>
          <Text className="w-10 text-sm font-extrabold text-[#0a5c2e]">{grade}</Text>
          <Text className="flex-1 text-sm text-slate-600">{range}</Text>
          <Text className="text-sm font-semibold text-slate-800">{point} pts</Text>
        </View>
      ))}
      <Text className="mt-2 text-[11px] text-slate-500">CA1 to CA4 are 10 marks each. The exam is 60 marks.</Text>
    </View>
  );
}



/* ----------------------------------- screen -------------------------------- */
export default function SemesterResultScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session, semester } = useLocalSearchParams();
  // const { setUser } = useContext(UserContext);
  const { user, setUser } = useContext(UserContext);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/results/${session}/${semester}`);
      setData(res.data);
      setError("");
    } catch (e) {
      if (e?.response?.status === 401) {
        await clearSession();
        setUser(null);
        router.replace("/");
        return;
      }
      setError(e?.response?.data?.message ?? "Couldn't load this result. Check your connection and try again.");
    }
  }, [session, semester]);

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
            <Text className="text-lg font-extrabold text-white">Semester Result</Text>
            {data && (
              <Text className="text-xs text-[#e0c280]">
                {data.session} • {semesterName(data.semester)} • {data.level}L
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
            <Skeleton className="h-[110px]" />
            <Skeleton className="h-[130px]" />
            <Skeleton className="h-[130px]" />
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
            <Summary s={data.summary} />

            <View>
              <Text className="mb-2.5 text-base font-extrabold text-slate-900">Course Results</Text>
              <View className="gap-2.5">
                {data.courses.map((c) => (
                  <CourseCard key={c.id} c={c} />
                ))}
              </View>
            </View>

            <GradingKey />
            <ResultQr data={data} user={user} />
            <PrintNote />
          </>
        )}
      </ScrollView>
    </View>
  );
}