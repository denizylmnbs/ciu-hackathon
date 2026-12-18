import { useQueryClient } from "@tanstack/react-query";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { api } from "../../src/api/endpoints";
import { Button, Card, ErrorText, Input } from "../../src/components/ui";
import { USE_MOCKS } from "../../src/config";
import { colors, spacing } from "../../src/theme";

export default function Scan() {
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraOpen, setCameraOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [demoQr, setDemoQr] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const locked = useRef(false);
  const client = useQueryClient();

  useFocusEffect(useCallback(() => () => setCameraOpen(false), []));

  const openCamera = async () => {
    setError("");
    try {
      const current = permission?.granted ? permission : await requestPermission();
      if (!current.granted) {
        setError("QR okutmak için kamera izni gerekli. İzni telefon ayarlarından açabilirsin.");
        return;
      }
      setCameraOpen(true);
    } catch {
      setError("Kamera açılamadı. Tekrar dene.");
    }
  };

  const scan = async (data: string) => {
    if (locked.current) return;
    locked.current = true;
    setPending(true);
    setCameraOpen(false);
    setError("");
    setMessage("");
    try {
      const result = await api.scan(data);
      setMessage(`+${result.awarded} EcoPoint kazandın · ${result.activity.title}`);
      await Promise.all([
        client.invalidateQueries({ queryKey: ["me"] }),
        client.invalidateQueries({ queryKey: ["history"] }),
        client.invalidateQueries({ queryKey: ["progress"] }),
        client.invalidateQueries({ queryKey: ["community"] }),
        client.invalidateQueries({ queryKey: ["leaderboard"] }),
      ]);
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      locked.current = false;
      setPending(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, backgroundColor: colors.bg, flexGrow: 1 }}>
      {cameraOpen ? (
        <Card>
          <View style={{ height: 280, marginBottom: spacing.md, overflow: "hidden" }}>
            <CameraView
              style={{ flex: 1 }}
              barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
              onBarcodeScanned={({ data }) => void scan(data)}
              onMountError={() => {
                setCameraOpen(false);
                setError("Kamera açılamadı. Tekrar dene.");
              }}
            />
          </View>
          <Button title="Kamerayı kapat" variant="ghost" onPress={() => setCameraOpen(false)} />
        </Card>
      ) : (
        <Button title={pending ? "QR doğrulanıyor…" : "Kamerayı aç"} disabled={pending} onPress={() => void openCamera()} />
      )}
      {!!message && <Text accessibilityRole="alert" style={{ color: colors.primary, marginVertical: spacing.md, fontWeight: "700" }}>{message}</Text>}
      {!!error && <ErrorText msg={error} />}
      {USE_MOCKS && (
        <View style={{ marginTop: spacing.md }}>
          <Card>
            <Text style={{ color: colors.text, fontWeight: "700", marginBottom: spacing.sm }}>Demo QR kodu</Text>
            <Text style={{ color: colors.muted, marginBottom: spacing.md }}>ECO-RECYCLE-001 veya ECO-CLEANUP-001</Text>
            <Input
              placeholder="QR kodunu gir"
              value={demoQr}
              onChangeText={setDemoQr}
              autoCapitalize="characters"
              autoCorrect={false}
            />
            <Button
              title="Demo kodunu doğrula"
              disabled={pending || !demoQr.trim()}
              onPress={() => void scan(demoQr)}
            />
          </Card>
        </View>
      )}
    </ScrollView>
  );
}
