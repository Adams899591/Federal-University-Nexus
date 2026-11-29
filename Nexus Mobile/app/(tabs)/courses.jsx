import { useCallback, useContext, useEffect, useState } from "react";
import { Modal, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { UserContext } from "../../context/UserContext";
import { api, clearSession } from  "../../utils/api";

const GREEN = "#0a5c2e";

/* --------------------------------- helpers -------------------------------- */
const termLabel = (t) => `${t.session} • ${t.semester === "FIRST" ? "First" : "Second"} Semester`;
const termKey = (t) => `${t.session}|${t.semester}`;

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

function CoursesSkeleton() {
  return (
    <View className="gap-4">
      <Skeleton className="h-[52px]" />
      <Skeleton className="h-[88px]" />
      <Skeleton className="h-[130px]" />
      <Skeleton className="h-[260px]" />
    </View>
  );
}

/* ------------------------------ semester picker ----------------------------- */
function TermPicker({ terms, selectedKey, onSelect }) {
  const [open, setOpen] = useState(false);
  const current = terms.find((t) => termKey(t) === selectedKey) ?? terms[0];

  return (
    <View>
      <Pressable
        onPress={() => {
          tap();
          setOpen(true);
        }}
        className="flex-row items-center justify-between rounded-2xl bg-white px-4 py-3.5 shadow-sm active:opacity-80"
      >
        <View className="flex-row items-center gap-3">
          <View className="h-9 w-9 items-center justify-center rounded-[10px] bg-[#dcefe3]">
            <Feather name="calendar" size={18} color={GREEN} />
          </View>
          <Text className="text-[15px] font-extrabold text-slate-900">{termLabel(current)}</Text>
        </View>
        <Feather name="chevron-down" size={20} color="#475569" />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable className="flex-1 justify-center bg-black/50 p-6" onPress={() => setOpen(false)}>
          <Pressable className="max-h-[70%] rounded-[20px] bg-white p-4" onPress={() => {}}>
            <Text className="mb-2 px-1 text-base font-extrabold text-slate-900">Select semester</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {terms.map((t) => {
                const active = termKey(t) === termKey(current);
                return (
                  <Pressable
                    key={termKey(t)}
                    onPress={() => {
                      tap();
                      onSelect(termKey(t));
                      setOpen(false);
                    }}
                    className={`flex-row items-center justify-between rounded-xl px-3 py-3.5 ${
                      active ? "bg-[#dcefe3]" : ""
                    }`}
                  >
                    <Text className={`text-[15px] ${active ? "font-extrabold text-[#0a5c2e]" : "font-semibold text-slate-700"}`}>
                      {termLabel(t)}
                    </Text>
                    {active && <Feather name="check" size={18} color={GREEN} />}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

/* ---------------------------------- tiles ---------------------------------- */
function Tile({ icon, label, value, note, tone = "green" }) {
  const toneBox = tone === "amber" ? "bg-amber-100" : tone === "red" ? "bg-red-100" : "bg-[#dcefe3]";
  const toneIcon = tone === "amber" ? "#b45309" : tone === "red" ? "#dc2626" : GREEN;
  return (
    <View className="flex-1 rounded-2xl bg-white p-3 shadow-sm">
      <View className={`h-8 w-8 items-center justify-center rounded-lg ${toneBox}`}>
        <Feather name={icon} size={16} color={toneIcon} />
      </View>
      <Text className="mt-2.5 text-[10px] font-bold tracking-wider text-slate-500">{label}</Text>
      <Text className="mt-0.5 text-base font-extrabold text-slate-900" numberOfLines={1}>
        {value}
      </Text>
      {!!note && <Text className="mt-0.5 text-[10px] font-semibold text-red-600">{note}</Text>}
    </View>
  );
}

function Tiles({ term, minUnits, maxUnits }) {
  const count = term.courses.length;
  const confirmed = count > 0 && term.approvals.examOfficer && term.approvals.hod && term.approvals.dean;
  const low = count > 0 && term.units < minUnits;

  return (
    <View className="flex-row gap-2.5">
      <Tile
        icon="layers"
        label="UNITS"
        value={`${term.units}/${maxUnits}`}
        note={low ? `Min ${minUnits}` : ""}
        tone={low ? "red" : "green"}
      />
      <Tile icon="book-open" label="COURSES" value={count} />
      <Tile
        icon={confirmed ? "check-circle" : "clock"}
        label="STATUS"
        value={count === 0 ? "—" : confirmed ? "Confirmed" : "Pending"}
        tone={count === 0 ? "green" : confirmed ? "green" : "amber"}
      />
    </View>
  );
}

/* -------------------------------- approvals -------------------------------- */
function Approvals({ approvals, hasCourses }) {
  const rows = [
    { label: "Exam Officer", ok: approvals.examOfficer },
    { label: "Head of Department", ok: approvals.hod },
    { label: "Dean of Faculty", ok: approvals.dean },
  ];
  return (
    <View>
      <Text className="mb-2.5 text-base font-extrabold text-slate-900">Approvals</Text>
      <View className="rounded-[18px] bg-white px-3.5 py-1 shadow-sm">
        {rows.map((r, i) => {
          const ok = hasCourses && r.ok;
          return (
            <View
              key={r.label}
              className={`flex-row items-center justify-between py-3 ${i > 0 ? "border-t border-[#eef2ef]" : ""}`}
            >
              <Text className="text-sm font-semibold text-slate-800">{r.label}</Text>
              <View className={`flex-row items-center gap-1.5 rounded-full px-2.5 py-1 ${ok ? "bg-emerald-50" : "bg-amber-50"}`}>
                <Feather name={ok ? "check" : "clock"} size={12} color={ok ? "#047857" : "#b45309"} />
                <Text className={`text-[11px] font-bold ${ok ? "text-emerald-700" : "text-amber-700"}`}>
                  {ok ? "Approved" : "Pending"}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

/* ------------------------------- course list ------------------------------- */
function CourseList({ term }) {
  return (
    <View>
      <Text className="mb-2.5 text-base font-extrabold text-slate-900">Registered Courses</Text>

      {term.courses.length === 0 ? (
        <View className="items-center gap-2 rounded-[18px] bg-white px-4 py-8 shadow-sm">
          <Feather name="inbox" size={28} color="#94a3b8" />
          <Text className="text-center text-sm text-slate-500">No courses registered for this semester.</Text>
        </View>
      ) : (
        <View className="gap-2.5">
          {term.courses.map((c) => (
            <View key={c.id} className="flex-row items-center gap-3 rounded-2xl bg-white p-3.5 shadow-sm">
              <View className="h-11 min-w-[64px] items-center justify-center rounded-xl bg-[#dcefe3] px-2">
                <Text className="text-[13px] font-extrabold text-[#0a5c2e]">{c.code}</Text>
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-slate-900" numberOfLines={2}>
                  {c.title}
                </Text>
                <Text className="mt-0.5 text-[11px] font-semibold text-slate-500">
                  {c.category === "CORE" ? "Core" : "Elective"}
                </Text>
              </View>
              <View className="items-center rounded-lg bg-[#f3ead6] px-2.5 py-1">
                <Text className="text-sm font-extrabold text-[#a8812f]">{c.units}</Text>
                <Text className="text-[9px] font-bold text-[#a8812f]">UNITS</Text>
              </View>
            </View>
          ))}

          <View className="flex-row items-center justify-between rounded-2xl bg-[#0a5c2e] px-4 py-3.5">
            <Text className="text-sm font-bold text-white">Total Units</Text>
            <Text className="text-lg font-extrabold text-[#e0c280]">{term.units}</Text>
          </View>
        </View>
      )}
    </View>
  );
}

/* ----------------------------------- screen -------------------------------- */
export default function CoursesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setUser } = useContext(UserContext);
  const [data, setData] = useState(null);
  const [selectedKey, setSelectedKey] = useState(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/courses");
      setData(res.data);
      setError("");
    } catch (e) {
      if (e?.response?.status === 401) {
        await clearSession();
        setUser(null);
        router.replace("/");
        return;
      }
      setError(e?.response?.data?.message ?? "Couldn't load your courses. Check your connection and try again.");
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

  const term = data ? data.terms.find((t) => termKey(t) === selectedKey) ?? data.terms[0] : null;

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
          <Text className="text-2xl font-extrabold tracking-tight text-slate-900">Course Registration</Text>
          <Text className="mt-0.5 text-[13px] text-slate-500">Courses you registered, by semester.</Text>
        </View>

        {!data && !error && <CoursesSkeleton />}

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

        {data && term && (
          <>
            <TermPicker terms={data.terms} selectedKey={termKey(term)} onSelect={setSelectedKey} />
            <Tiles term={term} minUnits={data.minUnits} maxUnits={data.maxUnits} />
            <Approvals approvals={term.approvals} hasCourses={term.courses.length > 0} />
            <CourseList term={term} />
          </>
        )}
      </ScrollView>

      {/* green strip behind the status bar */}
      <View pointerEvents="none" className="absolute inset-x-0 top-0 bg-[#0a5c2e]" style={{ height: insets.top }} />
    </View>
  );
}
