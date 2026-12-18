import { Link } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { api } from "../../src/api/endpoints";
import { useAuth } from "../../src/auth/AuthContext";
import { Button, ErrorText, Input } from "../../src/components/ui";
import { colors, spacing } from "../../src/theme";

export default function Register() {
  const { signIn } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true); setError("");
    try { await signIn(await api.register(email.trim(), password, name.trim())); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: spacing.lg, backgroundColor: colors.bg }}>
      <Text style={{ fontSize: 28, fontWeight: "800", color: colors.primary, marginBottom: spacing.lg }}>Kayıt ol</Text>
      <Input placeholder="Ad Soyad" value={name} onChangeText={setName} />
      <Input placeholder="Okul e-postası" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <Input placeholder="Şifre" secureTextEntry value={password} onChangeText={setPassword} />
      {!!error && <ErrorText msg={error} />}
      <Button title={busy ? "Kaydediliyor…" : "Kayıt ol"} onPress={submit} disabled={busy} />
      <Link href="/login" style={{ textAlign: "center", marginTop: spacing.md, color: colors.primary }}>Zaten hesabım var</Link>
    </View>
  );
}
