import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { api } from "../api/endpoints";
import type { Dorm, LeaderboardItem } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { colors as c } from "../theme";
import { Coin } from "./Art";
import { Action, between, Empty, ErrorText, Icon, Label, Loading, panel, row, Sheet, Tap } from "./ui";

const medals = [
  { surface: "#fff4cf", ring: "#f6bb31", ink: "#805000" },
  { surface: "#edf2fa", ring: "#9fb2cb", ink: "#3b526e" },
  { surface: "#ffebe0", ring: "#e89868", ink: "#883f19" },
];

function Rank({ rank }: { rank: number | null }) {
  const medal = rank && rank <= 3 ? medals[rank - 1] : undefined;
  return (
    <View style={[styles.rank, { backgroundColor: medal?.surface ?? c.bg }]}>
      <Label weight="black" size={14} color={medal?.ink ?? c.muted}>
        {rank ?? "–"}
      </Label>
    </View>
  );
}

function PodiumPlace({ item, mine }: { item: LeaderboardItem; mine: boolean }) {
  const { name, rank, points } = item;
  const { surface, ring, ink } = medals[rank - 1];
  const compact = useWindowDimensions().width < 380;
  const parts = (name.trim() || "Öğrenci").split(/\s+/);
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  const initials = (parts[0][0] + last).toLocaleUpperCase("tr");
  const displayName = compact && last ? `${parts[0]} ${last}.` : name;
  const size = rank === 1 ? 54 : 44;
  return (
    <View
      accessible
      accessibilityLabel={`${rank}. sıra, ${name}${mine ? ", sen" : ""}, ${points} EcoPoint`}
      style={[styles.place, { backgroundColor: surface, paddingBottom: [32, 17, 8][rank - 1] }]}
    >
      <View style={[styles.avatar, { width: size, height: size, borderColor: ring, marginTop: -size / 2 }]}>
        <Label size={rank === 1 ? 19 : 16} weight="black" color={ink}>
          {initials}
        </Label>
        <View style={[styles.badge, { backgroundColor: ring }]}>
          <Label weight="black" size={12}>
            {rank}
          </Label>
        </View>
      </View>
      <Label
        weight="heavy"
        size={14}
        lines={1}
        style={{ maxWidth: "100%" }}
        color={mine ? c.primary : c.text}
      >
        {mine ? "Sen" : displayName}
      </Label>
      <View style={{ ...row, gap: 4 }}>
        <Coin size={15} />
        <Label weight="black" size={compact ? 12 : 14} color={ink}>
          {points.toLocaleString("tr-TR")}
        </Label>
      </View>
    </View>
  );
}

function StudentRow({ item, mine }: { item: LeaderboardItem; mine: boolean }) {
  return (
    <View style={[styles.line, mine && styles.mine]}>
      <Rank rank={item.rank} />
      <Label weight="heavy" style={{ flex: 1 }} color={mine ? c.primary : c.text}>
        {item.name}
        {mine && " (Sen)"}
      </Label>
      <Coin size={17} />
      <Label weight="black" color={c.dark}>
        {item.points.toLocaleString("tr-TR")}
      </Label>
    </View>
  );
}

export function Leaderboard() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const board = useQuery({ queryKey: ["leaderboard"], queryFn: api.leaderboard, refetchInterval: 60_000 });
  const students = board.data ?? [];
  // The endpoint returns names without IDs. Avoid marking ambiguous matches.
  const matches = students.filter((item) => item.name === user?.name);
  const mine = matches.length === 1 ? matches[0] : undefined;
  const top = students.slice(0, 3);
  // Keep equal ranks on equal footing, including ties for third place.
  const podium = top.length === 3 && top.every((item, i) => item.rank === i + 1) && students[3]?.rank !== 3;
  const showMine = mine && !top.includes(mine);

  function rows(items: LeaderboardItem[]) {
    return items.map((item, i) => <StudentRow key={i} item={item} mine={item === mine} />);
  }

  return (
    <View style={styles.section}>
      <View style={between}>
        <View style={styles.title}>
          <Icon name="trophy" color="#e9a019" size={23} />
          <Label size={19} weight="black" style={{ flexShrink: 1 }}>
            Liderlik tablosu
          </Label>
        </View>
        {students.length > 0 && <Action title="Tümü" onPress={() => setOpen(true)} />}
      </View>
      <View style={styles.card}>
        {board.isPending ? (
          <Loading />
        ) : !board.data && board.error ? (
          <ErrorText msg={board.error.message} />
        ) : !students.length ? (
          <Empty text="Henüz puan sıralaması yok." />
        ) : (
          <>
            {podium ? (
              <View style={styles.podium}>
                {[top[1], top[0], top[2]].map((item) => (
                  <PodiumPlace key={item.rank} item={item} mine={item === mine} />
                ))}
              </View>
            ) : (
              rows(top)
            )}
            {showMine && <StudentRow item={mine} mine />}
          </>
        )}
      </View>
      {open && (
        <Sheet title="Liderlik tablosu" close={() => setOpen(false)}>
          <View style={{ gap: 3 }}>{rows(students)}</View>
        </Sheet>
      )}
    </View>
  );
}

type Standing = Pick<Dorm, "id" | "name" | "rank" | "average">;

export function DormBoard({
  standings,
  ownDorm,
  onSelect,
  disabled,
}: {
  standings: Standing[];
  ownDorm: string | null;
  onSelect?: (dorm: Standing) => void;
  disabled?: boolean;
}) {
  const highest = Math.max(1, ...standings.map((d) => d.average ?? 0));
  return (
    <View style={styles.card}>
      <Label size={13} weight="bold" color={c.muted} style={{ marginHorizontal: 7, marginBottom: 3 }}>
        Öğrenci başına doğrulanmış EcoPoint
      </Label>
      {!standings.length && <Empty text="Sıralama henüz oluşmadı." />}
      {standings.map((dorm) => {
        const mine = dorm.id === ownDorm;
        return (
          <View key={dorm.id} style={[styles.line, mine && styles.mine]}>
            <Rank rank={dorm.rank} />
            <View style={{ flex: 1, gap: 5 }}>
              <View style={between}>
                <Label weight="heavy" color={mine ? c.primary : c.text} style={{ flex: 1 }}>
                  {dorm.name}
                  {mine && " (Yurdun)"}
                </Label>
                {dorm.average != null && (
                  <Label weight="black" color={c.dark}>
                    {dorm.average.toLocaleString("tr-TR")}
                  </Label>
                )}
              </View>
              {dorm.average == null ? (
                <Label size={12} color={c.muted}>
                  Henüz sıralamada yok
                </Label>
              ) : (
                <View style={styles.track}>
                  <View
                    style={{
                      ...styles.track,
                      backgroundColor: mine ? c.primary : "#7ecba6",
                      width: `${(100 * dorm.average) / highest}%`,
                    }}
                  />
                </View>
              )}
            </View>
            {!ownDorm && onSelect && (
              <Tap
                label={`${dorm.name} yurdunu seç`}
                disabled={disabled}
                onPress={() => onSelect(dorm)}
                style={styles.select}
              >
                <Label size={14} color={c.primary} weight="heavy">
                  Seç
                </Label>
              </Tap>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  title: { ...row, flex: 1, gap: 7 },
  card: { ...panel, padding: 12, gap: 5 },
  rank: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  line: { ...row, gap: 8, padding: 8, borderRadius: 14 },
  mine: { backgroundColor: c.pale },
  podium: { flexDirection: "row", alignItems: "flex-end", gap: 6, paddingTop: 29 },
  place: { flex: 1, minWidth: 0, borderRadius: 14, paddingHorizontal: 4, alignItems: "center", gap: 3 },
  avatar: {
    borderRadius: 32,
    backgroundColor: c.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    marginBottom: 8,
  },
  badge: {
    position: "absolute",
    bottom: -10,
    width: 21,
    height: 21,
    borderRadius: 11,
    borderColor: c.card,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  track: { height: 5, borderRadius: 3, backgroundColor: "#eaf0ed" },
  select: { paddingHorizontal: 12, paddingVertical: 10, backgroundColor: c.pale, borderRadius: 12 },
});
