import { useQuery } from "@tanstack/react-query";
import { FlatList, Text, View } from "react-native";
import { api } from "../../src/api/endpoints";
import { Card, Empty, ErrorText, Loading } from "../../src/components/ui";
import { colors, spacing } from "../../src/theme";

// Ana ekran: EcoPoint bakiyesi + son hareketler.
export default function Home() {
  const me = useQuery({ queryKey: ["me"], queryFn: api.me });
  const history = useQuery({ queryKey: ["history"], queryFn: api.history });

  if (me.isLoading) return <Loading />;
  if (me.error) return <ErrorText msg={(me.error as Error).message} />;

  return (
    <View style={{ flex: 1, padding: spacing.md, backgroundColor: colors.bg }}>
      <Card>
        <Text style={{ color: colors.muted }}>Merhaba, {me.data?.user.name}</Text>
        <Text style={{ fontSize: 40, fontWeight: "800", color: colors.primary }}>{me.data?.balance} EcoPoint</Text>
      </Card>
      <Text style={{ fontWeight: "700", marginVertical: spacing.sm }}>Son hareketler</Text>
      <FlatList
        data={history.data ?? []}
        keyExtractor={(i) => i.id}
        ListEmptyComponent={<Empty text="Henüz hareket yok. Bir QR okutarak başla!" />}
        renderItem={({ item }) => (
          <Card>
            <Text>{item.reason}</Text>
            <Text style={{ color: item.delta >= 0 ? colors.primary : colors.danger, fontWeight: "700" }}>
              {item.delta >= 0 ? "+" : ""}{item.delta}
            </Text>
          </Card>
        )}
      />
    </View>
  );
}
