import { useQuery } from "@tanstack/react-query";
import { Link } from "expo-router";
import { FlatList, Text, View } from "react-native";
import { api } from "../../src/api/endpoints";
import { useAuth } from "../../src/auth/AuthContext";
import { Button, Card, Empty, ErrorText, Loading } from "../../src/components/ui";
import { USE_MOCKS } from "../../src/config";
import { colors, spacing } from "../../src/theme";

export default function Home() {
  const { user } = useAuth();
  const me = useQuery({ queryKey: ["me"], queryFn: api.me });
  const history = useQuery({ queryKey: ["history"], queryFn: api.history });

  if (me.isLoading) return <Loading />;
  if (me.isError) {
    return (
      <View style={{ padding: spacing.md }}>
        <ErrorText msg={me.error.message} />
        <Button title="Tekrar dene" onPress={() => void me.refetch()} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, padding: spacing.md, backgroundColor: colors.bg }}>
      <Card>
        {USE_MOCKS && <Text style={{ color: colors.muted }}>Demo modu</Text>}
        <Text style={{ color: colors.muted }}>Merhaba, {(user ?? me.data?.user)?.name}</Text>
        <Text style={{ fontSize: 40, fontWeight: "800", color: colors.primary }}>{me.data?.balance} EcoPoint</Text>
        <Link href="/activities" style={{ color: colors.primary, fontWeight: "700", marginTop: spacing.sm }}>Aktiviteleri gör</Link>
        {USE_MOCKS && (
          <Link href="/community" style={{ color: colors.primary, fontWeight: "700", marginTop: spacing.sm }}>Topluluk etkinlikleri</Link>
        )}
      </Card>
      <Text style={{ fontWeight: "700", marginBottom: spacing.sm }}>Son hareketler</Text>
      {history.isLoading && <Loading />}
      {history.isError && (
        <Card>
          <ErrorText msg={history.error.message} />
          <Button title="Tekrar dene" onPress={() => void history.refetch()} />
        </Card>
      )}
      <FlatList
        data={history.data ?? []}
        keyExtractor={(item) => item.id}
        refreshing={me.isRefetching || history.isRefetching}
        onRefresh={() => { void me.refetch(); void history.refetch(); }}
        ListEmptyComponent={history.isSuccess ? <Empty text="Henüz hareket yok. Bir QR okutarak başla." /> : undefined}
        renderItem={({ item }) => (
          <Card>
            <Text>{item.reason}</Text>
            <Text style={{ fontWeight: "700", color: item.delta >= 0 ? colors.primary : colors.danger }}>
              {item.delta >= 0 ? "+" : ""}{item.delta} EcoPoint
            </Text>
          </Card>
        )}
      />
    </View>
  );
}
