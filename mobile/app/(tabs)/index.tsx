import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { View } from "react-native";
import { api } from "../../src/api/endpoints";
import { Coin } from "../../src/components/Art";
import { Board } from "../../src/components/Board";
import { Balance, Jackpot, Streak } from "../../src/components/Highlights";
import { taskImages } from "../../src/components/illustrations";
import {
  Action,
  between,
  Empty,
  ErrorText,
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

export default function Home() {
  const wide = useWide();
  const me = useQuery({ queryKey: ["me"], queryFn: api.me });
  const progress = useQuery({ queryKey: ["progress"], queryFn: api.progress, refetchInterval: 60_000 });
  const activities = useQuery({ queryKey: ["activities"], queryFn: api.activities });
  const community = useQuery({ queryKey: ["community"], queryFn: api.community });
  const suggestions = activities.data
    ?.filter((task) => task.code !== progress.data?.jackpot?.code)
    .slice(0, 3);
  const dorms = community.data?.standings.flatMap((dorm) =>
    dorm.rank === null || dorm.average === null
      ? []
      : [
          {
            rank: dorm.rank,
            name: dorm.name,
            points: dorm.average,
            mine: community.data?.ownDorm === dorm.id,
          },
        ],
  );

  if (me.error) return <Failure error={me.error} />;
  if (me.isPending) return <Loading />;

  return (
    <Page>
      <Heading title={`Merhaba, ${me.data.user.name.trim().split(/\s+/)[0]}!`}>
        <Action title={wide ? "Puan geçmişi" : "Geçmiş"} onPress={() => router.navigate("/history")} />
      </Heading>
      <View style={{ flexDirection: wide ? "row" : "column", gap: wide ? 24 : 14 }}>
        <View style={wide ? { flex: 1.45 } : undefined}>
          <Balance balance={me.data.balance} progress={progress.data} />
        </View>
        <View style={{ flex: wide ? 1 : undefined, gap: 14 }}>
          {progress.isLoading && <Loading />}
          {progress.error && <ErrorText msg={progress.error.message} />}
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
          {activities.error && <ErrorText msg={activities.error.message} />}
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
        <View style={{ flex: wide ? 1 : undefined, gap: 11 }}>
          <View style={between}>
            <View style={row}>
              <Icon name="trophy" color="#ecaa21" size={25} />
              <Label size={21} weight="black">
                Dorm Wars
              </Label>
            </View>
            <Action title="Sıralama" onPress={() => router.navigate("/community")} />
          </View>
          {community.isLoading && <Loading />}
          {community.error && <ErrorText msg={community.error.message} />}
          {dorms?.length ? (
            <Board rows={dorms} dorms />
          ) : (
            community.isSuccess && <Empty text="Sıralama henüz oluşmadı." />
          )}
        </View>
      </View>
    </Page>
  );
}
