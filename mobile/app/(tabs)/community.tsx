import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Redirect } from "expo-router";
import { useState } from "react";
import { ScrollView, Text } from "react-native";
import { api } from "../../src/api/endpoints";
import { Button, Card, ErrorText, Input, Loading } from "../../src/components/ui";
import { USE_MOCKS } from "../../src/config";
import { colors, spacing } from "../../src/theme";

type Action = { kind: "contribute"; goalId: string; amount: number } | { kind: "enterLottery" };

export default function Community() {
  const client = useQueryClient();
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const query = useQuery({ queryKey: ["demo-community"], queryFn: api.demoCommunity, enabled: USE_MOCKS });
  const action = useMutation({
    mutationFn: (input: Action) => input.kind === "contribute"
      ? api.contributeToDemoGoal(input.goalId, input.amount)
      : api.enterDemoLottery(),
    onSuccess: (_, input) => {
      if (input.kind === "contribute") {
        setAmounts((previous) => ({ ...previous, [input.goalId]: "" }));
      }
      return Promise.all([
        client.invalidateQueries({ queryKey: ["me"] }),
        client.invalidateQueries({ queryKey: ["history"] }),
        client.invalidateQueries({ queryKey: ["demo-community"] }),
      ]);
    },
  });

  if (!USE_MOCKS) return <Redirect href="/" />;
  if (query.isLoading) return <Loading />;
  if (query.isError) return <ErrorText msg={query.error.message} />;
  const data = query.data;
  if (!data) return null;

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, padding: spacing.md, backgroundColor: colors.bg }}>
      <Text style={{ color: colors.muted, marginBottom: spacing.md }}>Demo · Kullanılabilir bakiye {data.balance} EcoPoint</Text>
      {action.isError && <ErrorText msg={action.error.message} />}
      {action.isSuccess && <Text accessibilityRole="alert" style={{ color: colors.primary, marginBottom: spacing.sm }}>İşlem tamamlandı.</Text>}

      <Text style={{ fontSize: 20, fontWeight: "700", marginBottom: spacing.sm }}>Eco Sponsor</Text>
      {data.goals.map((goal) => {
        const remaining = goal.target - goal.collected;
        const amount = Number(amounts[goal.id]);
        return (
          <Card key={goal.id}>
            <Text style={{ fontWeight: "700" }}>{goal.title}</Text>
            <Text style={{ marginVertical: spacing.sm }}>{goal.collected} / {goal.target} EcoPoint</Text>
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
                  disabled={action.isPending || !Number.isSafeInteger(amount) || amount < 1}
                  onPress={() => action.mutate({ kind: "contribute", goalId: goal.id, amount })}
                />
              </>
            ) : <Text style={{ color: colors.primary }}>Hedef tamamlandı</Text>}
          </Card>
        );
      })}

      <Text style={{ fontSize: 20, fontWeight: "700", marginVertical: spacing.sm }}>Eco Lottery</Text>
      <Card>
        <Text style={{ fontWeight: "700" }}>{data.lottery.title}</Text>
        <Text style={{ marginVertical: spacing.sm }}>{data.lottery.cost} EcoPoint</Text>
        <Button
          title={data.lottery.entered ? "Katıldın" : "Çekilişe katıl"}
          disabled={data.lottery.entered || action.isPending}
          onPress={() => action.mutate({ kind: "enterLottery" })}
        />
      </Card>

      <Text style={{ fontSize: 20, fontWeight: "700", marginVertical: spacing.sm }}>Dorm Wars</Text>
      {data.standings.map((dorm, index) => (
        <Card key={dorm.name}>
          <Text style={{ fontWeight: "700" }}>{index + 1}. {dorm.name}{dorm.name === data.ownDorm ? " · Senin yurdun" : ""}</Text>
          <Text>{dorm.pointsPerResident.toFixed(1).replace(".", ",")} doğrulanmış EcoPoint / öğrenci</Text>
        </Card>
      ))}
    </ScrollView>
  );
}
