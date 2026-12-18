import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { View, useWindowDimensions } from "react-native";
import { api } from "../../src/api/endpoints";
import { Board } from "../../src/components/Board";
import { Balance, Jackpot, Streak } from "../../src/components/Highlights";
import { TaskList, useTasks } from "../../src/components/Tasks";
import {
  Action,
  between,
  Failure,
  Heading,
  Icon,
  Label,
  Loading,
  Page,
  row,
  Tap,
  useWide,
} from "../../src/components/ui";
import { colors as c } from "../../src/theme";

export default function Home() {
  const wide = useWide();
  const compact = useWindowDimensions().width < 360;
  const me = useQuery({ queryKey: ["me"], queryFn: api.me });
  const { tasks, campus, loading, error } = useTasks();
  const jackpot = tasks.find((t) => t.code === campus?.jackpot);
  const recommended = tasks
    .filter((t) => t !== jackpot)
    .sort((a, b) => Number(!!campus?.details[a.code].done) - Number(!!campus?.details[b.code].done));
  if (me.error || error) return <Failure error={(me.error ?? error)!} />;
  if (me.isPending || loading) return <Loading />;
  return (
    <Page>
      <Heading title={`Merhaba, ${me.data.user.name.split(" ")[0]}!`}>
        <Tap
          label="Puan geçmişi"
          onPress={() => router.navigate("/history")}
          style={{ ...row, gap: 7, padding: 9 }}
        >
          <Icon name="history" size={23} />
          <Label weight="heavy" size={14} color={c.primary}>
            {wide ? "Puan geçmişi" : "Geçmiş"}
          </Label>
        </Tap>
      </Heading>
      <View style={{ flexDirection: wide ? "row" : "column", gap: wide ? 24 : 14 }}>
        <View style={wide ? { flex: 1.45 } : null}>
          <Balance balance={me.data.balance} campus={campus} />
        </View>
        {campus && (
          <View style={{ flex: wide ? 1 : undefined, gap: wide ? 18 : 14 }}>
            <Streak series={campus.series} />
            {jackpot && <Jackpot task={jackpot} campus={campus} />}
          </View>
        )}
      </View>
      <View style={{ flexDirection: wide ? "row" : "column", gap: 24 }}>
        <View style={{ flex: wide ? 1.45 : undefined, gap: 11 }}>
          <View style={between}>
            <Label size={compact ? 18 : 21} weight="black">
              Önerilen görevler
            </Label>
            <Action title={compact ? "Tümü" : "Tümünü gör"} onPress={() => router.navigate("/tasks")} />
          </View>
          <TaskList tasks={recommended.slice(0, 3)} campus={campus} />
        </View>
        {campus && (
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
            <Board rows={campus.dorms} dorms />
          </View>
        )}
      </View>
    </Page>
  );
}
