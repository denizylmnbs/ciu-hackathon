import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "expo-router";
import { FlatList, Text, View } from "react-native";
import { api } from "../../src/api/endpoints";
import { Button, Card, Empty, ErrorText, Loading } from "../../src/components/ui";
import { colors, spacing } from "../../src/theme";

export default function Rewards() {
  const client = useQueryClient();
  const rewards = useQuery({ queryKey: ["rewards"], queryFn: api.rewards });
  const redeem = useMutation({
    mutationFn: api.redeem,
    onSuccess: () => Promise.all([
      client.invalidateQueries({ queryKey: ["me"] }),
      client.invalidateQueries({ queryKey: ["history"] }),
      client.invalidateQueries({ queryKey: ["rewards"] }),
      client.invalidateQueries({ queryKey: ["vouchers"] }),
      client.invalidateQueries({ queryKey: ["demo-community"] }),
    ]),
  });

  if (rewards.isLoading) return <Loading />;
  return (
    <View style={{ flex: 1, padding: spacing.md, backgroundColor: colors.bg }}>
      {rewards.isError && (
        <Card>
          <ErrorText msg={rewards.error.message} />
          <Button title="Tekrar dene" onPress={() => void rewards.refetch()} />
        </Card>
      )}
      {redeem.isError && <ErrorText msg={redeem.error.message} />}
      {redeem.isSuccess && (
        <Card>
          <Text accessibilityRole="alert" style={{ color: colors.primary, marginBottom: spacing.sm }}>
            Fiş alındı · Kalan bakiye {redeem.data.newBalance} EcoPoint
          </Text>
          <Link href="/vouchers" style={{ color: colors.primary, fontWeight: "700" }}>Fişlerime git</Link>
        </Card>
      )}
      <FlatList
        data={rewards.data ?? []}
        keyExtractor={(item) => item.id}
        refreshing={rewards.isRefetching}
        onRefresh={() => void rewards.refetch()}
        ListEmptyComponent={rewards.isError ? undefined : <Empty text="Şu an fiş yok." />}
        renderItem={({ item }) => (
          <Card>
            <Text style={{ fontWeight: "700", fontSize: 16 }}>{item.title}</Text>
            <Text style={{ color: colors.muted, marginBottom: spacing.sm }}>{item.cost} EcoPoint · Stok {item.stock}</Text>
            <Button
              title={item.stock <= 0 ? "Stok tükendi" : "Fiş al"}
              onPress={() => redeem.mutate(item.id)}
              disabled={redeem.isPending || item.stock <= 0}
            />
          </Card>
        )}
      />
    </View>
  );
}
