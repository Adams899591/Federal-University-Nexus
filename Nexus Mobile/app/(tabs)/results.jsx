import { useCallback, useContext, useEffect, useState } from "react";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { UserContext } from "../../context/UserContext";
import { api, clearSession } from "../../utils/api";

const GREEN = "#0a5c2e";

/* --------------------------------- helpers -------------------------------- */
const semesterName = (s) => (s === "FIRST" ? "First Semester" : "Second Semester");

function tap() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/* -------------------------------- skeleton --------------------------------- */
function Skeleton({ className }) {
  const o = useSharedValue(0.5);
  useEffect(() => {
    o.value = withRepeat(withTiming(1, { duration: 800 }), -1, true);
  }, []);
  const anim = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View className={`rounded-2xl bg-[#d3e3d9] ${className}`} style={anim} />;
}

function ResultsSkeleton() {
  return (
    <View className="gap-4">
      <Skeleton className="h-[130px]" />
      <Skeleton className="h-[120px]" />
      <Skeleton className="h-[120px]" />
    </View>
  );
}

/* ------------------------------- summary card ------------------------------ */
function SummaryCard({ cgpa, degreeClass, totalUnitsEarned, count }) {
  return (
    <View className="overflow-hidden rounded-[20px] bg-[#0a5328] p-4">
      <View className="absolute -right-10 -top-12 h-44 w-44 rounded-full bg-[#0b6030]" />
      <View className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-[#063a1d]/60" />

      <Text className="text-xs font-bold tracking-widest text-[#e0c280]">CURRENT CGPA</Text>
      <Text className="mt-1 text-[44px] font-extrabold leading-[50px] text-white">
        {cgpa === null ? "—" : cgpa.toFixed(2)}
      </Text>
      {degreeClass && (
        <View className="mt-1 self-start rounded-full bg-[#c9a867] px-3 py-1">
          <Text className="text-xs font-extrabold text-[#073d1f]">{degreeClass}</Text>
        </View>
      )}

      <View className="mt-4 flex-row gap-2.5">
        <View className="flex-1 rounded-xl bg-white/15 px-3 py-2">
          <Text className="text-[17px] font-extrabold text-white">{totalUnitsEarned}</Text>
          <Text className="text-[10px] font-bold tracking-wider text-[#e0c280]">UNITS EARNED</Text>
        </View>
        <View className="flex-1 rounded-xl bg-white/15 px-3 py-2">
          <Text className="text-[17px] font-extrabold text-white">{count}</Text>
          <Text className="text-[10px] font-bold tracking-wider text-[#e0c280]">SEMESTERS</Text>
        </View>
      </View>
    </View>
  );
}

/* ------------------------------ semester card ------------------------------ */
function Metric({ label, value, highlight }) {
  return (
    <View className={`flex-1 items-center rounded-lg py-2 ${highlight ? "bg-[#dcefe3]" : "bg-[#f6f8f7]"}`}>
      <Text className={`text-sm font-extrabold ${highlight ? "text-[#0a5c2e]" : "text-slate-900"}`}>{value}</Text>
      <Text className="text-[9px] font-bold tracking-wider text-slate-500">{label}</Text>
    </View>
  );
}

function SemesterCard({ item, onPress }) {
  return (
    <Pressable onPress={onPress} className="rounded-2xl bg-white p-3.5 shadow-sm active:opacity-80">
      <View className="flex-row items-center justify-between">
        <View>
          <Text className="text-[15px] font-extrabold text-slate-900">{item.session}</Text>
          <Text className="mt-0.5 text-xs font-semibold text-slate-500">
            {semesterName(item.semester)} • {item.level}L
          </Text>
        </View>
        <View className="flex-row items-center gap-1">
          <Text className="text-xs font-bold text-[#0a5c2e]">View</Text>
          <Feather name="chevron-right" size={18} color={GREEN} />
        </View>
      </View>

      <View className="mt-3 flex-row gap-1.5">
        <Metric label="TCR" value={item.tcr} />
        <Metric label="TCE" value={item.tce} />
        <Metric label="TGP" value={item.tgp} />
        <Metric label="GPA" value={item.gpa.toFixed(2)} highlight />
        <Metric label="CGPA" value={item.cgpa.toFixed(2)} highlight />
      </View>
    </Pressable>
  );
}

/* ----------------------------------- screen -------------------------------- */
export default function ResultsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setUser } = useContext(UserContext);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/results");
      setData(res.data);
      setError("");
    } catch (e) {
      if (e?.response?.status === 401) {
        await clearSession();
        setUser(null);
        router.replace("/");
        return;
      }
      setError(e?.response?.data?.message ?? "Couldn't load your results. Check your connection and try again.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }


  function openSemester(item) {
      tap();
      router.push({
        pathname: "/screens/result",
        params: {
          session: item.session.replace("/", "-"),
          semester: item.semester.toLowerCase(),
        },
      });
  }

  return (
    <View className="flex-1 bg-[#eef5f0]">
      <StatusBar style="light" />

      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-[18px] px-4 pb-7"
        contentContainerStyle={{ paddingTop: insets.top + 12 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={GREEN}
            colors={[GREEN]}
            progressViewOffset={insets.top}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View>
          <Text className="text-2xl font-extrabold tracking-tight text-slate-900">Results & GPA</Text>
          <Text className="mt-0.5 text-[13px] text-slate-500">Your approved results, semester by semester.</Text>
        </View>

        {!data && !error && <ResultsSkeleton />}

        {!data && !!error && (
          <View className="items-center gap-3 rounded-[18px] bg-white px-4 py-7 shadow-sm">
            <Feather name="wifi-off" size={30} color="#dc2626" />
            <Text className="text-center text-slate-600">{error}</Text>
            <Pressable
              onPress={() => {
                tap();
                load();
              }}
              className="rounded-xl bg-[#0a5c2e] px-6 py-3 active:opacity-80"
            >
              <Text className="font-extrabold text-white">Try again</Text>
            </Pressable>
          </View>
        )}

        {data && (
          <>
            <SummaryCard
              cgpa={data.cgpa}
              degreeClass={data.degreeClass}
              totalUnitsEarned={data.totalUnitsEarned}
              count={data.semesters.length}
            />

            <View>
              <Text className="mb-2.5 text-base font-extrabold text-slate-900">Semester Results</Text>
              {data.semesters.length === 0 ? (
                <View className="items-center gap-2 rounded-[18px] bg-white px-4 py-8 shadow-sm">
                  <Feather name="inbox" size={28} color="#94a3b8" />
                  <Text className="text-center text-sm text-slate-500">No results have been released yet.</Text>
                </View>
              ) : (
                <View className="gap-2.5">
                  {data.semesters.map((item) => (
                    <SemesterCard key={item.id} item={item} onPress={() => openSemester(item)} />
                  ))}
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>

      <View pointerEvents="none" className="absolute inset-x-0 top-0 bg-[#0a5c2e]" style={{ height: insets.top }} />
    </View>
  );
}