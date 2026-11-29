import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { Tabs } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import SideQuickMenu from "../../components/SideQuickMenu";

const GREEN = "#0a5c2e";
const LIGHT_GREEN = "#dcefe3";
const MUTED = "#8a9a90";
const PAGE_BG = "#eef5f0";

/* Icon with a soft green pill that springs in when the tab is active.
   (the ": any" part is the only TypeScript here, it just silences the editor) */
function TabIcon({ name, focused }: { name: any; focused: boolean }) {
  const progress = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    progress.value = withSpring(focused ? 1 : 0, { damping: 14, stiffness: 180 });
  }, [focused]);

  const pillStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, progress.value),
    transform: [{ scaleX: 0.6 + 0.4 * progress.value }],
  }));

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -2 * progress.value }],
  }));

  return (
    <View style={styles.iconBox}>
      <Animated.View style={[styles.pill, pillStyle]} />
      <Animated.View style={iconStyle}>
        <Feather name={name} size={20} color={focused ? GREEN : MUTED} />
      </Animated.View>
    </View>
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, 8);

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        initialRouteName="home"
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: GREEN,
          tabBarInactiveTintColor: MUTED,
          tabBarHideOnKeyboard: true,
          tabBarLabelStyle: styles.label,
          tabBarStyle: [styles.bar, { height: 60 + bottom, paddingBottom: bottom }],
          sceneStyle: { backgroundColor: PAGE_BG },
        }}
        // vibrates lightly whenever any tab is tapped
        screenListeners={{
          tabPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          },
        }}
      >
        <Tabs.Screen
          name="home"
          options={{ title: "Home", tabBarIcon: ({ focused }) => <TabIcon name="home" focused={focused} /> }}
        />
        <Tabs.Screen
          name="courses"
          options={{ title: "Courses", tabBarIcon: ({ focused }) => <TabIcon name="book-open" focused={focused} /> }}
        />
        <Tabs.Screen
          name="results"
          options={{ title: "Results", tabBarIcon: ({ focused }) => <TabIcon name="bar-chart-2" focused={focused} /> }}
        />
        <Tabs.Screen
          name="fees"
          options={{ title: "Fees", tabBarIcon: ({ focused }) => <TabIcon name="credit-card" focused={focused} /> }}
        />
        <Tabs.Screen
          name="more"
          options={{ title: "More", tabBarIcon: ({ focused }) => <TabIcon name="grid" focused={focused} /> }}
        />
      </Tabs>

      {/* small side handle, only visible on the tab screens */}
      <SideQuickMenu />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingTop: 8,
    backgroundColor: "#ffffff",
    borderTopWidth: 0,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -3 },
    elevation: 16,
  },
  label: { fontSize: 11, fontWeight: "700", marginTop: 2 },
  iconBox: { width: 54, height: 30, alignItems: "center", justifyContent: "center" },
  pill: {
    position: "absolute",
    width: 54,
    height: 30,
    borderRadius: 15,
    backgroundColor: LIGHT_GREEN,
  },
});