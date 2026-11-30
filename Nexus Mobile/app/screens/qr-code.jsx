import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, View, useWindowDimensions } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import QRCode from "react-native-qrcode-svg";
// import api from "../../utils/api";
import { api, clearSession } from "../../utils/api";

export default function QrCodeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const sideLeft = Math.max(insets.left, 16);
  const sideRight = Math.max(insets.right, 16);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/qr-code");
      // const res = await api.get("/dashboard");
      setData(res.data);
    } catch (e) {
      console.log(e);
      
      setError("We could not load your QR code. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const qrSize = Math.min(width - sideLeft - sideRight - 80, 300);

  return (
    <View className="flex-1 bg-[#eef5f0]">
      <StatusBar style="light" />
      <View pointerEvents="none" className="absolute inset-x-0 top-0 z-10 bg-[#0a5c2e]" style={{ height: insets.top }} />

      <View
        className="rounded-b-3xl bg-[#0a5c2e] pb-4"
        style={{ paddingTop: insets.top + 12, paddingLeft: sideLeft, paddingRight: sideRight }}
      >
        <View className="flex-row items-center gap-3">
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              router.back();
            }}
            className="h-10 w-10 items-center justify-center rounded-full bg-white/15"
          >
            <Feather name="arrow-left" size={20} color="#ffffff" />
          </Pressable>
          <Text className="flex-1 text-[18px] font-extrabold text-white">Attendance QR Code</Text>
        </View>
      </View>

      <View
        className="flex-1 items-center justify-center"
        style={{ paddingLeft: sideLeft, paddingRight: sideRight, paddingBottom: Math.max(insets.bottom, 16) }}
      >
        {loading ? (
          <ActivityIndicator size="large" color="#0a5c2e" />
        ) : error ? (
          <View className="w-full items-center rounded-2xl bg-white p-6">
            <Feather name="alert-circle" size={28} color="#dc2626" />
            <Text className="mt-3 text-center text-[14px] text-slate-600">{error}</Text>
            <Pressable onPress={load} className="mt-4 rounded-xl bg-[#0a5c2e] px-6 py-3">
              <Text className="font-bold text-white">Try again</Text>
            </Pressable>
          </View>
        ) : (
          <View className="w-full items-center rounded-3xl bg-white px-6 py-8 shadow-lg">
            <View className="rounded-2xl border-4 border-[#c9a867] bg-white p-3">
              <QRCode value={data.qrCode} size={qrSize} color="#073d1f" backgroundColor="#ffffff" ecl="M" />
            </View>

            <Text className="mt-6 text-center text-[20px] font-extrabold uppercase text-slate-900" numberOfLines={2}>
              {data.name}
            </Text>
            <Text className="mt-1 text-[14px] text-slate-600">
              {data.matricNo} · {data.level}L
            </Text>

            <View className="mt-5 flex-row items-start gap-2 rounded-xl bg-[#f3f8f5] px-4 py-3">
              <Feather name="info" size={15} color="#0a5c2e" style={{ marginTop: 2 }} />
              <Text className="flex-1 text-[12.5px] leading-[18px] text-slate-600">
                Show this code to your lecturer to take attendance. It is personal to you, so do not share it.
              </Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}