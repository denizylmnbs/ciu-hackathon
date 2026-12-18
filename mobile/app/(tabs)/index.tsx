import { useState } from "react";
import { Energy } from "../../src/components/Energy";
import { useQuery } from "@tanstack/react-query";
import { Redirect, router } from "expo-router";
import { View } from "react-native";
import { api } from "../../src/api/endpoints";
import { allows } from "../../src/api/preview";
import { Coin } from "../../src/components/Art";
import { DormBoard, Leaderboard } from "../../src/components/Board";
import { Balance, Jackpot, Streak } from "../../src/components/Highlights";
import { taskImages } from "../../src/components/illustrations";
import {
  Action,
  between,
  Empty,
  Failure,
  Heading,
  Icon,
  Label,
  Loading,
  Page,
  panel,
  row,
  Tap,
  Tile,
  useWide,
} from "../../src/components/ui";
import { colors as c } from "../../src/theme";

// Organizers and staff have no wallet or streak: their home is their own tool.
export default function Home() {
  const me = useQuery({ queryKey: ["me"], queryFn: api.me });
  if (allows(me.data, "organizer")) return <Redirect href="/events" />;
  if (allows(me.data, "staff")) return <Redirect href="/verify" />;
  return <StudentHome />;
}

function StudentHome() {
  const [energy, showEnergy] = useState(false);
  const wide = useWide();
  const me = useQuery({ queryKey: ["me"], queryFn: api.me });
  const progress = useQuery({ queryKey: ["progress"], queryFn: api.progress, refetchInterval: 60_000 });
  const activities = useQuery({ queryKey: ["activities"], queryFn: api.activities });
  const community = useQuery({ queryKey: ["community"], queryFn: api.community });
  const suggestions = activities.data
    ?.filter((task) => task.code !== progress.data?.jackpot?.code)
    .slice(0, wide ? 6 : 3);
  if (me.error) return <Failure error={me.error} />;
  if (me.isPending) return <Loading />;

  if (energy) return <Energy back={() => showEnergy(false)} />;
  const first = me.data.user.name.trim().split(/\s+/)[0];
  return (
    <Page>
      <Heading title={`Merhaba, ${first.length > 15 ? first.slice(0, 14) + "…" : first}!`}>
        <Action title={wide ? "Puan geçmişi" : "Geçmiş"} onPress={() => router.navigate("/history")} />
      </Heading>
      <View style={{ flexDirection: wide ? "row" : "column", gap: wide ? 24 : 14 }}>
        <View style={{ flex: wide ? 1.45 : undefined, gap: 16 }}>
          <Balance balance={me.data.balance} progress={progress.data} />
          <Tap style={{ ...panel, ...row }} onPress={() => showEnergy(true)}>
            <Icon name="lightning-bolt" />
            <Label weight="black" style={{flex: 1}}>Oda elektriği</Label>
            <Icon name="chevron-right" />
          </Tap>
          <Leaderboard compact />
        </View>
        <View style={{ flex: wide ? 1 : undefined, gap: 14 }}>
          {progress.isLoading && <Loading />}
          {progress.error && <Failure error={progress.error} />}
          {progress.data && <Streak days={progress.data.streak} award={progress.data.streakAward} />}
          {progress.data?.jackpot && <Jackpot title={progress.data.jackpot.title} />}
        </View>
      </View>
      <View style={{ flexDirection: wide ? "row" : "column", gap: 24 }}>
        <View style={{ flex: wide ? 1.45 : undefined, gap: 11 }}>
          <View style={between}>
            <Label size={19} weight="black" style={{ flexShrink: 1 }}>
              Önerilen görevler
            </Label>
            <Action title="Tümünü gör" onPress={() => router.navigate("/activities")} />
          </View>
          {activities.isLoading && <Loading />}
          {activities.error && <Failure error={activities.error} />}
          {suggestions?.length === 0 && <Empty text="Şu an uygun görev yok." />}
          {!!suggestions?.length && (
            <View style={{ ...panel, paddingVertical: 1 }}>
              {suggestions.map((task, index) => (
                <Tap
                  key={task.code}
                  onPress={() => router.navigate({ pathname: "/activities", params: { title: task.title } })}
                  style={{
                    ...row,
                    paddingVertical: 15,
                    borderTopWidth: index ? 1 : 0,
                    borderColor: c.border,
                  }}
                >
                  <Tile name="sprout" image={taskImages[task.code]} />
                  <Label weight="heavy" style={{ flex: 1 }}>
                    {task.title}
                  </Label>
                  <Coin size={19} />
                  <Label weight="heavy" color={c.primary}>
                    +{task.points}
                  </Label>
                  <Icon name="chevron-right" color={c.muted} size={19} />
                </Tap>
              ))}
            </View>
          )}
        </View>
        <View style={{ flex: wide ? 1 : undefined, gap: 18 }}>
          <View style={{ gap: 10 }}>
            <View style={between}>
              <View style={row}>
                <Icon name="office-building" size={23} />
                <Label size={19} weight="black">
                  Dorm Wars
                </Label>
              </View>
              <Action title="Topluluk" onPress={() => router.navigate("/community")} />
            </View>
            {community.isLoading && <Loading />}
            {community.error && <Failure error={community.error} />}
            {community.data && (
              <DormBoard standings={community.data.standings} ownDorm={community.data.ownDorm} />
            )}
          </View>
        </View>
      </View>
    </Page>
  );
}
