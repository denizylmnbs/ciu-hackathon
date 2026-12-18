import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FlatList, Text, View } from "react-native";
import { VoucherQr } from "../../src/components/VoucherQr";
import { api } from "../../src/api/endpoints";
import { Button, Card, Empty, ErrorText, Loading } from "../../src/components/ui";
import { colors, spacing } from "../../src/theme";

export default function Vouchers() {
  const client = useQueryClient();
  const vouchers = useQuery({ queryKey: ["vouchers"], queryFn: api.vouchers });
  const useVoucher = useMutation({
    mutationFn: api.useVoucher,
    onSuccess: () => client.invalidateQueries({ queryKey: ["vouchers"] }),
  });

  if (vouchers.isLoading) return <Loading />;
  return (
    <View style={{ flex: 1, padding: spacing.md, backgroundColor: colors.bg }}>
      {vouchers.isError && (
        <Card>
          <ErrorText msg={vouchers.error.message} />
          <Button title="Tekrar dene" onPress={() => void vouchers.refetch()} />
        </Card>
      )}
      {useVoucher.isError && <ErrorText msg={useVoucher.error.message} />}
      <FlatList
        data={vouchers.data ?? []}
        keyExtractor={(item) => item.id}
        refreshing={vouchers.isRefetching}
        onRefresh={() => void vouchers.refetch()}
        ListEmptyComponent={vouchers.isError ? undefined : <Empty text="Henüz fişin yok. Fişler sekmesinden alabilirsin." />}
        renderItem={({ item }) => (
          <Card>
            <Text style={{ fontWeight: "700", fontSize: 16 }}>{item.reward.title}</Text>
            <Text selectable style={{ fontSize: 20, letterSpacing: 2, marginVertical: spacing.sm }}>{item.code}</Text>
            {item.status === "active" ? (
              <>
                {!!item.code && (
                  <View accessibilityLabel="Fiş QR kodu" style={{ alignItems: "center", marginVertical: spacing.sm }}>
                    <VoucherQr code={item.code} />
                  </View>
                )}
                <Button
                  title="Kullanıldı olarak işaretle"
                  variant="ghost"
                  disabled={useVoucher.isPending}
                  onPress={() => useVoucher.mutate(item.id)}
                />
              </>
            ) : (
              <Text style={{ color: colors.muted }}>Kullanıldı</Text>
            )}
          </Card>
        )}
      />
    </View>
  );
}
