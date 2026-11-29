
import { useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { UserContext } from "../../context/UserContext";
// import { loginStudent } from "../../utils/api"; this control the api route  that send login request
import { loginStudent } from "../../utils/api";

const GEAR =
  "M44 4h12l2 9a37 37 0 0 1 8 3.300l8-5 8.500 8.500-5 8a37 37 0 0 1 3.300 8l9 2v12l-9 2a37 37 0 0 1-3.300 8l5 8-8.500 8.500-8-5a37 37 0 0 1-8 3.300l-2 9H44l-2-9a37 37 0 0 1-8-3.300l-8 5-8.500-8.500 5-8a37 37 0 0 1-3.300-8l-9-2V44l9-2a37 37 0 0 1 3.300-8l-5-8L18 17.500l8 5a37 37 0 0 1 8-3.300ZM50 33a17 17 0 1 0 0 34 17 17 0 0 0 0-34Z";

/* ------------------------------- background -------------------------------- */
function Gear({ opacity }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100">
      <Path fillRule="evenodd" d={GEAR} fill="#0a5c2e" opacity={opacity} />
    </Svg>
  );
}

function Background() {
  return (
    <View pointerEvents="none" className="absolute inset-0 overflow-hidden">
      {/* big pale circle, bottom left */}
      <View className="absolute -bottom-40 -left-24 h-96 w-[544px] rounded-full bg-[#0a5c2e]/5" />

      {/* gears */}
      <View className="absolute -left-16 top-[32%] h-72 w-72">
        <Gear opacity={0.07} />
      </View>
      <View className="absolute -right-20 top-[18%] h-72 w-72">
        <Gear opacity={0.08} />
      </View>
      <View className="absolute -right-4 top-[58%] h-44 w-44">
        <Gear opacity={0.07} />
      </View>

      {/* top-left wave: dark green with a gold edge */}
      <View className="absolute left-0 top-0 h-[40%] w-[68%]">
        <Svg width="100%" height="100%" viewBox="0 0 600 520" preserveAspectRatio="none">
          <Path d="M0 0H600C520 60 420 90 330 120C190 165 80 250 0 380Z" fill="#c9a867" />
          <Path d="M0 0H570C490 55 395 85 305 112C170 152 62 232 0 340Z" fill="#14733a" />
          <Path d="M0 0H430C360 40 280 66 205 88C110 116 40 170 0 240Z" fill="#0a5c2e" />
          <Path d="M0 0H250C190 30 120 50 60 75C30 88 10 100 0 112Z" fill="#073d1f" />
        </Svg>
      </View>

      {/* bottom-right wave: gold edge and greens */}
      <View className="absolute bottom-0 right-0 h-[36%] w-[66%]">
        <Svg width="100%" height="100%" viewBox="0 0 600 450" preserveAspectRatio="none">
          <Path d="M600 40C560 120 470 170 380 200C260 240 150 330 90 450H600Z" fill="#c9a867" />
          <Path d="M600 75C558 150 468 196 378 226C262 264 168 345 120 450H600Z" fill="#14733a" />
          <Path d="M600 190C540 230 450 250 380 290C320 325 290 390 280 450H600Z" fill="#0a5c2e" />
          <Path d="M600 290C560 310 500 330 470 370C455 390 448 420 446 450H600Z" fill="#073d1f" />
        </Svg>
      </View>
    </View>
  );
}

/* --------------------------------- inputs ---------------------------------- */
function ErrorText({ message }) {
  if (!message) return null;
  return (
    <View className="mt-1.5 flex-row items-start gap-1.5">
      <Feather name="alert-circle" size={15} color="#dc2626" style={{ marginTop: 2 }} />
      <Text className="flex-1 text-sm text-red-600">{message}</Text>
    </View>
  );
}

function Field({ icon, error, right, ...inputProps }) {
  const [focused, setFocused] = useState(false);
  return (
    <View>
      <View className="justify-center">
        <View pointerEvents="none" className="absolute inset-y-0 left-4 z-10 justify-center">
          <Feather name={icon} size={22} color="#1e293b" />
        </View>
        <TextInput
          {...inputProps}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholderTextColor="#64748b"
          className={`rounded-xl border bg-white py-3.5 pl-14 text-[15px] text-slate-800 ${
            right ? "pr-14" : "pr-4"
          } ${error ? "border-red-400" : focused ? "border-[#0a5c2e]" : "border-slate-300"}`}
        />
        {right}
      </View>
      <ErrorText message={error} />
    </View>
  );
}

/* ------------------------------- login screen ------------------------------ */
export default function LoginScreen() {
  const router = useRouter();
  const { user, setUser } = useContext(UserContext);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState("");
  const [loading, setLoading] = useState(false);

  // already logged in (saved user loaded, or login just succeeded): go to the tabs
  useEffect(() => {
    if (user) router.replace("/home");
  }, [user]);

  function validate() {
    const next = {};
    if (!identifier.trim()) next.identifier = "Enter your email or matric number.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit() {
    if (loading) return;
    setBanner("");
    if (!validate()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setLoading(true);
    try {
      const student = await loginStudent(identifier.trim(), password);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setUser(student); // the effect above then opens the home tab
    } catch (e) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      const message = e?.response?.data?.message;
      if (message) setErrors({ identifier: message });
      else setBanner("Couldn't reach the server. Check your internet connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View className="flex-1 bg-[#f4faf6]">
      <StatusBar style="dark" />
      <Background />

      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerClassName="flex-grow items-center justify-center px-4 py-12"
        >
          <View className="w-full max-w-[470px]">
            {/* ------------------------------ card ------------------------------ */}
            <View className="rounded-3xl bg-white/95 px-6 pb-7 pt-8 shadow-lg">
              <View className="items-center">
                <Image source={require("../../assets/images/logo.jpg")} className="h-28 w-28" resizeMode="contain" />
                <Text className="mt-3 text-3xl font-extrabold tracking-tight text-[#0a5c2e]">Student Login</Text>
                <Text className="mt-1 text-[15px] text-slate-600">Welcome back, sign in to continue</Text>
              </View>

              <View className="mt-7 gap-4">
                <Field
                  icon="mail"
                  placeholder="Email or Matric Number"
                  value={identifier}
                  onChangeText={setIdentifier}
                  error={errors.identifier}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="username"
                  returnKeyType="next"
                />

                <Field
                  icon="lock"
                  placeholder="Password"
                  value={password}
                  onChangeText={setPassword}
                  error={errors.password}
                  secureTextEntry={!show}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="password"
                  returnKeyType="go"
                  onSubmitEditing={onSubmit}
                  right={
                    <Pressable
                      onPress={() => setShow(!show)}
                      hitSlop={8}
                      className="absolute inset-y-0 right-0 justify-center px-4"
                      accessibilityLabel={show ? "Hide password" : "Show password"}
                    >
                      <Feather name={show ? "eye-off" : "eye"} size={22} color="#1e293b" />
                    </Pressable>
                  }
                />

                {/* forgot password is plain text, like the web */}
                <View className="items-end">
                  <Text className="text-sm font-semibold text-[#0a5c2e]/70">Forgot password?</Text>
                </View>

                {!!banner && (
                  <View className="flex-row items-start gap-2 rounded-xl bg-red-50 p-3">
                    <Feather name="wifi-off" size={16} color="#dc2626" style={{ marginTop: 2 }} />
                    <Text className="flex-1 text-sm text-red-700">{banner}</Text>
                  </View>
                )}

                <Pressable
                  onPress={onSubmit}
                  disabled={loading}
                  className={`flex-row items-center justify-center gap-2 rounded-xl bg-[#0a5c2e] px-4 py-3.5 shadow-lg active:bg-[#084d26] ${
                    loading ? "opacity-70" : ""
                  }`}
                >
                  {loading ? (
                    <>
                      <ActivityIndicator color="#ffffff" />
                      <Text className="text-base font-semibold text-white">Signing in...</Text>
                    </>
                  ) : (
                    <>
                      <Text className="text-base font-semibold text-white">Sign In</Text>
                      <Feather name="arrow-right" size={20} color="#ffffff" />
                    </>
                  )}
                </Pressable>
              </View>

              {/* ---------------------------- card footer ---------------------------- */}
              <View className="mt-7 items-center">
                <View className="w-full flex-row items-center gap-3">
                  <View className="h-px flex-1 bg-[#0a5c2e]/30" />
                  <Text className="text-[15px] font-bold text-[#0a5c2e]">Federal University NEXUS</Text>
                  <View className="h-px flex-1 bg-[#0a5c2e]/30" />
                </View>
                <Text className="mt-1 text-[15px] font-semibold italic text-[#b8923e]">Integrity & Service</Text>
              </View>
            </View>

            <Text className="mt-5 text-center text-xs text-slate-500">
              © {new Date().getFullYear()} Federal University NEXUS. All rights reserved.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}