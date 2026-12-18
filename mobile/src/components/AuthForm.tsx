import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { api } from "../api/endpoints";
import { useAuth } from "../auth/AuthContext";
import { JURY, USE_MOCKS } from "../config";
import { useLang } from "../i18n";
import { colors as c } from "../theme";
import { CampusArt, Logo } from "./Art";
import { LanguageSwitch } from "./LanguageSwitch";
import { Button, ErrorText, Input, Label, panel, row, Tap } from "./ui";

export function AuthForm({ register = false, back, onLogin }: { register?: boolean; back?: () => void; onLogin?: () => void }) {
  const en = useLang() === "en";
  const { signIn } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState(JURY && !register ? "a@example.test" : "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(demo = false) {
    setBusy(true);
    setError("");
    try {
      const address = demo ? "demo@campus.edu" : email.trim();
      if (!/^\S+@\S+\.\S+$/.test(address)) throw new Error("Geçerli bir e-posta adresi yaz.");
      if (register && !name.trim()) throw new Error("Adını ve soyadını yaz.");
      if (!USE_MOCKS && !password) throw new Error("Şifreni yaz.");
      const auth = register
        ? await api.register(address, password, name.trim())
        : await api.login(address, password);
      onLogin?.();
      await signIn(auth);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, padding: 18, alignItems: "center", justifyContent: "center" }}
        >
          <View style={{ ...panel, padding: 0, overflow: "hidden", maxWidth: 450, width: "100%" }}>
            <View
              style={{ height: 150, backgroundColor: c.primary, justifyContent: "center", paddingLeft: 18 }}
            >
              <View style={{ ...row, gap: 6 }}>
                <View style={{ padding: 3, borderRadius: 12, backgroundColor: "white" }}>
                  <Logo size={26} />
                </View>
                <Label size={21} weight="black" color="white">
                  EcoCampus
                </Label>
              </View>
              <View style={{ position: "absolute", right: 0, bottom: 0, width: "49%", height: "100%" }}>
                <CampusArt />
              </View>
            </View>
            <View style={{ padding: 22, gap: 14 }}>
              <LanguageSwitch />
              {back && <Tap onPress={back}><Label weight="heavy" color={c.primary}>{en ? "Back to jury mode" : "Jüri moduna dön"}</Label></Tap>}
              <Label weight="black" size={24}>
                {register ? "Hesap oluştur" : "Tekrar hoş geldin!"}
              </Label>
              {USE_MOCKS && (
                <Label size={14} color={c.muted}>
                  Demo modunda işlem yapıyorsun. Örnek bir e-posta kullanabilirsin. Şifre gerekmez.
                </Label>
              )}
              {register && (
                <Input placeholder="Ad soyad" autoComplete="name" value={name} onChangeText={setName} />
              )}
              <Input
                placeholder="Okul e-postası"
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
              {!USE_MOCKS && (
                <Input placeholder="Şifre" secureTextEntry value={password} onChangeText={setPassword} />
              )}
              {!!error && <ErrorText msg={error} />}
              <Button
                title={busy ? "Bekle…" : register ? "Kayıt ol" : "Giriş yap"}
                onPress={() => submit()}
                disabled={busy}
              />
              {USE_MOCKS && !JURY && !register && (
                <Button
                  title="Demo hesabıyla gir"
                  variant="ghost"
                  disabled={busy}
                  onPress={() => submit(true)}
                />
              )}
              <Tap
                style={{ alignSelf: "center", paddingVertical: 6 }}
                onPress={() => router.replace(register ? "/login" : "/register")}
              >
                <Label weight="heavy" color={c.primary}>
                  {register ? "Zaten hesabım var" : "Hesabın yok mu? Kayıt ol"}
                </Label>
              </Tap>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
