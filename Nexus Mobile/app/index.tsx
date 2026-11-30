import { useContext, useEffect, useRef, useState } from "react";
import { Image, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { UserContext } from "../context/UserContext";

const LOGIN_HREF = "/auth/login"; // <- change to your login route
const TOTAL_MS = 2600;

function statusText(n) {
  if (n < 35) return "Starting up...";
  if (n < 70) return "Preparing your portal...";
  if (n < 100) return "Almost ready...";
  return "Welcome";
}

function PulseRing({ delay = 0 }) {
  const p = useSharedValue(0);

  useEffect(() => {
    const t = setTimeout(() => {
      p.value = withRepeat(withTiming(1, { duration: 2200, easing: Easing.out(Easing.quad) }), -1, false);
    }, delay);
    return () => clearTimeout(t);
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: 0.35 * (1 - p.value),
    transform: [{ scale: 1 + p.value * 0.9 }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      className="absolute h-[120px] w-[120px] rounded-full border-2 border-[#c9a867]"
      style={style}
    />
  );
}

export default function Splash() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useContext(UserContext);
  const [count, setCount] = useState(0);

  const userRef = useRef(user);
  userRef.current = user;

  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => {
      const n = Math.min(100, Math.round(((Date.now() - start) / TOTAL_MS) * 100));
      setCount(n);
      if (n >= 100) {
        clearInterval(timer);
        setTimeout(() => router.replace(userRef.current ? "/(tabs)/home" : LOGIN_HREF), 350);
      }
    }, 30);
    return () => clearInterval(timer);
  }, []);

  const sideLeft = Math.max(insets.left, 24);
  const sideRight = Math.max(insets.right, 24);

  return (
    <View className="flex-1 bg-[#073d1f]">
      <StatusBar style="light" />
      <LinearGradient
        colors={["#073d1f", "#0a5c2e", "#0b6030"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
      />

      {/* bottom waves */}
      <View pointerEvents="none" className="absolute inset-x-0 bottom-0">
        <Svg width="100%" height={130} viewBox="0 0 400 130" preserveAspectRatio="none">
          <Path d="M0 50 C90 20 200 90 400 30 V130 H0 Z" fill="#c9a867" />
          <Path d="M0 68 C100 40 210 104 400 50 V130 H0 Z" fill="#f3f8f5" />
        </Svg>
      </View>

      {/* centre */}
      <View
        className="flex-1 items-center justify-center"
        style={{ paddingTop: insets.top, paddingBottom: insets.bottom + 120, paddingLeft: sideLeft, paddingRight: sideRight }}
      >
        <View className="items-center justify-center">
          <PulseRing />
          <PulseRing delay={1100} />
          <Animated.View
            entering={ZoomIn.duration(700)}
            className="h-[120px] w-[120px] items-center justify-center rounded-full border-4 border-[#c9a867] bg-white"
          >
            <Image
              source={require("../assets/images/logo.jpg")}
              className="h-[100px] w-[100px] rounded-full"
              resizeMode="cover"
            />
          </Animated.View>
        </View>

        <Animated.Text
          entering={FadeInDown.delay(300).duration(600)}
          className="mt-7 text-center text-[24px] font-extrabold text-white"
        >
          Federal University Dutsin-Ma
        </Animated.Text>
        <Animated.Text
          entering={FadeInDown.delay(450).duration(600)}
          className="mt-1 text-center text-[13px] font-bold tracking-[3px] text-[#e0c280]"
        >
          STUDENT PORTAL
        </Animated.Text>
        <Animated.Text
          entering={FadeIn.delay(700).duration(700)}
          className="mt-2 text-center text-[13px] italic text-white/70"
        >
          Integrity & Service
        </Animated.Text>

        {/* progress */}
        <Animated.View entering={FadeIn.delay(500).duration(600)} className="mt-12 w-full max-w-[320px]">
          <View className="h-[6px] w-full overflow-hidden rounded-full bg-white/20">
            <View className="h-full rounded-full bg-[#c9a867]" style={{ width: `${count}%` }} />
          </View>
          <View className="mt-3 flex-row items-center justify-between">
            <Text className="text-[12px] text-white/80">{statusText(count)}</Text>
            <Text className="text-[13px] font-extrabold text-[#e0c280]">{count}%</Text>
          </View>
        </Animated.View>
      </View>
    </View>
  );
}