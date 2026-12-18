import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { uuid } from "expo";
import { useState } from "react";
import { Alert, ScrollView, Text } from "react-native";
import { api } from "../../src/api/endpoints";
import { Button, Card, ErrorText, Input, Loading } from "../../src/components/ui";
import { USE_MOCKS } from "../../src/config";
import { colors, spacing } from "../../src/theme";

type Action = { kind: "contribute"; goalId: string; amount: number } | { kind: "enterLottery"; id: string } | { kind: "dorm"; id: string };

export default function Community() {
  const client = useQueryClient();
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const query = useQuery({ queryKey: ["community"], queryFn: api.community });
  const [requests] = useState(() => new Map<string, string>());
  const action = useMutation({
    mutationFn: async (input: Action) => {
      if (input.kind === "dorm") return api.chooseDorm(input.id);
      if (input.kind === "enterLottery") return api.enterLottery(input.id);
      const key = `${input.goalId}:${input.amount}`;
      const requestId = requests.get(key) ?? uuid.v4();
      requests.set(key, requestId);
      const result = await api.contribute(input.goalId, input.amount, requestId);
      requests.delete(key);
      return result;
    },
    onSuccess: (_, input) => {
      if (input.kind === "contribute") {
        setAmounts((previous) => ({ ...previous, [input.goalId]: "" }));
      }
      return Promise.all([
        client.invalidateQueries({ queryKey: ["me"] }),
        client.invalidateQueries({ queryKey: ["history"] }),
        client.invalidateQueries({ queryKey: ["community"] }),
      ]);
    },
  });

  if (query.isLoading) return <Loading />;
  if (query.isError) return <ErrorText msg={query.error.message} />;
  const data = query.data;
  if (!data) return null;

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, padding: spacing.md, backgroundColor: colors.bg }}>
      <Text style={{ color: colors.muted, marginBottom: spacing.md }}>{USE_MOCKS && "Demo · "}Kullanılabilir bakiye {data.balance} EcoPoint</Text>
      {action.isError && <ErrorText msg={action.error.message} />}
      {action.isSuccess && <Text accessibilityRole="alert" style={{ color: colors.primary, marginBottom: spacing.sm }}>İşlem tamamlandı.</Text>}

      <Text style={{ fontSize: 20, fontWeight: "700", marginBottom: spacing.sm }}>Eco Sponsor</Text>
      {data.goals.map((goal) => {
        const remaining = goal.target - goal.raised;
        const amount = Number(amounts[goal.id]);
        return (
          <Card key={goal.id}>
            <Text style={{ fontWeight: "700" }}>{goal.title}</Text>
            <Text style={{ marginVertical: spacing.sm }}>{goal.raised} / {goal.target} EcoPoint</Text>
            {remaining > 0 ? (
              <>
                <Input
                  accessibilityLabel={`${goal.title} katkı miktarı`}
                  placeholder="Katkı miktarı"
                  keyboardType="number-pad"
                  value={amounts[goal.id] ?? ""}
                  maxLength={4}
                  onChangeText={(value) => setAmounts((previous) => ({ ...previous, [goal.id]: value }))}
                />
                <Button
                  title="Katkı yap"
                  disabled={action.isPending || !Number.isSafeInteger(amount) || amount < 1 || amount > remaining}
                  onPress={() => action.mutate({ kind: "contribute", goalId: goal.id, amount })}
                />
              </>
            ) : <Text style={{ color: colors.primary }}>Hedef tamamlandı</Text>}
          </Card>
        );
      })}

      <Text style={{ fontSize: 20, fontWeight: "700", marginVertical: spacing.sm }}>Eco Lottery</Text>
      {!data.lotteries.length && <Text>Şu an çekiliş yok.</Text>}
      {data.lotteries.map(draw => (
        <Card key={draw.id}>
          <Text style={{ fontWeight: "700" }}>{draw.title}</Text>
          <Text style={{ marginVertical: spacing.sm }}>{draw.cost} EcoPoint</Text>
          <Button
            title={draw.won ? "Kazandın!" : draw.status === "closed" ? "Çekiliş bitti" : draw.entered ? "Katıldın" : "Çekilişe katıl"}
            disabled={draw.status === "closed" || draw.entered || action.isPending}
            onPress={() => action.mutate({ kind: "enterLottery", id: draw.id })}
          />
        </Card>
      ))}

      <Text style={{ fontSize: 20, fontWeight: "700", marginVertical: spacing.sm }}>Dorm Wars</Text>
      {data.standings.map(dorm => (
        <Card key={dorm.id}>
          <Text style={{ fontWeight: "700" }}>{dorm.rank && `${dorm.rank}. `}{dorm.name}{dorm.id === data.ownDorm ? " · Senin yurdun" : ""}</Text>
          <Text>{dorm.average == null ? "Henüz sıralamada yok" : `${dorm.average.toFixed(1).replace(".", ",")} EcoPoint / öğrenci`}</Text>
          {!data.ownDorm && <Button title="Yurdumu seç" disabled={action.isPending}
            onPress={() => Alert.alert(dorm.name, "Yurt seçimini sonradan değiştiremezsin.", [
              { text: "Vazgeç", style: "cancel" },
              { text: "Seç", onPress: () => action.mutate({ kind: "dorm", id: dorm.id }) },
            ])} />}
        </Card>
      ))}
    </ScrollView>
  );
}
