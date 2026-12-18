import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, View } from "react-native";
import { api } from "../api/endpoints";
import { ApiError } from "../api/client";
import { localInput } from "../api/time";
import type { EventNotice, Inbox } from "../api/types";
import { colors as c } from "../theme";
import { Button, Card, Empty, Failure, Icon, Label, Sheet, Skeleton, StatusBanner, Tap } from "./ui";
import { useForeground } from "./visibility";
import { translate } from "../i18n";

export function NotificationBell({ userId }: { userId: string }) {
  const [announced] = useState(() => new Set<string>());
  const active = useForeground();
  const [open, show] = useState(false);
  const [selected, select] = useState<EventNotice>();
  const client = useQueryClient();
  const queryKey = ["notifications", userId];
  const feed = useQuery({
    queryKey,
    queryFn: api.notifications,
    enabled: active,
    staleTime: 0,
    refetchInterval: active ? 30000 : false,
    retry: false,
  });
  const count = feed.data?.unreadCount ?? 0;
  const item = feed.data?.items.find((i) => i.eventId === selected?.eventId && i.phase === selected.phase);
  useEffect(() => {
    if (!active || !feed.data || feed.isFetching || feed.error) return;
    const fresh = feed.data.items.filter((i) => {
      const key = [userId, i.eventId, i.phase].join("/");
      if (i.read || announced.has(key)) return false;
      announced.add(key);
      return true;
    });
    if (!open && fresh.length)
      Alert.alert(
        fresh[0].title,
        translate(fresh[0].message) + (fresh.length > 1 ? " " + translate("Diğer duyurular için bildirimleri aç.") : ""),
        [{ text: translate("Kapat") }, { text: translate("Bildirimler"), onPress: () => show(true) }],
      );
  }, [feed.data, feed.isFetching, feed.error, userId, active, open, announced]);
  const read = useMutation({
    mutationFn: (i: EventNotice) => api.readNotification(i.eventId, i.phase),
    onMutate: async () => {
      await client.cancelQueries({ queryKey });
    },
    onSuccess: (_, i) => {
      client.setQueryData<Inbox>(queryKey, (old) => {
        if (!old) return;
        const items = old.items.map((n) =>
          n.eventId === i.eventId && n.phase === i.phase ? { ...n, read: true } : n,
        );
        return { items, unreadCount: items.filter((n) => !n.read).length };
      });
      select(i);
    },
    onError: (error, i) => {
      select(undefined);
      if (error instanceof ApiError && error.status === 404)
        client.setQueryData<Inbox>(queryKey, (old) => {
          if (!old) return;
          const items = old.items.filter((n) => n.eventId !== i.eventId);
          return { items, unreadCount: items.filter((n) => !n.read).length };
        });
    },
    onSettled: () => client.invalidateQueries({ queryKey }),
  });
  function close() {
    select(undefined);
    show(false);
    read.reset();
  }
  return (
    <>
      <Tap
        label={
          feed.error ? "Etkinlik bildirimleri yüklenemedi" : "Etkinlik bildirimleri, " + count + " okunmamış"
        }
        style={{ padding: 10 }}
        onPress={() => show(true)}
      >
        <Icon name="bell-outline" size={25} color={c.dark} />
        {(count > 0 || feed.error) && (
          <View
            style={{
              position: "absolute",
              right: 0,
              top: 0,
              minWidth: 19,
              alignItems: "center",
              borderRadius: 14,
              backgroundColor: c.danger,
              paddingHorizontal: 4,
            }}
          >
            <Label size={12} weight="black" color={c.card}>
              {feed.error ? "!" : count}
            </Label>
          </View>
        )}
      </Tap>
      {open && (
        <Sheet title="Etkinlik bildirimleri" close={close}>
          <Button
            variant="ghost"
            disabled={feed.isFetching || read.isPending}
            title={feed.isFetching ? "Yenileniyor…" : "Yenile"}
            onPress={() => {
              read.reset();
              void feed.refetch();
            }}
          />
          {feed.isPending && <Skeleton />}
          {feed.error && <Failure error={feed.error} />}
          {read.error && (
            <StatusBanner
              kind="warn"
              title="Bildirim açılamadı"
              text={
                read.error instanceof ApiError && read.error.error === "phase_changed"
                  ? "Etkinlik başladı. Yeni bildirimi açabilirsin."
                  : read.error.message
              }
            />
          )}
          {!feed.error && feed.data?.items.length === 0 && <Empty text="Şu anda etkinlik bildirimin yok." />}
          {feed.data?.items.map((i) => (
            <Card key={i.eventId}>
              <Label weight="black" size={17}>
                {i.title}
              </Label>
              <Label>{i.message}</Label>
              <Label size={13} color={c.mutedStrong}>
                Kıbrıs saati · {localInput(Date.parse(i.startsAt))} – {localInput(Date.parse(i.endsAt))}
              </Label>
              <Button
                variant={i.read ? "ghost" : "primary"}
                disabled={read.isPending}
                title={
                  read.isPending && read.variables.eventId === i.eventId
                    ? "Açılıyor…"
                    : i.read
                      ? "Okundu · Aç"
                      : "Okunmadı · Aç"
                }
                onPress={() => read.mutate(i)}
              />
              {item === i &&
                (i.phase === "started" ? (
                  <Button
                    title="QR tara"
                    icon="qrcode-scan"
                    onPress={() => {
                      close();
                      router.navigate("/scan");
                    }}
                  />
                ) : (
                  <StatusBanner
                    kind="info"
                    title="Etkinlik henüz başlamadı"
                    text={"Başlangıç · " + localInput(Date.parse(i.startsAt)) + " (Kıbrıs)"}
                  />
                ))}
            </Card>
          ))}
        </Sheet>
      )}
    </>
  );
}
