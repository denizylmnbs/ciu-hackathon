import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "../../src/api/client";
import { uuid } from "expo";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { locale, Text } from "../../src/i18n";
import { api } from "../../src/api/endpoints";
import { DormBoard, Leaderboard } from "../../src/components/Board";
import { Coin } from "../../src/components/Art";
import {
  Button,
  Card,
  Failure,
  Heading,
  Icon,
  Input,
  Label,
  Loading,
  Page,
  row,
  Sheet,
  StatusBanner,
  useWide,
} from "../../src/components/ui";
import { USE_MOCKS } from "../../src/config";
import { colors, spacing } from "../../src/theme";

type Action =
  | { kind: "contribute"; goalId: string; amount: number }
  | { kind: "enterLottery"; id: string }
  | { kind: "dorm"; id: string };

export default function Community() {
  const wide = useWide();
  const client = useQueryClient();
  const [selection, setSelection] = useState<{ id: string; name: string } | null>(null);
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const me = useQuery({ queryKey: ["me"], queryFn: api.me });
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
    onError: (e) => {
      if (e instanceof ApiError && e.error === "dorm_locked") {
        void client.invalidateQueries({ queryKey: ["community"] });
        void client.invalidateQueries({ queryKey: ["competition"] });
      }
    },
    onSuccess: (_, input) => {
      if (input.kind === "contribute") {
        setAmounts((previous) => ({ ...previous, [input.goalId]: "" }));
      }
      return Promise.all([
        client.invalidateQueries({ queryKey: ["me"] }),
        client.invalidateQueries({ queryKey: ["history"] }),
        client.invalidateQueries({ queryKey: ["community"] }),
        client.invalidateQueries({ queryKey: ["competition"] }),
      ]);
    },
  });

  // Sonuç, sayfanın neresinde işlem yapılırsa yapılsın görünsün diye alt kısımda kısa süre gösterilir.
  useEffect(() => {
    if (action.status !== "success" && action.status !== "error") return;
    const timer = setTimeout(() => action.reset(), 4500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [action.status, action.submittedAt]);
  const newBalance =
    action.data && typeof action.data === "object" && "newBalance" in action.data
      ? (action.data as { newBalance: number }).newBalance
      : undefined;
  const done =
    action.variables?.kind === "dorm"
      ? "Yurdun seçildi"
      : newBalance === undefined
        ? "İşlem tamamlandı."
        : action.variables?.kind === "enterLottery"
          ? `Çekilişe katıldın · Yeni bakiyen ${newBalance} EcoPoint`
          : `Katkın eklendi · Yeni bakiyen ${newBalance} EcoPoint`;

  const data = query.data;
  return (
    <View style={{ flex: 1 }}>
    <Page>
      <Heading title="Topluluk">
        {data && (
          <View style={{ ...row, gap: 5 }}>
            <Coin size={20} />
            <Label weight="heavy" color={colors.primary}>
              {USE_MOCKS && "Demo · "}
              {data.balance.toLocaleString("tr-TR")} EcoPoint
            </Label>
          </View>
        )}
      </Heading>
      <View style={{ flexDirection: wide ? "row" : "column", gap: 24 }}>
        <View style={{ flex: wide ? 1 : undefined, gap: 18 }}>
          <Leaderboard />
          <View style={{ gap: 10 }}>
            <View style={row}>
              <Icon name="office-building" size={23} />
              <Label size={19} weight="black">
                Dorm Wars
              </Label>
            </View>
            {query.isPending && <Loading />}
            {query.error && <Failure error={query.error} />}
            {data && (
              <DormBoard
                standings={data.standings}
                ownDorm={data.ownDorm}
                disabled={action.isPending}
                onSelect={me.data?.user.role === "student" ? setSelection : undefined}
              />
            )}
          </View>
        </View>
        {data && (
          <View style={{ flex: wide ? 1 : undefined, gap: 10 }}>
            <Label size={19} weight="black">
              Eco Sponsor
            </Label>
            {data.goals.map((goal) => {
              const remaining = goal.target - goal.raised;
              const amount = Number(amounts[goal.id]);
              return (
                <Card key={goal.id}>
                  <Label weight="heavy">{goal.title}</Label>
                  <Label color={colors.muted} style={{ marginVertical: spacing.sm }}>
                    {goal.raised} / {goal.target} EcoPoint
                  </Label>
                  {remaining > 0 ? (
                    <View style={{ gap: spacing.sm }}>
                      <Input
                        accessibilityLabel={`${goal.title} katkı miktarı`}
                        placeholder="Katkı miktarı"
                        keyboardType="number-pad"
                        value={amounts[goal.id] ?? ""}
                        maxLength={4}
                        onChangeText={(value) =>
                          setAmounts((previous) => ({ ...previous, [goal.id]: value }))
                        }
                      />
                      <Button
                        title="Katkı yap"
                        disabled={
                          action.isPending ||
                          !Number.isSafeInteger(amount) ||
                          amount < 1 ||
                          amount > remaining
                        }
                        onPress={() => action.mutate({ kind: "contribute", goalId: goal.id, amount })}
                      />
                    </View>
                  ) : (
                    <Text style={{ color: colors.primary }}>Hedef tamamlandı</Text>
                  )}
                </Card>
              );
            })}

            <Label size={19} weight="black">
              Eco Lottery
            </Label>
            {!data.lotteries.length && <Text>Şu an çekiliş yok.</Text>}
            {data.lotteries.map((draw) => (
              <Card key={draw.id}>
                <Label weight="heavy">{draw.title}</Label>
                <Label color={colors.muted} style={{ marginVertical: spacing.sm }}>
                  {draw.cost} EcoPoint
                </Label>
                {draw.status === "open" && "closesAt" in draw && !!draw.closesAt && (
                  <Label size={13} color={colors.mutedStrong} style={{ marginBottom: spacing.sm }}>
                    Kapanış ·{" "}
                    {new Date(draw.closesAt).toLocaleString(locale(), {
                      timeZone: "Asia/Nicosia",
                      day: "numeric",
                      month: "long",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Label>
                )}
                {draw.status === "closed" && (
                  <Label
                    size={13}
                    weight={draw.won ? "heavy" : "regular"}
                    color={draw.won ? colors.primary : colors.mutedStrong}
                    style={{ marginBottom: spacing.sm }}
                  >
                    {draw.won ? "Tebrikler! Ödülünü ekipten teslim al." : "Sonuçlandı · Kazanan belirlendi"}
                  </Label>
                )}
                <Button
                  title={
                    draw.won
                      ? "Kazandın!"
                      : draw.status === "closed"
                        ? "Çekiliş bitti"
                        : draw.entered
                          ? "Katıldın"
                          : "Çekilişe katıl"
                  }
                  disabled={draw.status === "closed" || draw.entered || action.isPending}
                  onPress={() => action.mutate({ kind: "enterLottery", id: draw.id })}
                />
              </Card>
            ))}
          </View>
        )}
      </View>
      {selection && (
        <Sheet title={selection.name} close={() => setSelection(null)}>
          <Label>Yurt seçimini sonradan değiştiremezsin.</Label>
          <Button
            title={selection.name + " seçimini onayla"}
            disabled={action.isPending}
            onPress={() => {
              action.mutate({ kind: "dorm", id: selection.id });
              setSelection(null);
            }}
          />
          <Button title="Vazgeç" variant="ghost" onPress={() => setSelection(null)} />
        </Sheet>
      )}
    </Page>
      {(action.isSuccess || action.isError) && (
        <View style={{ position: "absolute", left: 16, right: 16, bottom: 16 }}>
          {action.isError ? (
            <StatusBanner
              kind="err"
              title="İşlem tamamlanmadı"
              text={
                action.error instanceof ApiError && action.error.error === "dorm_locked"
                  ? "Daha önce yurt seçtin. Seçimini değiştiremezsin."
                  : action.error.message
              }
            />
          ) : (
            <StatusBanner kind="ok" title={done} />
          )}
        </View>
      )}
    </View>
  );
}
