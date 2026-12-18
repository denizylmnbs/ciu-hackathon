import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FlatList, Text, View } from "react-native";
import { api } from "../../src/api/endpoints";
import { Button, Card, Empty, Loading } from "../../src/components/ui";
import { colors, spacing } from "../../src/theme";

// Fişlerim: aldığın fişlerin kodu. "Kullanıldı" işaretlenebilir.
// TODO(Ali/Alp): kodu QR olarak da göster (örn. react-native-qrcode-svg).
export default function Vouchers() {
  const qc = useQueryClient();
  const vouchers = useQuery({ queryKey: ["vouchers"], queryFn: api.vouchers });
  const use = useMutation({
    mutationFn: api.useVoucher,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["vouchers"] }),
  });

  if (vouchers.isLoading) return <Loading />;
  return (
    <View style={{ flex: 1, padding: spacing.md, backgroundColor: colors.bg }}>
      <FlatList
        data={vouchers.data ?? []}
        keyExtractor={(i) => i.id}
        ListEmptyComponent={<Empty text="Henüz fişin yok. Fişler sekmesinden al!" />}
        renderItem={({ item }) => (
          <Card>
            <Text style={{ fontWeight: "700", fontSize: 16 }}>{item.reward.title}</Text>
            <Text style={{ fontSize: 24, letterSpacing: 2, marginVertical: spacing.sm }}>{item.code}</Text>
            {item.status === "active"
              ? <Button title="Kullanıldı olarak işaretle" variant="ghost" onPress={() => use.mutate(item.id)} />
              : <Text style={{ color: colors.muted }}>Kullanıldı</Text>}
          </Card>
        )}
      />
    </View>
  );
}
