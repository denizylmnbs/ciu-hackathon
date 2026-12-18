import { useQueryClient } from "@tanstack/react-query";
import * as SecureStore from "expo-secure-store";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Alert, Platform } from "react-native";
import { setToken, setUnauthorizedHandler, setForbiddenHandler } from "../api/client";
import type { AuthResult, User } from "../api/types";
import { USE_MOCKS } from "../config";

type AuthState = {
  user: User | null;
  loading: boolean;
  signIn: (result: AuthResult) => Promise<void>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthState>(null as unknown as AuthState);
export const useAuth = () => useContext(Ctx);

const KEY = USE_MOCKS ? "ecocampus_auth_demo" : "ecocampus_auth_live";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const client = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const signOut = useCallback(async () => {
    setToken(null);
    setUser(null);
    client.clear();
    if (!USE_MOCKS && Platform.OS !== "web") await SecureStore.deleteItemAsync(KEY).catch(() => {});
  }, [client]);

  useEffect(() => {
    let active = true;
    const savedSession =
      USE_MOCKS || Platform.OS === "web" ? Promise.resolve(null) : SecureStore.getItemAsync(KEY);
    savedSession
      .then((raw) => {
        if (!active || !raw) return;
        const saved: AuthResult = JSON.parse(raw);
        if (typeof saved.token === "string" && saved.user?.id) {
          setToken(saved.token);
          setUser(saved.user);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    setForbiddenHandler(() => {
      Alert.alert("Yetki gerekli", "Bu işlem için yetkin yok. Hesabın yeniden kontrol ediliyor.");
      void client.invalidateQueries({ queryKey: ["me"] });
    });
    setUnauthorizedHandler(() => void signOut());
    return () => {
      active = false;
      setUnauthorizedHandler(null);
      setForbiddenHandler(null);
    };
  }, [signOut, client]);

  const signIn = async (result: AuthResult) => {
    if (!USE_MOCKS && Platform.OS !== "web") await SecureStore.setItemAsync(KEY, JSON.stringify(result));
    client.clear();
    setToken(result.token);
    setUser(result.user);
  };

  return <Ctx.Provider value={{ user, loading, signIn, signOut }}>{children}</Ctx.Provider>;
}
