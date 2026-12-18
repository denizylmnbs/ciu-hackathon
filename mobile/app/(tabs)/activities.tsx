import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "expo-router";
import { useState } from "react";
import { ScrollView, Text } from "react-native";
import { api } from "../../src/api/endpoints";
import { Button, Card, Empty, ErrorText, Input, Loading } from "../../src/components/ui";
import { USE_MOCKS } from "../../src/config";
import { colors, spacing } from "../../src/theme";

export default function Activities() {
  const client = useQueryClient();
  const activities = useQuery({ queryKey: ["activities"], queryFn: api.activities });
  const demo = useQuery({ queryKey: ["demo-tasks"], queryFn: api.demoActivities, enabled: USE_MOCKS });
  const [details, setDetails] = useState<Record<string, string>>({});
  const submit = useMutation({
    mutationFn: ({ code, detail }: { code: string; detail: string }) => api.submitDemoTask(code, detail),
    onSuccess: () => client.invalidateQueries({ queryKey: ["demo-tasks"] }),
  });
  const approve = useMutation({
    mutationFn: api.approveDemoTask,
    onSuccess: () => Promise.all([
      client.invalidateQueries({ queryKey: ["demo-tasks"] }),
      client.invalidateQueries({ queryKey: ["me"] }),
      client.invalidateQueries({ queryKey: ["history"] }),
      client.invalidateQueries({ queryKey: ["demo-progress"] }),
      client.invalidateQueries({ queryKey: ["demo-community"] }),
    ]),
  });

  if (activities.isLoading || demo.isLoading) return <Loading />;
  const error = activities.error ?? demo.error ?? submit.error ?? approve.error;
  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, padding: spacing.md, backgroundColor: colors.bg }}>
      <Text style={{ fontSize: 22, fontWeight: "700", marginBottom: spacing.md }}>QR ile doğrulanan aktiviteler</Text>
      {error && <ErrorText msg={error.message} />}
      {activities.isError && <Button title="Tekrar dene" onPress={() => void activities.refetch()} />}
      {activities.isSuccess && activities.data.length === 0 && <Empty text="Şu an açık aktivite yok." />}
      {activities.data?.map((activity) => (
        <Card key={activity.code}>
          <Text style={{ fontWeight: "700" }}>{activity.title}</Text>
          <Text style={{ color: colors.primary }}>+{activity.points} EcoPoint</Text>
          {demo.data?.qrCodes[activity.code] && <Text selectable>{demo.data.qrCodes[activity.code]}</Text>}
        </Card>
      ))}
      <Link href="/scan" style={{ color: colors.primary, fontWeight: "700", marginVertical: spacing.md }}>QR ekranını aç</Link>

      {demo.data && (
        <>
          <Text style={{ fontSize: 22, fontWeight: "700", marginVertical: spacing.md }}>Onay gerektiren aktiviteler · Demo</Text>
          <Text style={{ color: colors.muted, marginBottom: spacing.md }}>Onaylar bu cihazda simüle edilir.</Text>
          {demo.data.tasks.map(({ code, title, points, prompt, status, submittedNote }) => (
            <Card key={code}>
              <Text style={{ fontWeight: "700" }}>{title} · {points} EcoPoint</Text>
              {status === "approved" ? (
                <Text style={{ color: colors.primary }}>Onaylandı</Text>
              ) : status === "pending" ? (
                <>
                  <Text style={{ color: colors.muted, marginVertical: spacing.sm }}>Onay bekliyor</Text>
                  <Text style={{ marginBottom: spacing.sm }}>{submittedNote}</Text>
                  <Button title="Demo onayını uygula" disabled={approve.isPending} onPress={() => approve.mutate(code)} />
                </>
              ) : (
                <>
                  <Text style={{ color: colors.muted, marginVertical: spacing.sm }}>{prompt}</Text>
                  <Input
                    accessibilityLabel={`${title} açıklaması`}
                    placeholder="Kısa açıklama"
                    value={details[code] ?? ""}
                    onChangeText={(detail) => setDetails((previous) => ({ ...previous, [code]: detail }))}
                    maxLength={200}
                  />
                  <Button
                    title="Demo doğrulamaya gönder"
                    disabled={submit.isPending || !details[code]?.trim()}
                    onPress={() => submit.mutate({ code, detail: details[code] ?? "" })}
                  />
                </>
              )}
            </Card>
          ))}
        </>
      )}
    </ScrollView>
  );
}
