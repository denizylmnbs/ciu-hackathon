import { useQueryClient } from "@tanstack/react-query";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useState } from "react";
import { Text, View } from "react-native";
import { api } from "../../src/api/endpoints";
import { Button, ErrorText } from "../../src/components/ui";
import { colors, spacing } from "../../src/theme";

// QR okut → POST /activities/scan → kazanılan puanı göster.
export default function Scan() {
  const [permission, requestPermission] = useCameraPermissions();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const qc = useQueryClient();

  if (!permission) return null;
  if (!permission.granted) {
    return (
      <View style={{ flex: 1, justifyContent: "center", padding: spacing.lg }}>
        <Text style={{ marginBottom: spacing.md }}>QR okutmak için kamera izni gerekli.</Text>
        <Button title="İzin ver" onPress={requestPermission} />
      </View>
    );
  }

  const onScanned = async ({ data }: { data: string }) => {
    if (busy) return;                 // aynı QR'ı arka arkaya okumasın
    setBusy(true); setError(""); setMessage("");
    try {
      const r = await api.scan(data);
      setMessage(`+${r.awarded} EcoPoint kazandın! (${r.activity.title})`);
      qc.invalidateQueries({ queryKey: ["me"] });
      qc.invalidateQueries({ queryKey: ["history"] });
    } catch (e) { setError((e as Error).message); }
  };

  return (
    <View style={{ flex: 1 }}>
      <CameraView style={{ flex: 1 }} barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        onBarcodeScanned={busy ? undefined : onScanned} />
      <View style={{ padding: spacing.md, backgroundColor: colors.bg }}>
        {!!message && <Text style={{ color: colors.primary, fontWeight: "700", fontSize: 18 }}>{message}</Text>}
        {!!error && <ErrorText msg={error} />}
        {busy && <Button title="Tekrar tara" onPress={() => { setBusy(false); setMessage(""); setError(""); }} />}
      </View>
    </View>
  );
}
