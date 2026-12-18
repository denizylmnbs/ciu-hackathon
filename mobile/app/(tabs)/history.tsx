import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { View } from "react-native";
import { api } from "../../src/api/endpoints";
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
              <Tile
                name={h.delta > 0 ? "sprout" : "ticket-outline"}
                tint={h.delta > 0 ? "green" : "purple"}
              />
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
