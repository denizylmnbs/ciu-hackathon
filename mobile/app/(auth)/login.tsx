import { Link } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { api } from "../../src/api/endpoints";
import { useAuth } from "../../src/auth/AuthContext";
import { Button, ErrorText, Input } from "../../src/components/ui";
import { colors, spacing } from "../../src/theme";

export default function Login() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true); setError("");
    try { await signIn(await api.login(email.trim(), password)); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: spacing.lg, backgroundColor: colors.bg }}>
      <Text style={{ fontSize: 32, fontWeight: "800", color: colors.primary, marginBottom: spacing.lg }}>🌱 EcoCampus</Text>
      <Input placeholder="Okul e-postası" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <Input placeholder="Şifre" secureTextEntry value={password} onChangeText={setPassword} />
      {!!error && <ErrorText msg={error} />}
      <Button title={busy ? "Giriş yapılıyor…" : "Giriş yap"} onPress={submit} disabled={busy} />
      <Link href="/register" style={{ textAlign: "center", marginTop: spacing.md, color: colors.primary }}>Hesabın yok mu? Kayıt ol</Link>
    </View>
  );
}
