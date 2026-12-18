import type { ScanResult } from "../api/types";
import { supportsV1 } from "../api/preview";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { CameraView, useCameraPermissions } from "expo-camera";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { AppState, Image, Linking, View } from "react-native";
import { ApiError } from "../api/client";
import { Text } from "../i18n";
import { api } from "../api/endpoints";
import {
  Button,
  Card,
  Input,
  Failure,
  Loading,
  Page,
  Heading,
  Label,
  StatusBanner,
  Icon,
  row,
} from "../components/ui";
import { jackpotImage } from "./illustrations";
import { USE_MOCKS } from "../config";
import { colors, spacing } from "../theme";

const messages: Record<string, string> = {
  already_scanned: "Bu etkinliğe zaten katıldın. Tekrar puan alamazsın.",
  invalid_qr: "Bu QR kodu geçersiz.",
  event_not_started: "Etkinlik henüz başlamadı.",
  event_expired: "Etkinlik sona erdi.",
  cooldown: "Biraz bekledikten sonra tekrar okutabilirsin.",
  daily_limit: "Bugünkü tarama sınırına ulaştın.",
  already_used: "Bu fişi başka bir görevli daha önce onayladı.",
  not_found: "Fiş bulunamadı.",
  forbidden: "Bu işlem için yetkin yok.",
};
function feedback(e: unknown) {
  return e instanceof ApiError ? (messages[e.error] ?? e.message) : (e as Error).message;
}
import { Handoff, useGuide } from "../jury/Jury";
export function Scanner({ staff = false }: { staff?: boolean }) {
  const { live, jury, t } = useGuide();
  const guidedCode = staff && live?.stage === "staff" ? live.code : !staff && live?.stage === "join" ? live.event?.qr : undefined;
  const [preview, setPreview] = useState<{ title: string; type: string; code: string }>();
  const me = useQuery({ queryKey: ["me"], queryFn: api.me });
  const participation = useQuery({
    queryKey: ["participation"],
    queryFn: api.participation,
    enabled: supportsV1(me.data) && !staff,
    staleTime: 0,
  });
  const progress = useQuery({ queryKey: ["progress"], queryFn: api.progress, enabled: !staff });
  const jackpot = staff ? null : progress.data?.jackpot;
  const active = useRef(false);
  const cameraReady = useRef(false);
  const [award, setAward] = useState<ScanResult>();
  const [torch, setTorch] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [, requestPermission, getPermission] = useCameraPermissions();
  const [cameraOpen, setCameraOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [demoQr, setDemoQr] = useState(guidedCode ?? "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const locked = useRef(false);
  const opening = useRef(false);
  const client = useQueryClient();

  function clearResult() {
    setMessage("");
    setError("");
    setAward(undefined);
    setCancelled(false);
    setTorch(false);
  }
  useFocusEffect(
    useCallback(() => {
      const listener = AppState.addEventListener("change", (state) => {
        if (state === "background") {
          cameraReady.current = false;
          setTorch(false);
          setCameraOpen(false);
        }
        if (state === "active" && error.includes("kamera izni"))
          void getPermission()
            .then((p) => {
              if (p.granted) setError("");
            })
            .catch(() => {});
      });
      return () => listener.remove();
    }, [error, getPermission]),
  );

  useFocusEffect(
    useCallback(() => {
      active.current = true;
      return () => {
        active.current = false;
        cameraReady.current = false;
        setCameraOpen(false);
        setPreview(undefined);
        setDemoQr("");
        clearResult();
      };
    }, []),
  );

  async function confirm() {
    if (!preview || locked.current) return;
    locked.current = true;
    setPending(true);
    setError("");
    try {
      await api.confirmWithCheck(preview.code);
      if (live && preview.code === guidedCode) jury?.setLive({ ...live, stage: "used" });
      if (active.current) setMessage("Fiş kullanımı onaylandı.");
      await client.invalidateQueries({ queryKey: ["vouchers"] });
    } catch (cause) {
      if (active.current) setError(feedback(cause));
    } finally {
      setPreview(undefined);
      locked.current = false;
      setPending(false);
    }
  }

  const openCamera = async () => {
    if (opening.current || locked.current) return;
    opening.current = true;
    setError("");
    try {
      const permission = await getPermission();
      const current = permission.granted || !permission.canAskAgain ? permission : await requestPermission();
      if (!current.granted) {
        setError("QR okutmak için kamera izni gerekli. İzni telefon ayarlarından açabilirsin.");
        return;
      }
      if (!active.current || locked.current || AppState.currentState === "background") return;
      cameraReady.current = true;
      setMessage("");
      setCameraOpen(true);
    } catch {
      setError("Kamera açılamadı. Tekrar dene.");
    } finally {
      opening.current = false;
    }
  };

  const scan = async (data: string) => {
    if (!active.current || locked.current || preview) return;
    cameraReady.current = false;
    locked.current = true;
    setPending(true);
    setCameraOpen(false);
    setError("");
    setMessage("");
    try {
      setDemoQr("");
      if (staff) {
        const result = await api.preview(data.trim());
        if (result.status !== "active") throw new Error("Bu fiş zaten kullanıldı.");
        if (active.current)
          setPreview({ title: result.reward.title, type: result.reward.type, code: data.trim() });
        return;
      }
      const result = await api.scan(data);
      if (live && data === guidedCode) jury?.setLive({ ...live, stage: "reward" });
      if (active.current) {
        setAward(result);
        setMessage("Katılımın doğrulandı");
      }
      await Promise.all([
        client.invalidateQueries({ queryKey: ["me"] }),
        client.invalidateQueries({ queryKey: ["history"] }),
        client.invalidateQueries({ queryKey: ["progress"] }),
        client.invalidateQueries({ queryKey: ["community"] }),
        client.invalidateQueries({ queryKey: ["leaderboard"] }),
        client.invalidateQueries({ queryKey: ["competition"] }),
        client.invalidateQueries({ queryKey: ["notifications"] }),
        client.invalidateQueries({ queryKey: ["publicProfile"] }),
        client.invalidateQueries({ queryKey: ["participation"] }),
      ]);
    } catch (cause) {
      if (active.current) setError(feedback(cause));
      if (!staff) {
        void client.invalidateQueries({ queryKey: ["participation"] });
        void client.invalidateQueries({ queryKey: ["notifications"] });
      }
    } finally {
      locked.current = false;
      setPending(false);
    }
  };

  if (message || error) {
    const denied = error.includes("kamera izni");
    return (
      <Page narrow>
        <Heading title={staff ? "Fiş kontrolü" : "Tarama sonucu"} />
        <View
          style={{
            alignSelf: "center",
            backgroundColor: error ? colors.warnBg : colors.pale,
            padding: 20,
            borderRadius: 48,
          }}
        >
          <Icon
            name={
              denied ? "camera-off-outline" : error ? "information-outline" : cancelled ? "close" : "check"
            }
            size={44}
            color={error ? colors.warn : colors.primary}
          />
        </View>
        {error ? (
          <StatusBanner
            kind={denied ? "err" : "warn"}
            title={denied ? "Kamera izni kapalı" : staff ? "Ödülü verme" : "Tarama tamamlanmadı"}
            text={error}
          />
        ) : (
          <StatusBanner
            kind={cancelled ? "used" : "ok"}
            title={message}
            text={staff ? (cancelled ? "Fiş kullanılmadı." : "Ödülü verebilirsin.") : undefined}
          />
        )}
        {staff && live?.stage === "used" && <Handoff role="finish" />}
        {award && (
          <>
            <Label weight="black" size={36} color={colors.primary} style={{ textAlign: "center" }}>
              +{award.awarded} EcoPoint
            </Label>
            <Label weight="heavy" style={{ textAlign: "center" }}>
              {award.activity.title}
            </Label>
            {award.multiplier === 3 && (
              <View style={{ ...row, backgroundColor: "#efe9ff", borderRadius: 20, padding: 14 }}>
                <Image source={jackpotImage} accessible={false} resizeMode="contain" style={{ width: 60, height: 60 }} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Label weight="black" size={20} color={colors.purple}>
                    JACKPOT 3×
                  </Label>
                  <Label color="#59319c">Bugünün görevi! Taban puanın 3 katını kazandın.</Label>
                </View>
              </View>
            )}
            {!!award.bonus && (
              <View
                style={{
                  ...row,
                  backgroundColor: "#fff6e7",
                  borderColor: "#f9e6c8",
                  borderWidth: 1,
                  borderRadius: 20,
                  padding: 14,
                }}
              >
                <Icon name="fire" color={colors.orange} size={40} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Label weight="black" size={20}>
                    Eco Streak +{award.bonus}
                  </Label>
                  <Label color="#9e5316">7 günlük seri tamamlandı!</Label>
                </View>
              </View>
            )}
            <Card>
              <Label>Taban puan · {award.activity.points}</Label>
              {award.multiplier != null && <Label>Çarpan · {award.multiplier}×</Label>}
              {award.bonus != null && <Label>Seri bonusu · {award.bonus} EcoPoint</Label>}
              <Label weight="heavy">Yeni bakiyen · {award.newBalance} EcoPoint</Label>
            </Card>
            {award.used && (
              <StatusBanner
                kind="used"
                title="Kullanıldı"
                text="Bu etkinlikten puanını aldın. Diğer öğrenciler katılabilir."
              />
            )}
          </>
        )}
        {denied && (
          <Button
            title="Ayarları aç"
            onPress={() =>
              void Linking.openSettings().catch(() =>
                setError("Ayarlar açılamadı. Kamera iznini elle açabilirsin."),
              )
            }
          />
        )}
        <Button
          title={denied ? "Tekrar dene" : staff ? "Başka fiş tara" : "Yeni QR okut"}
          disabled={pending}
          onPress={() => {
            clearResult();
            if (!USE_MOCKS) void openCamera();
          }}
        />
        <Button title="Ana sayfaya dön" variant="ghost" onPress={() => router.navigate("/")} />
      </Page>
    );
  }

  return (
    <Page narrow>
      <Heading title={staff ? "Fiş doğrula" : "QR tara"} />
      {jackpot && !guidedCode && !preview && !cameraOpen && (
        <View style={{ ...row, backgroundColor: "#efe9ff", borderRadius: 20, padding: 14 }}>
          <Image source={jackpotImage} accessible={false} resizeMode="contain" style={{ width: 52, height: 52 }} />
          <View style={{ flex: 1, gap: 2 }}>
            <Label weight="black" color={colors.purple}>
              Bugünün Jackpot'u
            </Label>
            <Label weight="heavy">{jackpot.title}</Label>
            <Label size={13} color="#59319c">
              Bu görevde taban puanın 3 katı
            </Label>
          </View>
        </View>
      )}
      {preview ? (
        <Card>
          <StatusBanner kind="ok" title="Aktif · Kullanılabilir" />
          <Label size={22} weight="black">
            {preview.title}
          </Label>
          <Label>Ödül türü · {preview.type === "camasirhane" ? "Çamaşırhane" : preview.type}</Label>
          <Text>Ödülü kontrol et. Onayladığında fiş tüketilecek.</Text>
          <Button
            title={pending ? "Onaylanıyor…" : "Onayla"}
            disabled={pending}
            hint={guidedCode ? t("Confirm once to mark this voucher as used.", "Fişi kullanıldı olarak işaretlemek için onayla.") : undefined}
            onPress={() => void confirm()}
          />
          <Button
            title="İptal"
            variant="ghost"
            disabled={pending}
            onPress={() => {
              setPreview(undefined);
              setCancelled(true);
              setMessage("Vazgeçildi");
            }}
          />
        </Card>
      ) : cameraOpen ? (
        <Card>
          <View style={{ height: 280, marginBottom: spacing.md, overflow: "hidden" }}>
            <CameraView
              style={{ flex: 1 }}
              enableTorch={torch}
              barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
              onBarcodeScanned={({ data }) => {
                if (cameraReady.current) void scan(data);
              }}
              onMountError={() => {
                setCameraOpen(false);
                setError("Kamera açılamadı. Tekrar dene.");
              }}
            />
          </View>
          <Button
            title={torch ? "Feneri kapat" : "Feneri aç"}
            variant="ghost"
            onPress={() => setTorch(!torch)}
          />
          <Button
            title="Kamerayı kapat"
            variant="ghost"
            onPress={() => {
              cameraReady.current = false;
              setCameraOpen(false);
            }}
          />
        </Card>
      ) : (
        <Card>
          <Icon name="camera-outline" size={42} />
          <Label weight="heavy" size={18}>
            {staff ? "Öğrencinin fişini tara" : "Etkinlik QR’ını okut, EcoPoint kazan"}
          </Label>
          <Label color={colors.mutedStrong}>
            {staff
              ? "Tarama fişi kullanmaz. Önce ödülü kontrol edeceksin."
              : "Kamera yalnızca QR okumak için kullanılır."}
          </Label>
          <Button
            title={pending ? "QR doğrulanıyor…" : "Kamerayı aç"}
            disabled={pending}
            onPress={() => void openCamera()}
          />
        </Card>
      )}
      {participation.isLoading && <Loading />}
      {participation.error && <Failure error={participation.error} />}
      {participation.data?.slice(0, 5).map((e) => (
        <View key={e.eventId} style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
          <Label size={13} weight="heavy" color={colors.mutedStrong}>
            {e.title ?? "Katıldığın etkinlik"}
          </Label>
          <Label size={13} color={colors.mutedStrong}>
            · Kullanıldı
          </Label>
        </View>
      ))}
      {!preview && !cameraOpen && (
        <Card>
          <View style={{ gap: spacing.sm }}>
            <Label weight="heavy">{staff ? "Fiş kodunu elle gir" : "Kamera okumuyor mu? Kodu elle gir"}</Label>
            <Label size={13} color={colors.mutedStrong}>
              {USE_MOCKS
                ? staff
                  ? "Öğrencinin fiş kodunu gir."
                  : "Etkinlik kodu veya ECO-RECYCLE-001"
                : staff
                  ? "Öğrencinin fiş kodunu gir."
                  : "QR'ın altındaki kodu yaz, örn. ECO-TREE-001"}
            </Label>
            <Input
              placeholder={staff ? "Fiş kodu" : "QR kodunu gir"}
              value={guidedCode ?? demoQr}
              editable={!guidedCode}
              onChangeText={setDemoQr}
              autoCapitalize="none"
              autoCorrect={false}
              onSubmitEditing={() => {
                if (!pending && demoQr.trim()) void scan(manualCode(demoQr));
              }}
            />
            <Button
              title={pending ? "QR doğrulanıyor…" : "Kodu doğrula"}
              disabled={pending || !(guidedCode ?? demoQr).trim()}
              hint={guidedCode ? staff ? t("Check the student’s voucher code.", "Öğrencinin fiş kodunu kontrol et.") : t("The event code is filled in. Verify to earn points.", "Etkinlik kodu hazır. Puan kazanmak için doğrula.") : undefined}
              onPress={() => void scan(manualCode(guidedCode ?? demoQr))}
            />
          </View>
        </Card>
      )}
    </Page>
  );
}

// Kampüs QR kodları büyük harflidir (ECO-TREE-001); elle yazılan kodu aynı biçime getir.
function manualCode(text: string) {
  const code = text.trim();
  return /^eco-/i.test(code) ? code.toUpperCase() : code;
}
