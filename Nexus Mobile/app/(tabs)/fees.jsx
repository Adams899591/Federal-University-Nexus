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
const naira = (n) => `₦${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
const semesterName = (s) => (s === "FIRST" ? "First Semester" : "Second Semester");

const STATUS = {
  PAID: { label: "Paid", box: "bg-emerald-100", text: "text-emerald-700" },
  PART: { label: "Part Paid", box: "bg-amber-100", text: "text-amber-700" },
  UNPAID: { label: "Unpaid", box: "bg-red-100", text: "text-red-700" },
};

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

function FeesSkeleton() {
  return (
    <View className="gap-4">
      <Skeleton className="h-[150px]" />
      <Skeleton className="h-[130px]" />
      <Skeleton className="h-[130px]" />
    </View>
  );
}

/* ------------------------------- summary card ------------------------------ */
function SummaryCard({ totals }) {
  const clear = totals.outstanding === 0;
  return (
    <View className="overflow-hidden rounded-[20px] bg-[#0a5328] p-4">
      <View className="absolute -right-10 -top-12 h-44 w-44 rounded-full bg-[#0b6030]" />
      <View className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-[#063a1d]/60" />

      <Text className="text-xs font-bold tracking-widest text-[#e0c280]">OUTSTANDING BALANCE</Text>
      <Text className="mt-1 text-[34px] font-extrabold leading-[42px] text-white">{naira(totals.outstanding)}</Text>
      {clear && (
        <View className="mt-1 flex-row items-center gap-1.5 self-start rounded-full bg-[#c9a867] px-3 py-1">
          <Feather name="check-circle" size={12} color="#073d1f" />
          <Text className="text-xs font-extrabold text-[#073d1f]">All fees cleared</Text>
        </View>
      )}

      <View className="mt-4 flex-row gap-2.5">
        <View className="flex-1 rounded-xl bg-white/15 px-3 py-2">
          <Text className="text-[15px] font-extrabold text-white" numberOfLines={1}>
            {naira(totals.totalFees)}
          </Text>
          <Text className="text-[10px] font-bold tracking-wider text-[#e0c280]">TOTAL FEES</Text>
        </View>
        <View className="flex-1 rounded-xl bg-white/15 px-3 py-2">
          <Text className="text-[15px] font-extrabold text-white" numberOfLines={1}>
            {naira(totals.totalPaid)}
          </Text>
          <Text className="text-[10px] font-bold tracking-wider text-[#e0c280]">TOTAL PAID</Text>
        </View>
      </View>
    </View>
  );
}

/* -------------------------------- fee card --------------------------------- */
function Amount({ label, value, danger }) {
  return (
    <View className="flex-1 rounded-lg bg-[#f6f8f7] px-2.5 py-2">
      <Text className="text-[9px] font-bold tracking-wider text-slate-500">{label}</Text>
      <Text className={`mt-0.5 text-[13px] font-extrabold ${danger ? "text-red-600" : "text-slate-900"}`} numberOfLines={1}>
        {naira(value)}
      </Text>
    </View>
  );
}

function FeeCard({ item, onPress }) {
  const st = STATUS[item.status] ?? STATUS.UNPAID;
  return (
    <Pressable onPress={onPress} className="rounded-2xl bg-white p-3.5 shadow-sm active:opacity-80">
      <View className="flex-row items-center justify-between">
        <View>
          <Text className="text-[15px] font-extrabold text-slate-900">{item.session}</Text>
          <Text className="mt-0.5 text-xs font-semibold text-slate-500">{semesterName(item.semester)}</Text>
        </View>
        <View className="flex-row items-center gap-2">
          <View className={`rounded-full px-2.5 py-1 ${st.box}`}>
            <Text className={`text-[11px] font-extrabold ${st.text}`}>{st.label}</Text>
          </View>
          <Feather name="chevron-right" size={18} color={GREEN} />
        </View>
      </View>

      <View className="mt-3 flex-row gap-1.5">
        <Amount label="TOTAL" value={item.totalFee} />
        <Amount label="PAID" value={item.amountPaid} />
        <Amount label="BALANCE" value={item.balance} danger={item.balance > 0} />
      </View>
    </Pressable>
  );
}

/* ----------------------------------- screen -------------------------------- */
export default function FeesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setUser } = useContext(UserContext);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/fees");
      setData(res.data);
      setError("");
    } catch (e) {
      if (e?.response?.status === 401) {
        await clearSession();
        setUser(null);
        router.replace("/");
        return;
      }
      setError(e?.response?.data?.message ?? "Couldn't load your fees. Check your connection and try again.");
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

  function openFee(item) {
    tap();
    router.push({ pathname: "/screens/fee", params: { id: item.id } });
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
          <Text className="text-2xl font-extrabold tracking-tight text-slate-900">School Fees</Text>
          <Text className="mt-0.5 text-[13px] text-slate-500">Your fees and payments, semester by semester.</Text>
        </View>

        {!data && !error && <FeesSkeleton />}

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
            <SummaryCard totals={data.totals} />

            <View>
              <Text className="mb-2.5 text-base font-extrabold text-slate-900">Fee History</Text>
              {data.fees.length === 0 ? (
                <View className="items-center gap-2 rounded-[18px] bg-white px-4 py-8 shadow-sm">
                  <Feather name="inbox" size={28} color="#94a3b8" />
                  <Text className="text-center text-sm text-slate-500">No fee records yet.</Text>
                </View>
              ) : (
                <View className="gap-2.5">
                  {data.fees.map((item) => (
                    <FeeCard key={item.id} item={item} onPress={() => openFee(item)} />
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