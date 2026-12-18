import { useQuery } from "@tanstack/react-query";
import { FlatList, Text, View } from "react-native";
import { api } from "../../src/api/endpoints";
import { useAuth } from "../../src/auth/AuthContext";
import { Button, Card, Loading } from "../../src/components/ui";
import { colors, spacing } from "../../src/theme";

// Profil + liderlik tablosu + çıkış.
export default function Profile() {
  const { user, signOut } = useAuth();
  const board = useQuery({ queryKey: ["leaderboard"], queryFn: api.leaderboard });

  return (
    <View style={{ flex: 1, padding: spacing.md, backgroundColor: colors.bg }}>
      <Card>
        <Text style={{ fontWeight: "700", fontSize: 18 }}>{user?.name}</Text>
        <Text style={{ color: colors.muted }}>{user?.email}</Text>
      </Card>
      <Text style={{ fontWeight: "700", marginVertical: spacing.sm }}>Liderlik tablosu</Text>
      {board.isLoading ? <Loading /> : (
        <FlatList
          data={board.data ?? []}
          keyExtractor={(i) => String(i.rank)}
          renderItem={({ item }) => (
            <Card><Text>#{item.rank} {item.name} — {item.points} puan</Text></Card>
          )}
        />
      )}
      <Button title="Çıkış yap" variant="ghost" onPress={signOut} />
    </View>
  );
}
