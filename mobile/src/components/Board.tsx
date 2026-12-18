import { View } from "react-native";
import { colors as c } from "../theme";
import { Icon, Label, panel, row } from "./ui";
import type { LeaderboardItem } from "../api/types";

export function Board({
  rows,
  dorms = false,
}: {
  rows: (LeaderboardItem & { mine?: boolean })[];
  dorms?: boolean;
}) {
  return (
    <View style={{ ...panel, gap: 5, padding: 14 }}>
      {dorms && (
        <Label size={13} color={c.muted} style={{ marginLeft: 6, marginBottom: 6 }}>
          Bu hafta · Kişi başına EcoPoints
        </Label>
      )}
      {rows.map((r) => (
        <View
          key={r.rank}
          style={{ ...row, borderRadius: 14, backgroundColor: r.mine ? c.pale : "transparent", padding: 10 }}
        >
          <View style={{ width: 24, alignItems: "center" }}>
            {r.rank <= 3 ? (
              <Icon name="medal" size={24} color={["#efab15", "#93a3b1", "#c98350"][r.rank - 1]} />
            ) : (
              <Label color={c.muted} weight="bold">
                {r.rank}
              </Label>
            )}
          </View>
          <Label weight="heavy" style={{ flex: 1 }} color={r.mine ? c.primary : c.text}>
            {r.name}
            {r.mine ? " (Sen)" : ""}
          </Label>
          <Label weight="heavy" color={c.primary}>
            {r.points.toLocaleString("tr-TR")}
          </Label>
        </View>
      ))}
    </View>
  );
}
