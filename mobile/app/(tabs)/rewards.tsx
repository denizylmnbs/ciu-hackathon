import { AccessGate } from "../../src/components/AccessGate";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "expo-router";
import { ApiError } from "../../src/api/client";
import { useRef, useState } from "react";
import { FlatList, View } from "react-native";
import { Text, translate, useLang } from "../../src/i18n";
import { api } from "../../src/api/endpoints";
import type { Reward } from "../../src/api/types";
import { Coin } from "../../src/components/Art";
import { rewardImages, voucherImage } from "../../src/components/illustrations";
import { Button, Card, Empty, ErrorText, Heading, Label, Loading, row, Sheet, Tile } from "../../src/components/ui";
import { colors, spacing } from "../../src/theme";

export default function Rewards() {
  return (
    <AccessGate role="student">
      <StudentView />
    </AccessGate>
  );
}
function StudentView() {
  useLang();
  const client = useQueryClient();
  const [selected, select] = useState<Reward>();
  const rewards = useQuery({ queryKey: ["rewards"], queryFn: api.rewards });
  const me = useQuery({ queryKey: ["me"], queryFn: api.me });
  const balance = me.data?.balance;
  const lock = useRef(false);
  const redeem = useMutation({
    mutationFn: api.redeem,
    onSettled: () => {
      lock.current = false;
    },
    onError: (error) => {
      if (error instanceof ApiError && error.uncertain) void client.invalidateQueries();
    },
    onSuccess: async () => {
      select(undefined);
      await Promise.all([
        client.invalidateQueries({ queryKey: ["me"] }),
        client.invalidateQueries({ queryKey: ["history"] }),
        client.invalidateQueries({ queryKey: ["rewards"] }),
        client.invalidateQueries({ queryKey: ["vouchers"] }),
        client.invalidateQueries({ queryKey: ["community"] }),
      ]);
    },
  });

  if (rewards.isLoading) return <Loading />;
  return (
    <View style={{ flex: 1, padding: spacing.md, backgroundColor: colors.bg }}>
      <View style={{ marginBottom: spacing.md }}>
        <Heading title="Ödüller">
          {balance !== undefined && (
            <View style={{ ...row, gap: 5 }}>
              <Coin size={20} />
              <Label weight="heavy" color={colors.primary}>
                {balance.toLocaleString("tr-TR")} EcoPoint
              </Label>
            </View>
          )}
        </Heading>
      </View>
      {rewards.isError && (
        <Card>
          <ErrorText msg={rewards.error.message} />
          <Button title="Tekrar dene" onPress={() => void rewards.refetch()} />
        </Card>
      )}
      {redeem.isSuccess && (
        <Card>
          <Text accessibilityRole="alert" style={{ color: colors.primary, marginBottom: spacing.sm }}>
            Fiş alındı · Kalan bakiye {redeem.data.newBalance} EcoPoint
          </Text>
          <Link href="/vouchers" style={{ color: colors.primary, fontWeight: "700" }}>
            {translate("Fişlerime git")}
          </Link>
        </Card>
      )}
      <FlatList
        data={rewards.data ?? []}
        keyExtractor={(item) => item.id}
        refreshing={rewards.isRefetching}
        onRefresh={() => void rewards.refetch()}
        ListEmptyComponent={rewards.isError ? undefined : <Empty text="Şu an fiş yok." />}
        renderItem={({ item }) => {
          const short = balance !== undefined && balance < item.cost ? item.cost - balance : 0;
          return (
          <Card>
            <View style={{ ...row, marginBottom: spacing.md }}>
              <Tile
                name="ticket-outline"
                tint={item.type === "yemek" ? "orange" : "blue"}
                image={rewardImages[item.type] ?? voucherImage}
              />
              <View style={{ flex: 1 }}>
                <Label weight="heavy" size={16}>
                  {item.title}
                </Label>
                <Label color={colors.muted}>
                  {item.cost} EcoPoint · Stok {item.stock}
                </Label>
              </View>
            </View>
            <Button
              title={item.stock <= 0 ? "Stok tükendi" : short ? `${short} puan eksik` : "Fiş al"}
              onPress={() => {
                redeem.reset();
                select(item);
              }}
              disabled={redeem.isPending || item.stock <= 0 || short > 0}
            />
          </Card>
          );
        }}
      />
      {selected && (
        <Sheet
          title={selected.title}
          close={() => {
            if (!redeem.isPending) select(undefined);
          }}
        >
          <Label>Bu fişi aldığında bakiyenden {selected.cost} EcoPoint düşülecek.</Label>
          {redeem.error && (
            <ErrorText
              msg={
                redeem.error instanceof ApiError && redeem.error.uncertain
                  ? "Satın alma doğrulanamadı. Tekrar almadan önce Fişlerim ekranını kontrol et."
                  : redeem.error.message
              }
            />
          )}
          <Button
            title={redeem.isPending ? "Alınıyor…" : "Satın almayı onayla"}
            disabled={redeem.isPending || (redeem.error instanceof ApiError && redeem.error.uncertain)}
            onPress={() => {
              if (!lock.current) {
                lock.current = true;
                redeem.mutate(selected.id);
              }
            }}
          />
        </Sheet>
      )}
    </View>
  );
}
