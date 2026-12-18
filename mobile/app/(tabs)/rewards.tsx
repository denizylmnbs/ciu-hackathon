import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { api } from "../../src/api/endpoints";
import type { Reward } from "../../src/api/types";
import { Coin } from "../../src/components/Art";
import { rewardImages } from "../../src/components/illustrations";
import {
  Action,
  Button,
  Empty,
  ErrorText,
  Failure,
  Heading,
  Label,
  Loading,
  Page,
  panel,
  row,
  Sheet,
  Tile,
} from "../../src/components/ui";
import { colors as c } from "../../src/theme";

export default function Rewards() {
  const qc = useQueryClient();
  const me = useQuery({ queryKey: ["me"], queryFn: api.me });
  const rewards = useQuery({ queryKey: ["rewards"], queryFn: api.rewards });
  const [selected, select] = useState<Reward>();
  const redeem = useMutation({
    mutationFn: api.redeem,
    onSuccess: async (r) => {
      await qc.invalidateQueries();
      select(undefined);
      router.navigate({ pathname: "/vouchers", params: { id: r.voucher.id } });
    },
  });
  if (me.error || rewards.error) return <Failure error={(me.error ?? rewards.error)!} />;
  if (me.isPending || rewards.isPending) return <Loading />;
  return (
    <Page narrow>
      <Heading title="Ödüller">
        <Action title="Fişlerim" onPress={() => router.navigate("/vouchers")} />
      </Heading>
      <View style={{ ...row, ...panel, backgroundColor: c.dark, padding: 22 }}>
        <Coin />
        <Label weight="black" size={20} color="white">
          {me.data.balance.toLocaleString("tr-TR")} EcoPoints
        </Label>
      </View>
      {!rewards.data.length && <Empty text="Şu an fiş yok." />}
      {rewards.data.map((r) => {
        const unavailable = r.stock <= 0 ? "Stok tükendi" : me.data.balance < r.cost ? "Yetersiz bakiye" : "";
        return (
          <View key={r.id} style={{ ...panel, gap: 16 }}>
            <View style={row}>
              <Tile
                name={r.type === "yemek" ? "silverware-fork-knife" : "washing-machine"}
                tint={r.type === "yemek" ? "orange" : "blue"}
                image={rewardImages[r.type]}
              />
              <View style={{ flex: 1 }}>
                <Label weight="heavy" size={18}>
                  {r.title}
                </Label>
                <Label color={c.muted}>{r.stock} adet kaldı</Label>
              </View>
              <Label weight="heavy" color={c.primary}>
                {r.cost} puan
              </Label>
            </View>
            <Button
              title={unavailable || "Fiş al"}
              disabled={!!unavailable}
              onPress={() => {
                redeem.reset();
                select(r);
              }}
            />
          </View>
        );
      })}
      {selected && (
        <Sheet
          title={selected.title}
          close={() => {
            if (!redeem.isPending) select(undefined);
          }}
        >
          <Label>Bu fişi aldığında bakiyenden {selected.cost} EcoPoints düşülecek.</Label>
          {redeem.error && <ErrorText msg={redeem.error.message} />}
          <Button
            title={redeem.isPending ? "Alınıyor…" : "Satın almayı onayla"}
            disabled={redeem.isPending}
            onPress={() => redeem.mutate(selected.id)}
          />
        </Sheet>
      )}
    </Page>
  );
}
