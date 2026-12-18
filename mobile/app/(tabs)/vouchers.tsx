import { AccessGate } from "../../src/components/AccessGate";
import { useQuery } from "@tanstack/react-query";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Text, AppState, Image, View } from "react-native";
import { rewardImages, voucherImage } from "../../src/components/illustrations";
import { VoucherQr } from "../../src/components/VoucherQr";
import { api } from "../../src/api/endpoints";
import { colors, radius, spacing } from "../../src/theme";
import { groupVouchers } from "../../src/vouchers/group";
import { translate } from "../../src/i18n";
import {
  Button,
  Card,
  Empty,
  Failure,
  Heading,
  Label,
  Page,
  Skeleton,
  StatusBanner,
} from "../../src/components/ui";

export default function Vouchers() {
  return (
    <AccessGate role="student">
      <StudentView />
    </AccessGate>
  );
}
import { Handoff, useGuide } from "../../src/jury/Jury";
function StudentView() {
  const { live, jury, t } = useGuide();
  const [visible, setVisible] = useState(false);
  const [id, setId] = useState<string>();
  useFocusEffect(
    useCallback(() => {
      setVisible(true);
      const sub = AppState.addEventListener("change", (state) => setVisible(state === "active"));
      return () => {
        sub.remove();
        setVisible(false);
        setId(undefined);
      };
    }, []),
  );
  const vouchers = useQuery({
    queryKey: ["vouchers"],
    queryFn: api.vouchers,
    enabled: visible,
    staleTime: 0,
    refetchInterval: (q) =>
      visible && id && q.state.data?.some((v) => v.id === id && v.status === "active") ? 3000 : false,
  });
  if (!visible || vouchers.isPending) return <Skeleton />;
  const groups = groupVouchers(vouchers.data ?? []);
  const stack = groups.find((group) => group.some((v) => v.id === id));
  const index = stack?.findIndex((v) => v.id === id) ?? -1;
  const selected = stack?.[index];
  return (
    <Page narrow>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Image
          source={(selected && rewardImages[selected.reward.type]) || voucherImage}
          accessible={false}
          style={{ width: 44, height: 44 }}
        />
        <View style={{ flex: 1 }}>
          <Heading title={selected?.reward.title ?? "Fişlerim"} />
        </View>
      </View>
      {vouchers.error && (
        <>
          <StatusBanner
            kind="warn"
            title="Fiş durumu güncellenemedi"
            text="Bağlantını kontrol et. Kullanımı doğrulamadan ödülü teslim alma."
          />
          <Failure error={vouchers.error} />
        </>
      )}
      {selected ? (
        <>
          {selected.status === "active" && !vouchers.error ? (
            <>
              <VoucherQr code={selected.code} />
              {live?.stage === "voucher" && selected.code === live.code && <Handoff role="staff" />}
              <Text
                selectable
                style={{
                  textAlign: "center",
                  letterSpacing: 1,
                  fontSize: 18,
                  fontWeight: "800",
                  flexShrink: 1,
                }}
              >
                {selected.code}
              </Text>
              {stack && stack.length > 1 && (
                <Button
                  variant="ghost"
                  title={`${translate("Sonraki fiş")} (${index + 1}/${stack.length})`}
                  onPress={() => setId(stack[(index + 1) % stack.length].id)}
                />
              )}
              <StatusBanner
                kind="info"
                title="Onay bekleniyor"
                text="Görevliye göster. Fiş, görevli onayladığında kapanır."
              />
            </>
          ) : (
            selected.status === "used" && (
              <StatusBanner
                kind="used"
                title="Kullanıldı"
                text="Görevli onayladı. Bu fiş tekrar kullanılamaz."
              />
            )
          )}
          <Button
            title={vouchers.isFetching ? "Yenileniyor…" : "Durumu yenile"}
            disabled={vouchers.isFetching}
            onPress={() => void vouchers.refetch()}
          />
          <Button title="Fişlerime dön" variant="ghost" onPress={() => setId(undefined)} />
        </>
      ) : (
        <>
          {!vouchers.error && !vouchers.data?.length && (
            <>
              <Empty text="Henüz fişin yok." />
              <Button title="Ödüllere git" onPress={() => router.navigate("/rewards")} />
            </>
          )}
          {groups.map(([item, ...others]) => (
            <Card key={`${item.status}:${item.reward.id}`}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <Image
                  source={rewardImages[item.reward.type] ?? voucherImage}
                  accessible={false}
                  style={{ width: 40, height: 40, opacity: item.status === "used" ? 0.5 : 1 }}
                />
                <Label weight="heavy" size={16} style={{ flex: 1 }}>
                  {item.reward.title}
                </Label>
                {others.length > 0 && (
                  <View
                    style={{
                      backgroundColor: item.status === "active" ? colors.pale : colors.usedBg,
                      borderRadius: radius.md,
                      paddingHorizontal: spacing.sm,
                      paddingVertical: spacing.xs,
                    }}
                  >
                    <Label weight="heavy" color={item.status === "active" ? colors.dark : colors.used}>
                      ×{others.length + 1}
                    </Label>
                  </View>
                )}
              </View>
              {item.status === "active" ? (
                <Button
                  hint={live?.stage === "voucher" && item.code === live.code ? t("Show the QR for this meal.", "Yemek fişinin QR kodunu aç.") : undefined}
                  title="Fişi göster"
                  disabled={!!vouchers.error}
                  onPress={() => {
                    setId(item.id);
                    void vouchers.refetch();
                  }}
                />
              ) : (
                <>
                  <StatusBanner kind="used" title="Kullanıldı" />
                  {live?.stage === "finish" && live.code === item.code && <Button
                    hint={t("All three roles complete. This voucher can’t be spent again.", "Üç rolü tamamladın. Bu fiş tekrar kullanılamaz.")}
                    title={t("Explore freely", "Uygulamayı keşfet")} icon="check"
                    onPress={() => void jury?.explore()} />}
                </>
              )}
            </Card>
          ))}
        </>
      )}
    </Page>
  );
}
