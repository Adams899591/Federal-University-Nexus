import { Image, Modal, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useCallback, useContext, useEffect, useState } from "react";
import Svg, { Path } from "react-native-svg";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { UserContext } from "../../context/UserContext";
import { api, clearSession } from "../../utils/api";
import { usePushNotifications } from "../../firebase/pushNotification";


const GREEN = "#0a5c2e";
const CHART_H = 150;

/* --------------------------------- helpers -------------------------------- */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function fmtDate(iso) {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

function initials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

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

function HomeSkeleton() {
  return (
    <View className="gap-4">
      <Skeleton className="h-[170px]" />
      <Skeleton className="h-[90px]" />
      <Skeleton className="h-[150px]" />
      <Skeleton className="h-[220px]" />
    </View>
  );
}

/* ------------------------------- welcome card ------------------------------ */
function Stat({ label, value }) {
  return (
    <View className="min-w-[64px] items-center rounded-xl bg-white/15 px-3.5 py-2">
      <Text className="text-[17px] font-extrabold text-white">{value}</Text>
      <Text className="text-[10px] font-bold tracking-wider text-[#e0c280]">{label}</Text>
    </View>
  );
}

function WelcomeCard({ student, cgpa, units, onProfile }) {
  return (
    <View className="overflow-hidden rounded-[20px] bg-[#0a5328] p-4">
      {/* soft depth circles and gold wave lines */}
      <View className="absolute -right-10 -top-12 h-44 w-44 rounded-full bg-[#0b6030]" />
      <View className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-[#063a1d]/60" />
      <View pointerEvents="none" className="absolute inset-0">
        <Svg width="100%" height="100%" viewBox="0 0 400 200" preserveAspectRatio="none">
          <Path d="M0 150 C80 110 160 190 240 130 C310 80 360 110 400 70" stroke="#c9a867" strokeWidth="1" fill="none" opacity={0.3} />
          <Path d="M0 170 C90 130 170 210 250 150 C320 100 370 130 400 90" stroke="#c9a867" strokeWidth="1" fill="none" opacity={0.3} />
        </Svg>
      </View>

      <View className="flex-row items-center gap-3">
        <Image
          source={require("../../assets/images/profile.jpg")}
          className="h-[62px] w-[62px] rounded-full border-[3px] border-[#e0c280]"
          resizeMode="cover"
        />
        <View className="flex-1">
          <Text className="text-xs text-white/80">Welcome back,</Text>
          <Text className="text-[19px] font-extrabold text-white" numberOfLines={1}>
            {student.name}
          </Text>
          <Text className="mt-px text-[13px] font-bold text-[#e0c280]">Matric No: {student.matricNo}</Text>
          <Text className="mt-0.5 text-xs text-white/85" numberOfLines={1}>
            {student.department} • {student.currentLevel}L
          </Text>
        </View>
      </View>

      <View className="mt-3.5 flex-row items-center gap-2.5">
        <Stat label="CGPA" value={cgpa === null ? "—" : cgpa.toFixed(2)} />
        <Stat label="UNITS" value={units} />
        <Pressable
          onPress={() => {
            tap();
            onProfile();
          }}
          className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-[#c9a867] py-3 active:opacity-80"
        >
          <Feather name="user" size={14} color="#073d1f" />
          <Text className="text-[13px] font-extrabold text-[#073d1f]">View Profile</Text>
        </Pressable>
      </View>
    </View>
  );
}

/* ------------------------------- quick actions ----------------------------- */
const ACTIONS = [
  { label: "Results", icon: "bar-chart-2", href: "/results" },
  { label: "Fees", icon: "credit-card", href: "/fees" },
  { label: "Courses", icon: "book-open", href: "/courses" },
  { label: "CBT", icon: "edit-3", href: "/screens/cbt" },
];

function QuickActions({ onGo }) {
  return (
    <View>
      <Text className="mb-2.5 text-base font-extrabold text-slate-900">Quick Actions</Text>
      <View className="flex-row gap-2.5">
        {ACTIONS.map((a) => (
          <Pressable
            key={a.label}
            onPress={() => {
              tap();
              onGo(a.href);
            }}
            className="flex-1 items-center gap-2 rounded-2xl bg-white py-3.5 shadow-sm active:opacity-80"
          >
            <View className="h-[42px] w-[42px] items-center justify-center rounded-[13px] bg-[#dcefe3]">
              <Feather name={a.icon} size={20} color={GREEN} />
            </View>
            <Text className="text-xs font-bold text-slate-900">{a.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

/* ------------------------------- announcements ----------------------------- */
function Announcements({ items }) {
  const [selected, setSelected] = useState(null);

  return (
    <View>
      <Text className="mb-2.5 text-base font-extrabold text-slate-900">Announcements</Text>
      <View className="rounded-[18px] bg-white p-3.5 shadow-sm">
        {items.length === 0 && <Text className="py-3 text-center text-slate-500">No announcements yet.</Text>}

        {items.map((n, i) => (
          <Pressable
            key={n.id}
            onPress={() => {
              tap();
              setSelected(n);
            }}
            className={`flex-row gap-3 py-2.5 ${i > 0 ? "border-t border-[#eef2ef]" : ""}`}
          >
            <View
              className={`h-[34px] w-[34px] items-center justify-center rounded-[10px] ${
                n.isUrgent ? "bg-red-100" : "bg-[#dcefe3]"
              }`}
            >
              <Feather name="bell" size={16} color={n.isUrgent ? "#dc2626" : GREEN} />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-extrabold text-slate-900" numberOfLines={1}>
                {n.title}
              </Text>
              <Text className="mt-0.5 text-xs text-slate-600" numberOfLines={2}>
                {n.body}
              </Text>
              <Text className="mt-1 text-[11px] text-slate-400">{fmtDate(n.createdAt)}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      {/* full announcement pops up in a modal */}
      <Modal visible={!!selected} transparent animationType="fade" onRequestClose={() => setSelected(null)}>
        <Pressable className="flex-1 justify-center bg-black/50 p-6" onPress={() => setSelected(null)}>
          <Pressable className="rounded-[20px] bg-white p-5" onPress={() => {}}>
            {selected && (
              <>
                {selected.isUrgent && (
                  <Text className="mb-1 text-[11px] font-extrabold tracking-widest text-red-600">URGENT</Text>
                )}
                <Text className="text-lg font-extrabold text-slate-900">{selected.title}</Text>
                <Text className="mb-3 mt-0.5 text-xs text-slate-400">{fmtDate(selected.createdAt)}</Text>
                <Text className="text-sm leading-[21px] text-slate-700">{selected.body}</Text>
                <Pressable
                  onPress={() => setSelected(null)}
                  className="mt-[18px] items-center rounded-xl bg-[#0a5c2e] py-3 active:opacity-80"
                >
                  <Text className="font-extrabold text-white">Close</Text>
                </Pressable>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

/* ------------------------------ performance chart --------------------------- */
function Bar({ item, selected, onPress, delay }) {
  const h = useSharedValue(0);
  const pending = item.cgpa === null;
  const target = pending ? 0 : (item.cgpa / 5) * (CHART_H - 30);

  useEffect(() => {
    h.value = withDelay(delay, withTiming(target, { duration: 700 }));
  }, [target]);

  const barStyle = useAnimatedStyle(() => ({ height: h.value }));

  return (
    <Pressable onPress={onPress} className="flex-1 items-center">
      <View className="h-[150px] w-full items-center justify-end">
        {selected && !pending && (
          <View className="mb-1 rounded-lg bg-[#073d1f] px-2 py-0.5">
            <Text className="text-xs font-extrabold text-white">{item.cgpa.toFixed(2)}</Text>
          </View>
        )}
        {pending ? (
          <View className="h-[22px] w-[62%] rounded-t-lg bg-[#e5ece7]" />
        ) : (
          <Animated.View
            className={`w-[62%] rounded-t-lg ${selected ? "bg-[#c9a867]" : "bg-[#0a5c2e]"}`}
            style={barStyle}
          />
        )}
      </View>
      <Text className="mt-2 text-xs font-bold text-slate-900">{item.level}L</Text>
      {pending && <Text className="mt-px text-[10px] text-slate-400">Pending</Text>}
    </Pressable>
  );
}

function PerformanceChart({ levels }) {
  const [selected, setSelected] = useState(null);

  return (
    <View>
      <Text className="mb-2.5 text-base font-extrabold text-slate-900">Academic Performance</Text>
      <View className="rounded-[18px] bg-white p-3.5 shadow-sm">
        <Text className="mb-3 text-xs text-slate-500">CGPA at the end of each level. Tap a bar to see it.</Text>
        <View className="flex-row gap-2.5">
          {levels.map((item, i) => (
            <Bar
              key={item.level}
              item={item}
              delay={i * 120}
              selected={selected === item.level}
              onPress={() => {
                tap();
                setSelected(selected === item.level ? null : item.level);
              }}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

/* ----------------------------------- screen -------------------------------- */
export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setUser } = useContext(UserContext);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

    usePushNotifications();
  // ...the rest stays the same

  const load = useCallback(async () => {
    try {
      const res = await api.get("/dashboard");
      setData(res.data);
      // console.log(JSON.stringify(res.data, null, 2));
      
      setError("");
    } catch (e) {
      if (e?.response?.status === 401) {
        // token missing or expired: log out and go back to the login screen
        await clearSession();
        setUser(null);
        router.replace("/");
        return;
      }
      setError(e?.response?.data?.message ?? "Couldn't load your dashboard. Check your connection and try again.");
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

  return (
    <>
      <StatusBar style="dark"/>
      <View pointerEvents="none" className="absolute inset-x-0 top-0 bg-[#0a5c2e]" style={{ height: insets.top }} />

      <ScrollView
        className="flex-1 bg-[#eef5f0]"
        contentContainerClassName="gap-[18px] px-4 pb-7"
        contentContainerStyle={{ paddingTop: insets.top + 12 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={GREEN} colors={[GREEN]} />}
        showsVerticalScrollIndicator={false}
      >
        {!data && !error && <HomeSkeleton />}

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
            <WelcomeCard
              student={data.student}
              cgpa={data.cgpa}
              units={data.units}
              onProfile={() => router.push("/screens/profile")}
            />
            <QuickActions onGo={(href) => router.push(href)} />
            <Announcements items={data.announcements} />
            <PerformanceChart levels={data.levels} />
          </>
        )}
      </ScrollView>
    </>
  );
}