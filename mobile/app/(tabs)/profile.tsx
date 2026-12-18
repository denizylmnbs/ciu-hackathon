import { router } from "expo-router";
import { allows } from "../../src/api/preview";
import { useQuery } from "@tanstack/react-query";
import { Image, ScrollView, View } from "react-native";
import { levelImages } from "../../src/components/illustrations";
import { Text } from "../../src/i18n";
import { api } from "../../src/api/endpoints";
import { useAuth } from "../../src/auth/AuthContext";
import { LanguageSwitch } from "../../src/components/LanguageSwitch";
import { Button, Card, Failure, Label, Loading } from "../../src/components/ui";
import { USE_MOCKS } from "../../src/config";
import { colors, spacing } from "../../src/theme";

export default function Profile() {
  const { user, signOut } = useAuth();
  const me = useQuery({ queryKey: ["me"], queryFn: api.me, refetchOnMount: "always" });
  const progress = useQuery({ queryKey: ["progress"], queryFn: api.progress, refetchInterval: 60_000 });

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, padding: spacing.md, backgroundColor: colors.bg }}>
      <Card>
        <Text style={{ fontWeight: "700", fontSize: 18 }}>{user?.name}</Text>
        <Text style={{ color: colors.muted }}>{user?.email}</Text>
        {me.data && (
          <Text>{{ student: "Öğrenci", organizer: "Organizatör", staff: "Görevli" }[me.data.user.role]}</Text>
        )}
      </Card>
      <Card>
        <Label weight="heavy" style={{ marginBottom: spacing.sm }}>
          Dil · Language
        </Label>
        <LanguageSwitch />
      </Card>
      {me.error && <Failure error={me.error} />}
      {!me.error && allows(me.data, "organizer") && (
        <Button title="Etkinlik yönetimi" onPress={() => router.push("/events")} />
      )}
      {!me.error && allows(me.data, "staff") && (
        <Button title="Fiş doğrula" onPress={() => router.push("/verify")} />
      )}
      {progress.isLoading && <Loading />}
      {progress.isError && <Failure error={progress.error} />}
      {progress.data && (
        <>
          <Text style={{ color: colors.muted, marginVertical: spacing.sm }}>
            Eco ilerlemesi{USE_MOCKS && " · Demo"}
          </Text>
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
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              {levelImages[progress.data.level] && (
                <Image source={levelImages[progress.data.level]} accessible={false} style={{ width: 36, height: 36 }} />
              )}
              <Text style={{ fontWeight: "700" }}>Eco Level · {progress.data.level}</Text>
            </View>
            <Text>{progress.data.verifiedPoints} doğrulanmış EcoPoint</Text>
            {progress.data.nextLevel && (
              <Text>
                Sonraki seviye {progress.data.nextLevel.name} · {progress.data.nextLevel.threshold} EcoPoint
              </Text>
            )}
          </Card>
        </>
      )}

      <Button title="Çıkış yap" onPress={() => void signOut()} />
    </ScrollView>
  );
}
