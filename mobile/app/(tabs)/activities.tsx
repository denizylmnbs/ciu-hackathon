import { allows } from "../../src/api/preview";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { Text, translate, useLang } from "../../src/i18n";
import { api } from "../../src/api/endpoints";
import { taskImages } from "../../src/components/illustrations";
import { Button, Card, Empty, ErrorText, Heading, Input, Label, Loading, Page, row, Tile } from "../../src/components/ui";
import { USE_MOCKS } from "../../src/config";
import { colors, spacing } from "../../src/theme";

export default function Activities() {
  useLang();
  const { title } = useLocalSearchParams<{ title?: string }>();
  const [search, setSearch] = useState(title ?? "");
  useEffect(() => setSearch(title ?? ""), [title]);
  const client = useQueryClient();
  const me = useQuery({ queryKey:["me"],queryFn:api.me });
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
      client.invalidateQueries({ queryKey: ["leaderboard"] }),
      client.invalidateQueries({ queryKey: ["competition"] }),
      client.invalidateQueries({ queryKey: ["publicProfile"] }),
    ]),
  });

  if (activities.isLoading || demo.isLoading) return <Loading />;
  const error = activities.error ?? demo.error ?? submit.error ?? approve.error;
  const keyword = search.trim().toLocaleLowerCase("tr");
  const matchesSearch = (activity: { title: string }) => activity.title.toLocaleLowerCase("tr").includes(keyword);
  const catalog = activities.data?.filter(matchesSearch) ?? [];
  const demoTasks = demo.data?.tasks.filter(matchesSearch) ?? [];
  return (
    <Page narrow>
      <Heading title="Görevler" />
      <Input placeholder="Görev ara" value={search} onChangeText={setSearch} />
      {catalog.some(activity => activity.verification !== "report") &&
        <Label weight="heavy" size={19}>QR ile doğrulanan aktiviteler</Label>}
      {error && <ErrorText msg={error.message} />}
      {activities.isError && <Button title="Tekrar dene" onPress={() => void activities.refetch()} />}
      {activities.isSuccess && !catalog.length && !demoTasks.length &&
        <Empty text={keyword ? "Aramana uygun görev bulunamadı." : "Şu an açık aktivite yok."} />}
      {catalog.filter(a => a.verification !== "report").map((activity) => (
        <Card key={activity.code}>
          <View style={row}>
            <Tile name="sprout" image={taskImages[activity.code]} />
            <View style={{ flex: 1 }}>
              <Label weight="heavy">{activity.title}</Label>
              <Label color={colors.primary}>+{activity.points} EcoPoints</Label>
              {demo.data?.qrCodes[activity.code] && <Text selectable>{demo.data.qrCodes[activity.code]}</Text>}
            </View>
          </View>
        </Card>
      ))}
      {allows(me.data,"student") && catalog.some(activity => activity.verification !== "report") &&
        <Link href="/scan" style={{ color: colors.primary, fontWeight: "700", marginVertical: spacing.md }}>{translate("QR ekranını aç")}</Link>}

      {catalog.filter(a => a.verification === "report").map(activity => (
        <Card key={activity.code}>
          <View style={{ ...row, marginBottom: spacing.sm }}>
            <Tile name="water-outline" tint="blue" image={taskImages[activity.code]} />
            <Label weight="heavy" style={{ flex: 1 }}>{activity.title} · Onay sonrası {activity.points} EcoPoints</Label>
          </View>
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

      {demoTasks.length > 0 && (
        <>
          <Text style={{ fontSize: 22, fontWeight: "700", marginVertical: spacing.md }}>Onay gerektiren aktiviteler · Demo</Text>
          <Text style={{ color: colors.muted, marginBottom: spacing.md }}>Onaylar bu cihazda simüle edilir.</Text>
          {demoTasks.map(({ code, title, points, prompt, status, submittedNote }) => (
            <Card key={code}>
              <View style={{ ...row, marginBottom: spacing.sm }}>
                <Tile name="clipboard-check-outline" tint="blue" image={taskImages[code]} />
                <Label weight="heavy" style={{ flex: 1 }}>{title} · {points} EcoPoints</Label>
              </View>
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
    </Page>
  );
}
