import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import Svg, { Path,Rect, Defs, LinearGradient, Stop } from "react-native-svg";
import QRCode from "react-native-qrcode-svg";
import JsBarcode from "jsbarcode";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { UserContext } from "../../context/UserContext";
import { api, clearSession } from "../../utils/api";

const CARD_W = 466; // the card is designed at this size, then scaled to fit the phone
const CARD_H = 293;
const EMERGENCY_PHONE = "+234 (0) 803 123 4567";

/* --------------------------------- helpers -------------------------------- */
const MONTHS = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];

function monthYear(iso) {
  const d = new Date(iso);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

const BADGE = {
  VERIFIED: { label: "VERIFIED STUDENT", bg: "bg-[#b8923e]" },
  EXPIRED: { label: "CARD EXPIRED", bg: "bg-red-600" },
  BLOCKED: { label: "CARD BLOCKED", bg: "bg-red-600" },
};

function Skeleton({ className }) {
  const o = useSharedValue(0.5);
  useEffect(() => {
    o.value = withRepeat(withTiming(1, { duration: 800 }), -1, true);
  }, []);
  const anim = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View className={`rounded-2xl bg-[#d3e3d9] ${className}`} style={anim} />;
}

/* --------------------------------- barcode --------------------------------- */
// real CODE128 bars, drawn as SVG rectangles
function Barcode({ value, width, height }) {
  const bits = useMemo(() => {
    try {
      const out = {};
      JsBarcode(out, value, { format: "CODE128", displayValue: false, margin: 0 });
      return out.encodings.map((e) => e.data).join("");
    } catch {
      return "";
    }
  }, [value]);

  if (!bits) return null;

  const bars = [];
  let i = 0;
  while (i < bits.length) {
    if (bits[i] === "1") {
      let j = i;
      while (j < bits.length && bits[j] === "1") j++;
      bars.push({ x: i, w: j - i });
      i = j;
    } else {
      i++;
    }
  }

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${bits.length} 1`} preserveAspectRatio="none">
      {bars.map((b) => (
        <Rect key={b.x} x={b.x} y={0} width={b.w} height={1} fill="#0f172a" />
      ))}
    </Svg>
  );
}

/* ------------------------------- fit to width ------------------------------ */
// draws the card at its design size, then scales it to the available width
function CardFit({ children }) {
  const [w, setW] = useState(0);
  const scale = w ? Math.min(1.4, w / CARD_W) : 0.5;

  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: CARD_H * scale, opacity: w ? 1 : 0 }}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: CARD_W,
          height: CARD_H,
          transform: [
            { translateX: -(CARD_W * (1 - scale)) / 2 },
            { translateY: -(CARD_H * (1 - scale)) / 2 },
            { scale },
          ],
        }}
      >
        {children}
      </View>
    </View>
  );
}

/* -------------------------------- card front -------------------------------- */
function InfoLine({ label, value }) {
  return (
    <Text className="text-[15px] leading-[20px] text-slate-700" numberOfLines={1}>
      {label}: <Text className="font-bold text-slate-900">{value}</Text>
    </Text>
  );
}

function FrontCard({ d }) {
  const badge = BADGE[d.status] ?? BADGE.VERIFIED;

  return (
    <View className="h-[293px] w-[466px] overflow-hidden rounded-[18px] bg-white shadow-lg">
      {/* green header + gold wave, same sweep as the web card */}
      <View className="absolute left-0 top-0">
        <Svg width={466} height={124} viewBox="0 0 466 124">
          <Defs>
            <LinearGradient id="gold" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#b8923e" />
              <Stop offset="0.55" stopColor="#e8d29a" />
              <Stop offset="1" stopColor="#b8923e" />
            </LinearGradient>
          </Defs>
          <Path d="M0 0 H466 V100 C380 86 200 128 0 120 Z" fill="url(#gold)" />
          <Path d="M0 0 H466 V67 C340 80 160 108 0 95 Z" fill="#0a5c2e" />
          <Path d="M0 0 H215 C150 22 60 42 0 52 Z" fill="#073d1f" opacity={0.55} />
        </Svg>
      </View>

      <Image
        source={require("../../assets/images/logo.jpg")}
        className="absolute left-[17px] top-[14px] h-[52px] w-[52px] rounded-full"
        resizeMode="cover"
      />
      <Text className="absolute left-[82px] top-[18px] text-[22px] font-extrabold text-white">
        FEDERAL UNIVERSITY NEXUS
      </Text>
      <Text className="absolute left-[82px] top-[44px] text-[14px] text-white">STUDENT IDENTITY CARD</Text>

      {/* photo sits ON TOP of the wave */}
      <Image
        source={require("../../assets/images/profile.jpg")}
        className="absolute left-[21px] top-[100px] h-[116px] w-[116px] rounded-full border-4 border-[#c9a867]"
        resizeMode="cover"
      />

      {/* details */}
      <View className="absolute left-[160px] right-[14px] top-[114px]">
        <Text
          className="text-[24px] font-extrabold uppercase leading-[28px] text-slate-900"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.6}
        >
          {d.name}
        </Text>
        <View className="mt-[4px]">
          <InfoLine label="Matric No" value={d.matricNo} />
          <InfoLine label="Department" value={d.department} />
          <InfoLine label="Level" value={`${d.level}L`} />
          <InfoLine label="Session" value={d.session} />
        </View>
      </View>

      {/* badge */}
      <View
        className={`absolute left-[160px] top-[235px] flex-row items-center gap-1.5 rounded-full px-3 py-1 ${badge.bg}`}
      >
        <Feather name="star" size={11} color="#ffffff" />
        <Text className="text-[11px] font-extrabold tracking-wide text-white">{badge.label}</Text>
      </View>

      {/* footer */}
      <View className="absolute bottom-0 left-0 right-0 h-[37px] justify-center border-t-[3px] border-[#c9a867] bg-[#0a5c2e]">
        <Text className="ml-[22px] text-[12.5px] text-white">
          EXPIRY DATE: <Text className="font-bold">{monthYear(d.expiry)}</Text>
        </Text>
        <View className="absolute bottom-[4px] right-[20px] h-[24px] w-[104px] justify-center rounded bg-white px-[4px]">
          <Barcode value={d.barcode} width={96} height={16} />
        </View>
      </View>
    </View>
  );
}



/* -------------------------------- card back --------------------------------- */
function BackCard({ d }) {
  const qr = [
    "FUDMA STUDENT ID",
    `Name: ${d.name}`,
    `Matric: ${d.matricNo}`,
    `Card No: ${d.cardNo}`,
    `Security Code: ${d.securityCode}`,
    `Status: ${d.status}`,
    `Expiry: ${monthYear(d.expiry)}`,
  ].join("\n");

  return (
    <View className="h-[293px] w-[466px] overflow-hidden rounded-[18px] bg-white shadow-lg">
      {/* header */}
      <View className="absolute left-0 right-0 top-0 h-[65px] items-center bg-[#0a5c2e] pt-[10px]">
        <Text className="text-[20px] font-extrabold text-white">FEDERAL UNIVERSITY NEXUS</Text>
        <Text className="mt-0.5 text-[12px] tracking-wide text-white/90">TERMS & CONDITIONS • NOTICE</Text>
      </View>
      <View className="absolute left-0 right-0 top-[65px] h-[3px] bg-[#c9a867]" />

      {/* left column */}
      <View className="absolute left-[24px] top-[78px] w-[285px]">
        <Text className="text-[12.5px] font-bold text-slate-900">Emergency Contact:</Text>
        <Text className="text-[12.5px] text-slate-800">{EMERGENCY_PHONE}</Text>
        <Text className="mt-2 text-[12.5px] font-bold text-slate-900">University Security Notice:</Text>
        <Text className="text-[11px] leading-[14px] text-slate-700">
          This card is the property of Federal University Nexus. If found, please return to the Student Affairs
          Division or nearest police station.
        </Text>
        <Text className="mt-1.5 text-[15px] font-semibold italic text-[#b8923e]">Integrity & Service</Text>
        <Text className="mt-0.5 text-[22px] text-slate-800" style={{ fontFamily: "cursive" }}>
          Registrar
        </Text>
        <View className="h-px w-[150px] bg-slate-400" />
        <Text className="text-[10px] text-slate-600">Authorized Signature</Text>
      </View>

      {/* right column */}
      <View className="absolute right-[24px] top-[78px] items-center">
        <View className="rounded-lg border border-slate-200 bg-white p-[6px]">
          <QRCode value={qr} size={92} color="#0f172a" backgroundColor="#ffffff" />
        </View>
        <View className="mt-2 h-[24px] w-[110px]">
          <Barcode value={d.barcode} width={110} height={24} />
        </View>
        <Text className="mt-px text-[9px] tracking-widest text-slate-700">{d.barcode}</Text>
        <View className="mt-1.5 rounded border border-slate-400 px-2 py-[2px]">
          <Text className="text-[8.5px] font-bold text-slate-800">STUDENT PORTAL VERIFIED</Text>
        </View>
      </View>

      {/* footer */}
      <View className="absolute bottom-0 left-0 right-0 h-[37px] justify-center border-t-[3px] border-[#c9a867] bg-[#0a5c2e]">
        <Text className="ml-[24px] text-[12.5px] text-white">
          SECURITY CODE: <Text className="font-bold">{d.securityCode}</Text>
        </Text>
      </View>
    </View>
  );
}

/* ----------------------------------- screen -------------------------------- */
export default function IdCardScreen() {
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
      const res = await api.get("/id-card");
      setData(res.data);
      setError("");
    } catch (e) {
      if (e?.response?.status === 401) {
        await clearSession();
        setUser(null);
        router.replace("/");
        return;
      }
      setError(e?.response?.data?.message ?? "Couldn't load your ID card. Check your connection and try again.");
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
          <Text className="text-lg font-extrabold text-white">Digital Student ID Card</Text>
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
            <Skeleton className="h-[210px]" />
            <Skeleton className="h-[210px]" />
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
            <View>
              <Text className="text-lg font-extrabold text-slate-900">Digital Student Identity Card</Text>
              <Text className="mt-0.5 text-[13px] text-slate-500">
                Official electronic student identification card for the {data.session} Academic Session.
              </Text>
            </View>

            <View>
              <CardFit>
                <FrontCard d={data} />
              </CardFit>
              <Text className="mt-2 text-center text-xs font-bold tracking-widest text-slate-500">CARD FRONT</Text>
            </View>

            <View>
              <CardFit>
                <BackCard d={data} />
              </CardFit>
              <Text className="mt-2 text-center text-xs font-bold tracking-widest text-slate-500">CARD BACK</Text>
            </View>

            <View className="flex-row items-start gap-2.5 rounded-xl bg-white px-4 py-3 shadow-sm">
              <Feather name="check-circle" size={16} color="#0a5c2e" style={{ marginTop: 1 }} />
              <Text className="flex-1 text-xs font-semibold text-slate-700">
                Official Digital Identity • Verified on Student Portal • Valid for Campus Access & Exams
              </Text>
            </View>

            <View className="flex-row items-start gap-3 rounded-xl bg-[#faf3e3] px-4 py-3">
              <Feather name="printer" size={16} color="#7a5d1c" style={{ marginTop: 2 }} />
              <Text className="flex-1 text-xs text-[#7a5d1c]">
                To print or download your ID card, sign in to the student portal on the web.
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}