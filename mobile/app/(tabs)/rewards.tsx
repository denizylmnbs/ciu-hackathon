import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, FlatList, Text, View } from "react-native";
import { api } from "../../src/api/endpoints";
import { Button, Card, Empty, Loading } from "../../src/components/ui";
import { colors, spacing } from "../../src/theme";

// Fiş kataloğu: puanla fiş al.
export default function Rewards() {
  const qc = useQueryClient();
  const rewards = useQuery({ queryKey: ["rewards"], queryFn: api.rewards });
  const redeem = useMutation({
    mutationFn: api.redeem,
    onSuccess: (r) => {
      Alert.alert("Fiş alındı 🎉", `Kodun: ${r.voucher.code}\nKalan bakiye: ${r.newBalance}`);
      qc.invalidateQueries({ queryKey: ["me"] });
      qc.invalidateQueries({ queryKey: ["vouchers"] });
    },
    onError: (e) => Alert.alert("Olmadı", (e as Error).message),
  });

  if (rewards.isLoading) return <Loading />;
  return (
    <View style={{ flex: 1, padding: spacing.md, backgroundColor: colors.bg }}>
      <FlatList
        data={rewards.data ?? []}
        keyExtractor={(i) => i.id}
        ListEmptyComponent={<Empty text="Şu an fiş yok." />}
        renderItem={({ item }) => (
          <Card>
            <Text style={{ fontWeight: "700", fontSize: 16 }}>{item.title}</Text>
            <Text style={{ color: colors.muted, marginBottom: spacing.sm }}>{item.cost} EcoPoint · Stok: {item.stock}</Text>
            <Button title="Al" onPress={() => redeem.mutate(item.id)} disabled={redeem.isPending || item.stock <= 0} />
          </Card>
        )}
      />
    </View>
  );
}
