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
  const reports = useQuery({ queryKey: ["reports"], queryFn: api.reports, enabled: !USE_MOCKS });
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const report = useMutation({
    mutationFn: api.report,
    onSuccess: () => {
      setLocation("");
      setDescription("");
      return client.invalidateQueries({ queryKey: ["reports"] });
    },
  });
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
      client.invalidateQueries({ queryKey: ["progress"] }),
      client.invalidateQueries({ queryKey: ["community"] }),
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
      {activities.data?.filter(a => a.verification !== "report").map((activity) => (
        <Card key={activity.code}>
          <Text style={{ fontWeight: "700" }}>{activity.title}</Text>
          <Text style={{ color: colors.primary }}>+{activity.points} EcoPoint</Text>
          {demo.data?.qrCodes[activity.code] && <Text selectable>{demo.data.qrCodes[activity.code]}</Text>}
        </Card>
      ))}
      <Link href="/scan" style={{ color: colors.primary, fontWeight: "700", marginVertical: spacing.md }}>QR ekranını aç</Link>

      {activities.data?.filter(a => a.verification === "report").map(activity => (
        <Card key={activity.code}>
          <Text style={{ fontWeight: "700" }}>{activity.title} · Onay sonrası {activity.points} EcoPoint</Text>
          <Input placeholder="Konum" value={location} onChangeText={setLocation} maxLength={120} />
          <Input placeholder="Arıza açıklaması" value={description} onChangeText={setDescription} maxLength={500} />
          <Button title="Bildirim gönder" disabled={report.isPending || !location.trim() || !description.trim()}
            onPress={() => report.mutate({ location: location.trim(), description: description.trim() })} />
          {report.isError && <ErrorText msg={report.error.message} />}
        </Card>
      ))}
      {reports.isLoading && <Loading />}
      {reports.isError && <ErrorText msg={reports.error.message} />}
      {reports.data?.map(item => (
        <Card key={item.id}>
          <Text>{item.location} · {item.description}</Text>
          <Text>{{ pending: "Onay bekliyor", approved: "Onaylandı", rejected: "Reddedildi" }[item.status]}</Text>
        </Card>
      ))}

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
