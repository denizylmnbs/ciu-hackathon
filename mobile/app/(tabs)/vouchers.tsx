import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { api } from "../../src/api/endpoints";
import {
  Action,
  Button,
  Empty,
  ErrorText,
  Failure,
  Heading,
  Icon,
  Label,
  Loading,
  Page,
  panel,
  row,
  Sheet,
} from "../../src/components/ui";
import { colors as c } from "../../src/theme";

export default function Vouchers() {
  const qc = useQueryClient();
  const vouchers = useQuery({ queryKey: ["vouchers"], queryFn: api.vouchers });
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [active, open] = useState(id);
  const [confirm, setConfirm] = useState(false);
  const selected = vouchers.data?.find((v) => String(v.id) === active && v.status === "active");
  const mark = useMutation({
    mutationFn: api.useVoucher,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["vouchers"] });
      close();
    },
  });
  function close() {
    open(undefined);
    setConfirm(false);
    if (id) router.setParams({ id: undefined });
  }
  return (
    <Page narrow>
      <Heading title="Fişlerim">
        <Action title="Ödüller" onPress={() => router.navigate("/rewards")} />
      </Heading>
      {vouchers.error ? (
        <Failure error={vouchers.error} />
      ) : vouchers.isPending ? (
        <Loading />
      ) : !vouchers.data.length ? (
        <Empty text="Henüz fişin yok. Ödüllerden bir fiş alabilirsin." />
      ) : (
        vouchers.data.map((v) => (
          <View key={v.id} style={{ ...panel, gap: 16 }}>
            <View style={row}>
              <Icon name="ticket-confirmation-outline" size={30} />
              <Label weight="heavy" size={18} style={{ flex: 1 }}>
                {v.reward.title}
              </Label>
              <Label weight="bold" color={v.status === "used" ? c.muted : c.primary}>
                {v.status === "used" ? "Kullanıldı" : "Aktif"}
              </Label>
            </View>
            {v.status === "active" && (
              <Button
                title="Fişi göster"
                variant="ghost"
                onPress={() => {
                  mark.reset();
                  open(String(v.id));
                }}
              />
            )}
          </View>
        ))
      )}
      {selected && (
        <Sheet
          title={selected.reward.title}
          close={() => {
            if (!mark.isPending) close();
          }}
        >
          <View style={{ alignItems: "center", gap: 16, padding: 10 }}>
            <QRCode value={selected.code} size={176} color="#0b2e23" />
            <Label weight="heavy" size={19} style={{ letterSpacing: 1 }}>
              {selected.code}
            </Label>
          </View>
          {mark.error && <ErrorText msg={mark.error.message} />}
          {confirm ? (
            <>
              <Label>Fişi kullandın mı? Bu işlemin ardından kod tekrar gösterilemez.</Label>
              <Button
                title="Evet, kullandım"
                disabled={mark.isPending}
                onPress={() => mark.mutate(selected.id)}
              />
              <Button
                title="Vazgeç"
                disabled={mark.isPending}
                variant="ghost"
                onPress={() => setConfirm(false)}
              />
            </>
          ) : (
            <>
              <Label>Ödülünü alırken bu kodu görevliye göster.</Label>
              <Button title="Kullanıldı olarak işaretle" onPress={() => setConfirm(true)} />
            </>
          )}
        </Sheet>
      )}
    </Page>
  );
}
