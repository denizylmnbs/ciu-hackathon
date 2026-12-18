import { Platform } from "react-native";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../api/endpoints";
import * as SecureStore from "expo-secure-store";
import React, { createContext, useContext, useEffect, useState } from "react";
import { setToken } from "../api/client";
import type { AuthResult, User } from "../api/types";

type AuthState = {
  user: User | null;
  loading: boolean; // açılışta kayıtlı token kontrol ediliyor
  signIn: (r: AuthResult) => Promise<void>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthState>(null as unknown as AuthState);
export const useAuth = () => useContext(Ctx);

const KEY = "ecocampus_auth";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const cache = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Uygulama açılınca daha önce giriş yapılmış mı bak.
  useEffect(() => {
    if (api.demo || Platform.OS === "web") {
      setUser(api.demo);
      setLoading(false);
      return;
    }
    SecureStore.getItemAsync(KEY)
      .then((raw) => {
        if (raw) {
          const saved: AuthResult = JSON.parse(raw);
          setToken(saved.token);
          setUser(saved.user);
        }
      })
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const signIn = async (r: AuthResult) => {
    if (!api.demo && Platform.OS !== "web") await SecureStore.setItemAsync(KEY, JSON.stringify(r));
    cache.clear();
    setToken(r.token);
    setUser(r.user);
  };
  const signOut = async () => {
    setToken(null);
    setUser(null);
    cache.clear();
    if (!api.demo && Platform.OS !== "web") await SecureStore.deleteItemAsync(KEY);
  };

  return <Ctx.Provider value={{ user, loading, signIn, signOut }}>{children}</Ctx.Provider>;
}
