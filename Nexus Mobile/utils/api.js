import axios from "axios";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { startLoading, stopLoading } from "../components/Toploader";

const TOKEN_KEY = "token";

export const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 15000,
});

/* ------------------------------- interceptors ------------------------------ */
api.interceptors.request.use(
  async (config) => {
    startLoading();
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      if (token) config.headers.Authorization = `Bearer ${token}`;
    } catch {}
    return config;
  },
  (error) => {
    stopLoading();
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    stopLoading();
    return response;
  },
  (error) => {
    stopLoading();
    return Promise.reject(error);
  }
);

/* --------------------------------- session --------------------------------- */
export async function saveSession(token, user) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
  await AsyncStorage.setItem("user", JSON.stringify(user)); // same key your root layout reads
}

export async function clearSession() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await AsyncStorage.removeItem("user");
}

// call this from the login screen; it returns the student or throws
export async function loginStudent(identifier, password) {
  const res = await api.post("/login", { identifier, password });
  await saveSession(res.data.token, res.data.student);
  return res.data.student;
}