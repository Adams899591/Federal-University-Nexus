import { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Svg, { Path, Rect, Ellipse } from "react-native-svg";
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

const AnimatedRect = Animated.createAnimatedComponent(Rect);

const LINE_X = 160;
const LINE_W = 78;
const LINE_Y = 72;
const LINE_GAP = 17;
const LINES = 4;

/* one line on the right page that "gets written" */
function WrittenLine({ index, p }) {
  const animatedProps = useAnimatedProps(() => {
    const seg = p.value * LINES - index;
    const f = Math.min(Math.max(seg, 0), 1);
    return { width: f * LINE_W };
  });

  return (
    <AnimatedRect
      x={LINE_X}
      y={LINE_Y + index * LINE_GAP}
      height={5}
      rx={2.5}
      fill="#c9a867"
      animatedProps={animatedProps}
    />
  );
}

/* book + pen, drawn on a 280x200 canvas */
function BookAnimation() {
  const p = useSharedValue(0);
  const float = useSharedValue(0);

  useEffect(() => {
    p.value = withRepeat(withTiming(1, { duration: 4200, easing: Easing.linear }), -1, false);
    float.value = withRepeat(
      withSequence(
        withTiming(-7, { duration: 1400, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );
  }, []);

  const floatStyle = useAnimatedStyle(() => ({ transform: [{ translateY: float.value }] }));

  const penStyle = useAnimatedStyle(() => {
    const seg = Math.min(p.value, 0.9999) * LINES;
    const i = Math.floor(seg);
    const f = seg - i;
    const x = LINE_X + f * LINE_W;
    const y = LINE_Y + i * LINE_GAP + 3;
    // tip of the pen is at (4, 30) inside the 34x34 pen box
    return { transform: [{ translateX: x - 4 }, { translateY: y - 30 }] };
  });

  return (
    <Animated.View style={[{ width: 280, height: 200 }, floatStyle]}>
      <Svg width={280} height={200} viewBox="0 0 280 200">
        <Ellipse cx={140} cy={184} rx={104} ry={9} fill="#0a5c2e" opacity={0.12} />

        {/* cover */}
        <Path d="M12 44 V160 C56 146 112 146 140 162 C168 146 224 146 268 160 V44 Z" fill="#0a5c2e" />
        <Path d="M12 156 C56 142 112 142 140 158 C168 142 224 142 268 156 V160 C224 146 168 146 140 162 C112 146 56 146 12 160 Z" fill="#c9a867" />

        {/* pages */}
        <Path d="M140 42 C112 30 62 30 24 42 V148 C62 136 112 136 140 148 Z" fill="#ffffff" />
        <Path d="M140 42 C168 30 218 30 256 42 V148 C218 136 168 136 140 148 Z" fill="#f7faf8" />
        <Path d="M140 42 V148" stroke="#dcefe3" strokeWidth={2} />

        {/* left page: static text lines */}
        <Rect x={44} y={64} width={70} height={5} rx={2.5} fill="#dcefe3" />
        <Rect x={44} y={81} width={58} height={5} rx={2.5} fill="#dcefe3" />
        <Rect x={44} y={98} width={68} height={5} rx={2.5} fill="#dcefe3" />
        <Rect x={44} y={115} width={46} height={5} rx={2.5} fill="#dcefe3" />

        {/* right page: written lines */}
        {Array.from({ length: LINES }).map((_, i) => (
          <WrittenLine key={i} index={i} p={p} />
        ))}
      </Svg>

      {/* pen */}
      <Animated.View style={[{ position: "absolute", left: 0, top: 0, width: 34, height: 34 }, penStyle]}>
        <Svg width={34} height={34} viewBox="0 0 34 34">
          <Path d="M4 30 L9 25" stroke="#073d1f" strokeWidth={4} strokeLinecap="round" />
          <Path d="M9 25 L26 8" stroke="#c9a867" strokeWidth={6} strokeLinecap="round" />
          <Path d="M26 8 L30 4" stroke="#0a5c2e" strokeWidth={6} strokeLinecap="round" />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

export default function ComingSoon({ title, text }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const sideLeft = Math.max(insets.left, 16);
  const sideRight = Math.max(insets.right, 16);

  const goBack = () => {
    Haptics.selectionAsync();
    router.back();
  };

  return (
    <View className="flex-1 bg-[#eef5f0]">
      <StatusBar style="light" />
      <View pointerEvents="none" className="absolute inset-x-0 top-0 z-10 bg-[#0a5c2e]" style={{ height: insets.top }} />

      {/* header */}
      <View
        className="rounded-b-3xl bg-[#0a5c2e] pb-4"
        style={{ paddingTop: insets.top + 12, paddingLeft: sideLeft, paddingRight: sideRight }}
      >
        <View className="flex-row items-center gap-3">
          <Pressable onPress={goBack} className="h-10 w-10 items-center justify-center rounded-full bg-white/15">
            <Feather name="arrow-left" size={20} color="#ffffff" />
          </Pressable>
          <Text className="flex-1 text-[18px] font-extrabold text-white" numberOfLines={1}>
            {title}
          </Text>
        </View>
      </View>

      {/* body */}
      <View
        className="flex-1 items-center justify-center"
        style={{ paddingLeft: sideLeft + 8, paddingRight: sideRight + 8, paddingBottom: Math.max(insets.bottom, 16) }}
      >
        <BookAnimation />

        <View className="mt-4 rounded-full bg-[#c9a867] px-4 py-1.5">
          <Text className="text-[12px] font-extrabold tracking-widest text-white">COMING SOON</Text>
        </View>

        <Text className="mt-4 text-center text-[26px] font-extrabold text-[#0a5c2e]">{title}</Text>
        <Text className="mt-2 text-center text-[14px] leading-[21px] text-slate-600">{text}</Text>

        <Pressable onPress={goBack} className="mt-6 flex-row items-center gap-2 rounded-xl bg-[#0a5c2e] px-6 py-3.5">
          <Feather name="arrow-left" size={16} color="#ffffff" />
          <Text className="text-[15px] font-bold text-white">Back to More Services</Text>
        </Pressable>
      </View>
    </View>
  );
}