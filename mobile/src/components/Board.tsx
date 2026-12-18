import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect, useRef } from "react";
import { Image, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { remaining } from "../api/time";
import { useClock, useForeground } from "./visibility";
import { api } from "../api/endpoints";
import type { Dorm, LeaderboardItem } from "../api/types";
import { position, summary, supportsV1, type BoardData, type Scope } from "../api/preview";
import { locale, useLang } from "../i18n";
import { colors as c, radius, spacing } from "../theme";
import { Coin, ProfileLandscape } from "./Art";
import { medalImages, trophyImage } from "./illustrations";
import {
  Action,
  between,
  Empty,
  Failure,
  Icon,
  Label,
  Loading,
  panel,
  row,
  Sheet,
  Tap,
  Skeleton,
  StatusBanner,
  Button,
} from "./ui";

const medals = [
  { surface: "#fff4cf", ring: "#f6bb31", ink: "#805000" },
  { surface: "#edf2fa", ring: "#9fb2cb", ink: "#3b526e" },
  { surface: "#ffebe0", ring: "#e89868", ink: "#883f19" },
];

function Rank({ rank }: { rank: number | null }) {
  const medal = rank && rank <= 3 ? medals[rank - 1] : undefined;
  // Madalya rank değerinden gelir: iki birinci varsa ikisi de altın alır.
  if (rank && rank <= 3)
    return (
      <View style={styles.rank} accessibilityLabel={`${rank}. sıra`}>
        <Image source={medalImages[rank - 1]} style={{ width: 32, height: 32 }} />
      </View>
    );
  return (
    <View style={[styles.rank, { backgroundColor: medal?.surface ?? c.bg }]}>
      <Label weight="black" size={14} color={medal?.ink ?? c.muted}>
        {rank ?? "–"}
      </Label>
    </View>
  );
}

function PodiumPlace({ item, mine, onPress }: { onPress: () => void; item: LeaderboardItem; mine: boolean }) {
  const { name, rank, points } = item;
  const { surface, ring, ink } = medals[rank - 1];
  const compact = useWindowDimensions().width < 380;
  const parts = (name.trim() || "Öğrenci").split(/\s+/);
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  const initials = (parts[0][0] + last).toLocaleUpperCase("tr");
  const displayName = compact && last ? `${parts[0]} ${last}.` : name;
  const size = rank === 1 ? 54 : 44;
  return (
    <Tap
      onPress={onPress}
      label={`${rank}. sıra, ${name}${mine ? ", sen" : ""}, ${points} EcoPoint`}
      style={{ ...styles.place, backgroundColor: surface, paddingBottom: [32, 17, 8][rank - 1] }}
    >
      <View style={[styles.avatar, { width: size, height: size, borderColor: ring, marginTop: -size / 2 }]}>
        <Label size={rank === 1 ? 19 : 16} weight="black" color={ink}>
          {initials}
        </Label>
        <Image
          source={medalImages[rank - 1]}
          accessibilityLabel={`${rank}. sıra`}
          style={[styles.badge, { width: 26, height: 26, bottom: -13 }]}
        />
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
    </Tap>
  );
}

function Avatar({ name, large = false }: { name: string; large?: boolean }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toLocaleUpperCase("tr");
  const size = large ? 80 : 34;
  return (
    <View
      style={{
        width: size,
        height: size,
        alignSelf: "center",
        borderRadius: size / 2,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: large ? c.pale : c.infoBg,
        borderColor: c.card,
        borderWidth: large ? 4 : 0,
      }}
    >
      <Label weight="black" size={large ? 28 : 13} color={large ? c.dark : c.info} lines={1} fit>
        {initials}
      </Label>
    </View>
  );
}

function StudentRow({ item, mine }: { item: LeaderboardItem; mine: boolean }) {
  return (
    <View style={[styles.line, mine && styles.mine]}>
      <Rank rank={item.rank} />
      <Avatar name={item.name} />
      <Label lines={1} weight="heavy" style={{ flex: 1 }} color={mine ? c.primary : c.text}>
        {mine && "Sen · "}
        {item.name}
      </Label>
      <Coin size={17} />
      <Label weight="black" color={c.dark}>
        {item.points.toLocaleString("tr-TR")}
      </Label>
    </View>
  );
}

function PublicProfile({ id, rank }: { id: string; rank?: number }) {
  useLang();
  const q = useQuery({ queryKey: ["publicProfile", id], queryFn: () => api.profile(id) });
  if (q.error) return <Failure error={q.error} />;
  if (!q.data) return <Loading />;
  const { name, points, activities } = q.data;
  const recent = activities.slice(0, 5);
  return (
    <>
      <View style={styles.profile}>
        <ProfileLandscape />
        <View style={{ marginTop: -52 }}>
          <Avatar name={name} large />
          {rank != null && rank >= 1 && rank <= 3 && (
            <Image source={medalImages[rank - 1]} style={styles.profileMedal} accessibilityLabel={`#${rank}`} />
          )}
        </View>
        <Label weight="black" size={22} style={styles.profileName}>{name}</Label>
        <View style={styles.profileScore}>
          <Coin size={21} />
          <Label weight="heavy" size={15} color={c.dark} style={{ flexShrink: 1, textAlign: "center" }}>
            Bu hafta {points} EcoPoint
          </Label>
        </View>
      </View>
      <Label weight="black" size={16}>Son doğrulanmış aktiviteler</Label>
      {!recent.length ? (
        <Empty text="Henüz doğrulanmış aktivite yok." />
      ) : (
        <View>
          {recent.map((activity, index) => (
            <View key={activity.createdAt + index} style={styles.activity}>
              <View style={{ alignItems: "center" }}>
                <View style={styles.verified}><Icon name="check-decagram" size={21} /></View>
                {index < recent.length - 1 && <View style={styles.connector} />}
              </View>
              <View style={{ flex: 1, gap: spacing.xs, paddingBottom: index < recent.length - 1 ? spacing.md : 0 }}>
                <Label weight="heavy">{activity.title}</Label>
                <Label size={13} color={c.mutedStrong}>
                  {new Date(activity.createdAt).toLocaleString(locale(), {
                    timeZone: "Asia/Nicosia",
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </Label>
              </View>
            </View>
          ))}
        </View>
      )}
    </>
  );
}

function Deadline({ endsAt }: { endsAt: string }) {
  const client = useQueryClient();
  const active = useForeground();
  const now = useClock(active);
  useEffect(() => {
    if (!active) return;
    const delay = Date.parse(endsAt) - Date.now();
    if (!Number.isFinite(delay)) return;
    const timer = setTimeout(
      () => {
        for (const key of ["community", "competition", "leaderboard", "publicProfile"])
          void client.invalidateQueries({ queryKey: [key] }, { cancelRefetch: false });
      },
      Math.max(0, delay) + 500,
    );
    return () => clearTimeout(timer);
  }, [endsAt, client, active]);
  return (
    <Label size={13} color={c.muted}>
      Kalan süre · {remaining(Date.parse(endsAt) - now)}
      {"\n"}Hafta bitişi ·{" "}
      {new Date(endsAt).toLocaleString(locale(), {
        timeZone: "Asia/Nicosia",
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      })}{" "}
      (Kıbrıs)
    </Label>
  );
}

function useCompetition(scope: Scope) {
  const me = useQuery({ queryKey: ["me"], queryFn: api.me });
  return useQuery({
    queryKey: ["competition", scope],
    queryFn: () => api.competition(scope),
    enabled: supportsV1(me.data),
    staleTime: 0,
    refetchInterval: 60000,
  });
}

export function Leaderboard({ compact = false }: { compact?: boolean }) {
  const [scope, setScope] = useState<Scope>("campus");
  const [open, setOpen] = useState(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [returnTo, setReturnTo] = useState<string>();
  useEffect(() => {
    if (!returnTo) return;
    const timer = setTimeout(() => setReturnTo(undefined), 1200);
    return () => clearTimeout(timer);
  }, [returnTo]);
  const [profile, setProfile] = useState<string>();
  const { width, fontScale } = useWindowDimensions();
  const board = useQuery({
    queryKey: ["leaderboard", scope],
    queryFn: () => api.leaderboard(scope),
    enabled: open || !compact,
    staleTime: 0,
    refetchInterval: 60000,
  });
  const competition = useCompetition(scope);
  const week = competition.data;
  const students = (open ? board.data : week?.top) ?? [];

  const mine = week?.me;
  const identified =
    students.every((s) => !!s.publicId) && new Set(students.map((s) => s.publicId)).size === students.length;
  const data: BoardData =
    week && identified
      ? {
          weekly: true,
          endsAt: week.weekEndsAt,
          mine: mine?.publicId ?? "",
          rows: (mine && !students.some((r) => r.publicId === mine.publicId)
            ? [...students, mine]
            : students
          ).map((r) => ({
            ...r,
            badge: week.previousWinners.people.some(
              (w) => (typeof w === "string" ? w : w.publicId) === r.publicId,
            )
              ? "Geçen haftanın lideri"
              : undefined,
          })),
        }
      : { weekly: false, rows: students };
  function content(full: boolean) {
    if ((full || !week) && board.error && !board.data) return <Failure error={board.error} />;
    if (competition.error && !week) return <Failure error={competition.error} />;
    if ((!week && !board.data) || competition.isLoading) return <Skeleton />;
    if (full && !board.data) return <Skeleton />;
    if (!data.rows.length) return <Empty text="Henüz puan sıralaması yok." />;
    if (!data.weekly) {
      // Legacy rows cannot be identified, even by a unique-looking name.
      const visible = full ? data.rows : data.rows.slice(0, 3);
      return (
        <Label weight="bold">
          {visible.map((r) => r.rank + ".  " + r.name + "  ·  " + r.points + " EP").join("\n\n")}
        </Label>
      );
    }
    const rows = full ? data.rows : summary(data.rows, data.mine);
    const podium =
      !compact &&
      !rows.slice(0, 3).some((r) => r.badge) &&
      !full &&
      !!board.data &&
      width >= 360 &&
      fontScale <= 1.15 &&
      rows.length >= 3 &&
      rows.slice(0, 3).every((s, i) => s.rank === i + 1) &&
      board.data?.[3]?.rank !== 3;
    const mine = data.rows.find((s) => s.publicId === data.mine);
    const scores = (board.data ?? data.rows).map((r) => r.points);
    const counts = new Map<number, number>();
    for (const score of scores) counts.set(score, (counts.get(score) ?? 0) + 1);
    return (
      <>
        {(competition.error || (full && board.error)) && (
          <StatusBanner kind="warn" title="Sıralama yenilenemedi" text="Son alınan veriler gösteriliyor." />
        )}
        <Deadline endsAt={data.endsAt} />
        {podium && (
          <View style={styles.podium}>
            {[rows[1], rows[0], rows[2]].map((item) => (
              <PodiumPlace
                key={item.publicId}
                item={item}
                mine={item.publicId === data.mine}
                onPress={() => setProfile(item.publicId)}
              />
            ))}
          </View>
        )}
        {rows.slice(podium ? 3 : 0).map((item) => (
          <View
            key={item.publicId}
            style={returnTo === item.publicId ? { backgroundColor: c.infoBg } : undefined}
            onLayout={
              full && (returnTo ?? data.mine) === item.publicId
                ? (e) => {
                    const y = e.nativeEvent.layout.y;
                    requestAnimationFrame(() =>
                      scroll.current?.scrollTo({ y: Math.max(0, y - 115), animated: false }),
                    );
                  }
                : undefined
            }
          >
            <Tap
              label={item.name + ", " + item.rank + ". sıra, " + item.points + " EcoPoint"}
              onPress={() => setProfile(item.publicId)}
            >
              <StudentRow item={item} mine={item.publicId === data.mine} />
              {(full || item.badge || (counts.get(item.points) ?? 0) > 1) && (
                <Label size={13} color={c.mutedStrong}>
                  {position(scores, item.points, item.gap, counts.get(item.points))}
                  {item.badge && "  "}
                  {item.badge && <Image source={trophyImage} accessible={false} style={{ width: 15, height: 15 }} />}
                  {item.badge && " " + item.badge}
                </Label>
              )}
            </Tap>
          </View>
        ))}
        {!full && mine && (
          <Label size={13}>
            Sıran {mine.rank} · {position(scores, mine.points, mine.gap)}
            {mine.badge && " · " + mine.badge}
          </Label>
        )}
      </>
    );
  }
  const title = data.weekly ? (compact ? "Bu haftanın yarışı" : "Haftalık sıralama") : "Liderlik tablosu";
  function backToRanking() {
    setReturnTo(profile);
    setProfile(undefined);
  }
  return (
    <View style={styles.section}>
      <View style={between}>
        <View style={styles.title}>
          <Image source={trophyImage} accessible={false} style={{ width: 26, height: 26 }} />
          <Label size={compact ? 16 : 19} weight="black" style={{ flexShrink: 1 }}>
            {title}
          </Label>
        </View>
        <Action title="Tümünü gör" onPress={() => setOpen(true)} />
      </View>
      <View style={styles.card}>
        <Label size={13} color={c.muted}>
          {scope === "campus" ? "Genel" : "Fakültem"}
        </Label>
        {!open && content(false)}
      </View>
      {(open || profile) && (
        <Sheet
          scrollRef={scroll}
          title={profile ? "Öğrenci profili" : title}
          back={profile ? { label: "Sıralamaya dön", onPress: backToRanking } : undefined}
          close={() => {
            setProfile(undefined);
            setOpen(false);
          }}
        >
          {profile ? (
            <PublicProfile
              id={profile}
              rank={data.weekly ? data.rows.find((r) => r.publicId === profile)?.rank : undefined}
            />
          ) : (
            <>
              <View style={between}>
                <Action title={scope === "campus" ? "✓ Genel" : "Genel"} onPress={() => setScope("campus")} />
                <Action
                  title={scope === "faculty" ? "✓ Fakültem" : "Fakültem"}
                  onPress={() => setScope("faculty")}
                />
              </View>
              <Action
                title="Yenile"
                onPress={() => {
                  void board.refetch();
                  void competition.refetch();
                }}
              />
              {content(true)}
            </>
          )}
        </Sheet>
      )}
    </View>
  );
}

type Standing = Dorm;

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
  const [choosing, setChoosing] = useState(false);
  const competition = useCompetition("campus");
  const own = competition.data?.dorm ?? standings.find((d) => d.id === ownDorm);
  const endsAt = competition.data?.weekEndsAt;
  const contribution = competition.data?.contribution;
  if (competition.error) return <Failure error={competition.error} />;
  const highest = Math.max(1, ...standings.map((d) => d.average ?? 0));
  return (
    <View style={styles.card}>
      <Label size={13} weight="bold" color={c.muted} style={{ marginHorizontal: 7, marginBottom: 3 }}>
        Öğrenci başına doğrulanmış EcoPoint
      </Label>
      {endsAt && <Deadline endsAt={endsAt} />}
      {!ownDorm && !own && onSelect && (
        <>
          <StatusBanner
            kind="info"
            title="Henüz yurt seçmedin"
            text="Seçim yaptıktan sonra doğrulanmış puanların yurduna katkı sağlar."
          />
          <Button title="Yurdunu seç" onPress={() => setChoosing(true)} />
          {choosing && (
            <Sheet title="Yurdunu seç" close={() => setChoosing(false)}>
              {standings.map((d) => (
                <Button
                  key={d.id}
                  title={d.name}
                  variant="ghost"
                  disabled={disabled}
                  onPress={() => {
                    setChoosing(false);
                    onSelect(d);
                  }}
                />
              ))}
            </Sheet>
          )}
        </>
      )}
      {own && (
        <StatusBanner
          kind="ok"
          title={own.name + (own.rank ? " · " + own.rank + ". sıra" : " · Sıralama dışı")}
          text={
            (own.average ?? 0).toLocaleString("tr-TR") +
            " puan / kişi · " +
            own.students +
            " üye" +
            (contribution != null ? " · Katkın " + contribution + " EP" : "")
          }
        />
      )}
      {!standings.some((d) => d.rank != null && d.points > 0) && <Empty text="Sıralama henüz oluşmadı." />}
      {standings
        .filter((d) => d.rank != null && d.students > 0)
        .map((dorm) => {
          const mine = dorm.id === ownDorm;
          const winner = competition.data?.previousWinners.dorms.some(
            (w) => (typeof w === "string" ? w : w.id) === dorm.id,
          );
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
                <Label size={13}>
                  {dorm.points} puan · {dorm.students} üye{winner && "  "}
                  {winner && <Image source={trophyImage} accessible={false} style={{ width: 15, height: 15 }} />}
                  {winner && " · Geçen haftanın lideri"}
                </Label>
                {dorm.average != null && dorm.students > 0 && (
                  <Label size={13}>
                    {position(
                      standings.flatMap((d) => (d.students && d.average != null ? [d.average] : [])),
                      dorm.average,
                      dorm.gap,
                    )}
                  </Label>
                )}
                {dorm.average == null || !dorm.students ? (
                  <Label size={12} color={c.muted}>
                    Üye yok · Sıralanmıyor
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
            </View>
          );
        })}
    </View>
  );
}

const styles = StyleSheet.create({
  profile: {
    alignItems: "center",
    overflow: "hidden",
    borderRadius: radius.lg,
    backgroundColor: c.bg,
    paddingBottom: spacing.md,
  },
  profileName: { marginTop: spacing.sm, paddingHorizontal: spacing.md, textAlign: "center" },
  profileMedal: { position: "absolute", width: 34, height: 34, right: -5, bottom: 0 },
  profileScore: {
    ...row,
    gap: spacing.sm,
    marginTop: spacing.sm,
    marginHorizontal: spacing.sm,
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: c.pale,
    borderRadius: radius.lg,
  },
  activity: { ...row, alignItems: "stretch", gap: 12 },
  verified: { width: 34, height: 34, borderRadius: 17, backgroundColor: c.pale, alignItems: "center", justifyContent: "center" },
  connector: { width: 2, flex: 1, backgroundColor: c.border },
  section: { gap: 10 },
  title: { ...row, flex: 1, gap: 7 },
  card: { ...panel, padding: 12, gap: 5 },
  rank: { minWidth: 34, minHeight: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  line: { ...row, minHeight: 48, gap: 6, padding: 5, borderRadius: 14 },
  mine: { backgroundColor: c.pale, borderLeftColor: c.primary, borderLeftWidth: 3 },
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
});
