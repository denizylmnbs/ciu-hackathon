import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CameraView, useCameraPermissions } from "expo-camera";
import { router, useIsFocused, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { Linking, Platform, View } from "react-native";
import { api } from "../../src/api/endpoints";
import { useTasks } from "../../src/components/Tasks";
import {
  Button,
  ErrorText,
  Failure,
  Heading,
  Icon,
  Label,
  Loading,
  Page,
  panel,
} from "../../src/components/ui";
import { colors as c } from "../../src/theme";

export default function Scan() {
  const [permission, requestPermission] = useCameraPermissions();
  const [camera, showCamera] = useState(!api.demo);
  const [problem, setProblem] = useState("");
  const focused = useIsFocused();
  const { task } = useLocalSearchParams<{ task?: string }>();
  const { tasks, campus, loading, error } = useTasks();
  const selected = tasks.find((t) => t.code === (task ?? campus?.jackpot)) ?? tasks[0];
  const locked = useRef(false);
  const qc = useQueryClient();
  const scan = useMutation({
    mutationFn: api.scan,
    onSuccess: () => qc.invalidateQueries(),
  });
  // Kamera tek kareden birden fazla olay gönderebilir.
  function submit(data: string) {
    if (locked.current) return;
    locked.current = true;
    scan.mutate(data);
  }
  async function start() {
    try {
      setProblem("");
      if (!permission?.granted && !(await requestPermission()).granted) {
        setProblem("Kamera izni verilmedi. Ayarlardan kamera erişimini açabilirsin.");
        return;
      }
      showCamera(true);
    } catch {
      setProblem("Kameraya erişilemedi. İzinleri kontrol et.");
    }
  }
  const result = scan.data;
  return (
    <Page narrow>
      <Heading title="QR Tara" />
      {scan.isPending ? (
        <Loading />
      ) : result ? (
        <View style={{ ...panel, gap: 16, alignItems: "center", padding: 26 }}>
          <Icon name="check-circle" size={56} />
          <Label size={24} weight="black" color={c.primary}>
            +{result.awarded} EcoPoints
          </Label>
          <Label weight="heavy" size={18}>
            {result.activity.title}
          </Label>
          {campus && result.awarded > campus.details[result.activity.code]?.award && (
            <Label>7 günlük seri bonusu dahil</Label>
          )}
          <Label color={c.muted}>Yeni bakiyen {result.newBalance.toLocaleString("tr-TR")} EcoPoints</Label>
          <Button title="Ödüllere git" icon="gift-outline" onPress={() => router.navigate("/rewards")} />
        </View>
      ) : scan.error ? (
        <ErrorText msg={scan.error.message} />
      ) : (
        <>
          <View style={{ ...panel, gap: 16, padding: 22 }}>
            <Label weight="heavy" size={19}>
              {task && selected ? selected.title : "Görevini doğrula"}
            </Label>
            <Label color={c.muted}>
              Görevlinin verdiği QR kodunu kameraya göster. Okuttuğun kod hangi göreve aitse o görev
              doğrulanır.
            </Label>
            {camera && focused && permission?.granted && !problem ? (
              <CameraView
                style={{
                  width: "100%",
                  maxWidth: 400,
                  aspectRatio: 1,
                  alignSelf: "center",
                  borderRadius: 18,
                  overflow: "hidden",
                }}
                barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                onBarcodeScanned={({ data }) => submit(data)}
                onMountError={() => setProblem("Kamera açılamadı. Erişimi kontrol et.")}
              />
            ) : (
              <Button title="Kamerayı aç" icon="camera-outline" onPress={start} />
            )}
            {!!problem && <ErrorText msg={problem} />}
            {Platform.OS !== "web" && permission && !permission.canAskAgain && !permission.granted && (
              <Button variant="ghost" title="Ayarlara git" onPress={() => Linking.openSettings()} />
            )}
          </View>
          {api.demo &&
            (error ? (
              <Failure error={error} />
            ) : loading ? (
              <Loading />
            ) : (
              selected && (
                <View style={{ ...panel, gap: 12 }}>
                  <Label weight="heavy">Demo · {selected.title}</Label>
                  <Label color={c.muted}>Kameraya ihtiyaç duymadan bu görevin örnek QR kodunu dene.</Label>
                  <Button
                    title="Demo QR okut"
                    icon="qrcode-scan"
                    onPress={() => submit("eco:" + selected.code)}
                  />
                </View>
              )
            ))}
        </>
      )}
      {(scan.isError || scan.isSuccess) && (
        <Button
          title="Tekrar tara"
          variant="ghost"
          onPress={() => {
            locked.current = false;
            scan.reset();
            showCamera(false);
          }}
        />
      )}
      <Button title="Görev seç" variant="ghost" onPress={() => router.navigate("/tasks")} />
    </Page>
  );
}
