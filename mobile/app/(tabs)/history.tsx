import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { View } from "react-native";
import { api } from "../../src/api/endpoints";
import type { HistoryItem } from "../../src/api/types";
import { ActivityTile, DemoTaskTile, RewardTile } from "../../src/components/CatalogTiles";
import { USE_MOCKS } from "../../src/config";
import { locale } from "../../src/i18n";
import {
  Action,
  Empty,
  Failure,
  Heading,
  Label,
  Loading,
  Page,
  panel,
  row,
  Tile,
} from "../../src/components/ui";
import { colors as c } from "../../src/theme";

export default function History() {
  const history = useQuery({ queryKey: ["history"], queryFn: api.history });
  const rewards = useQuery({ queryKey: ["rewards"], queryFn: api.rewards });
  const activities = useQuery({ queryKey: ["activities"], queryFn: api.activities });
  const demo = useQuery({ queryKey: ["demo-tasks"], queryFn: api.demoActivities, enabled: USE_MOCKS });

  // Geçmişte tür kodu yerine işlem anındaki katalog başlığı saklanıyor.
  function movementTile({ reason, delta }: HistoryItem) {
    if (delta <= 0) {
      const reward = rewards.data?.find((item) => item.title === reason);
      return reward ? <RewardTile type={reward.type} /> : <Tile name="ticket-outline" tint="purple" />;
    }
    if (reason.startsWith("Eco Streak")) return <Tile name="fire" tint="orange" />;
    const activity = activities.data?.find((item) => item.title === reason);
    if (activity) return <ActivityTile {...activity} />;
    const task = demo.data?.tasks.find((item) => item.title === reason);
    return task ? <DemoTaskTile code={task.code} /> : <Tile name="sprout" />;
  }

  return (
    <Page narrow>
      <Heading title="Puan geçmişi">
        <Action title="Ana sayfa" onPress={() => router.navigate("/")} />
      </Heading>
      {history.error ? (
        <Failure error={history.error} />
      ) : history.isPending ? (
        <Loading />
      ) : !history.data.length ? (
        <Empty text="Henüz hareket yok." />
      ) : (
        <View style={{ ...panel, gap: 20 }}>
          {history.data.map((h) => (
            <View key={h.id} style={row}>
              {movementTile(h)}
              <View style={{ flex: 1, gap: 3 }}>
                <Label weight="heavy">{h.reason}</Label>
                <Label color={c.muted} size={13}>
                  {new Date(h.createdAt).toLocaleString(locale(), {
                    day: "numeric",
                    month: "long",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Label>
              </View>
              <Label color={h.delta > 0 ? c.primary : c.purple} weight="heavy" size={17}>
                {h.delta > 0 ? "+" : ""}
                {h.delta}
              </Label>
            </View>
          ))}
        </View>
      )}
    </Page>
  );
}
