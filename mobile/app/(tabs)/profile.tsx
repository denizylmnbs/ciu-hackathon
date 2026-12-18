import { useQuery } from "@tanstack/react-query";
import { ScrollView, Text } from "react-native";
import { api } from "../../src/api/endpoints";
import { useAuth } from "../../src/auth/AuthContext";
import { Button, Card, Empty, ErrorText, Loading } from "../../src/components/ui";
import { USE_MOCKS } from "../../src/config";
import { colors, spacing } from "../../src/theme";

export default function Profile() {
  const { user, signOut } = useAuth();
  const board = useQuery({ queryKey: ["leaderboard"], queryFn: api.leaderboard });
  const progress = useQuery({ queryKey: ["demo-progress"], queryFn: api.demoProgress, enabled: USE_MOCKS, refetchInterval: 60_000 });

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, padding: spacing.md, backgroundColor: colors.bg }}>
      <Card>
        <Text style={{ fontWeight: "700", fontSize: 18 }}>{user?.name}</Text>
        <Text style={{ color: colors.muted }}>{user?.email}</Text>
      </Card>
      {progress.isLoading && <Loading />}
      {progress.isError && <ErrorText msg={progress.error.message} />}
      {progress.data && (
        <>
          <Text style={{ color: colors.muted, marginVertical: spacing.sm }}>Eco ilerlemesi · Demo</Text>
          {progress.data.jackpot && (
            <Card>
              <Text style={{ fontWeight: "700" }}>Eco Jackpot</Text>
              <Text>{progress.data.jackpot.title} · Bugün 3× EcoPoint</Text>
            </Card>
          )}
          <Card>
            <Text style={{ fontWeight: "700" }}>Eco Streak · {progress.data.streak} gün</Text>
            <Text>Arka arkaya 7 gün tamamla, {progress.data.streakAward} EcoPoint kazan.</Text>
          </Card>
          <Card>
            <Text style={{ fontWeight: "700" }}>Eco Level · {progress.data.level}</Text>
            <Text>{progress.data.verifiedPoints} doğrulanmış EcoPoint</Text>
            {progress.data.nextLevel && (
              <Text>Sonraki seviye {progress.data.nextLevel.name} · {progress.data.nextLevel.threshold} EcoPoint</Text>
            )}
          </Card>
        </>
      )}

      <Text style={{ fontWeight: "700", marginVertical: spacing.sm }}>Liderlik tablosu</Text>
      {board.isLoading && <Loading />}
      {board.isError && <ErrorText msg={board.error.message} />}
      {board.isSuccess && board.data.length === 0 && <Empty text="Henüz puan sıralaması yok." />}
      {board.data?.map((item) => (
        <Card key={item.rank}><Text>#{item.rank} {item.name} — {item.points} puan</Text></Card>
      ))}
      <Button title="Çıkış yap" onPress={() => void signOut()} />
    </ScrollView>
  );
}
