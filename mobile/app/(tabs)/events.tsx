import { Text } from "react-native";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useFocusEffect } from "expo-router";
import { ApiError } from "../../src/api/client";
import { useClock, useForeground } from "../../src/components/visibility";
import { localInput, parseCampus as parse, remaining } from "../../src/api/time";
import { useCallback, useRef, useState } from "react";
import { api } from "../../src/api/endpoints";
import { locale } from "../../src/i18n";
import { AccessGate } from "../../src/components/AccessGate";
import { VoucherQr } from "../../src/components/VoucherQr";
import {
  Button,
  Card,
  Empty,
  ErrorText,
  Failure,
  Heading,
  Input,
  Label,
  Skeleton,
  Page,
  StatusBanner,
} from "../../src/components/ui";

export default function Events() {
  return (
    <AccessGate role="organizer">
      <Organizer />
    </AccessGate>
  );
}

function status(e: { startsAt: string; endsAt: string }) {
  return Date.now() < Date.parse(e.startsAt)
    ? "Başlamadı"
    : Date.now() >= Date.parse(e.endsAt)
      ? "Sona erdi"
      : "Geçerli";
}

import { Handoff, useGuide } from "../../src/jury/Jury";
function Organizer() {
  const { live, jury, t } = useGuide();
  const guiding = live?.stage === "create";
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<string>();
  const [focused, focus] = useState(false);
  useFocusEffect(
    useCallback(() => {
      focus(true);
      return () => focus(false);
    }, []),
  );
  const active = useForeground() && focused;
  const now = useClock(active && !creating);
  const busy = useRef(false);
  const event = useQuery({
    queryKey: ["event", selected],
    queryFn: () => api.event(selected!),
    enabled: active && !!selected,
    staleTime: 0,
    refetchInterval: active && selected ? 10000 : false,
  });
  const activities = useQuery({ queryKey: ["activities"], queryFn: api.activities });
  const events = useQuery({
    queryKey: ["events"],
    queryFn: api.events,
    enabled: active && !selected && !creating,
    staleTime: 0,
    refetchInterval: active && !selected && !creating ? 10000 : false,
  });
  const [code, select] = useState("");
  const [start, setStart] = useState(() => localInput(Date.now()));
  const [end, setEnd] = useState(() => localInput(Date.now() + 3600000));
  const create = useMutation({
    mutationFn: async () => {
      const from = parse(start),
        to = parse(end);
      if (!Number.isFinite(from) || !Number.isFinite(to) || from >= to || to <= Date.now())
        throw new Error(
          "Bitiş başlangıçtan sonra ve gelecekte olmalı. Saat değişiminde belirsiz saatleri kullanma.",
        );
      return api.createEvent({
        activityCode: code,
        startsAt: new Date(from).toISOString(),
        endsAt: new Date(to).toISOString(),
      });
    },
    onSettled: () => {
      busy.current = false;
    },
    onSuccess: (event) => {
      if (guiding) jury?.setLive({ stage: "create", event });
      setCreating(false);
      setSelected(event.id);
      select("");
    },
  });
  const choices = activities.data?.filter((a) => a.verification === "qr");
  const detail = event.data;
  if (selected && (!detail || (event.error instanceof ApiError && [403, 404].includes(event.error.status))))
    return (
      <Page narrow>
        {event.error ? (
          <Failure
            error={
              event.error instanceof ApiError && event.error.status === 404
                ? new Error("Etkinlik bulunamadı veya sana ait değil.")
                : event.error
            }
          />
        ) : (
          <Skeleton />
        )}
        <Button title="Panele dön" onPress={() => setSelected(undefined)} />
      </Page>
    );
  const choice = choices?.find((a) => a.code === code);
  if (detail && selected === detail.id)
    return (
      <Page narrow>
        <Heading title={detail.title} />
        <StatusBanner
          kind={status(detail) === "Geçerli" ? "ok" : "warn"}
          title={status(detail)}
          text={
            "Kıbrıs saati · " +
            localInput(Date.parse(detail.startsAt)) +
            " – " +
            localInput(Date.parse(detail.endsAt))
          }
        />
        {status(detail) !== "Sona erdi" && (
          <Label weight="heavy">
            {now < Date.parse(detail.startsAt) ? "Başlamasına" : "Bitmesine"}{" "}
            {remaining(Date.parse(now < Date.parse(detail.startsAt) ? detail.startsAt : detail.endsAt) - now)}{" "}
            kaldı
          </Label>
        )}
        {active && status(detail) === "Geçerli" && (
          <>
            <VoucherQr code={detail.qr} event />
            {guiding && live.event?.id === detail.id && <Handoff role="student" />}
            <Label style={{ textAlign: "center" }}>Öğrenciler QR Tara ile okutabilir.</Label>
            <Text selectable>{detail.qr}</Text>
          </>
        )}
        <Card>
          <Label weight="black" size={22}>
            {detail.participants} katılımcı
          </Label>
          <Label>Son güncelleme · {new Date(event.dataUpdatedAt).toLocaleTimeString(locale())}</Label>
        </Card>
        {event.error && <Failure error={event.error} />}
        <Button title="Panele dön" variant="ghost" onPress={() => setSelected(undefined)} />
      </Page>
    );
  if (creating)
    return (
      <Page narrow>
        <Heading title="Etkinlik oluştur" />
        <Card>
          <Label weight="heavy">Aktivite seç</Label>
          {activities.isPending && <Skeleton />}
          {activities.error && <Failure error={activities.error} />}
          {choices?.length === 0 && <Empty text="Uygun aktivite yok." />}
          {choices?.filter(a => !guiding || a.code === "cleanup").map((a) => (
            <Button
              key={a.code}
              hint={guiding && !code ? t("Select the campus cleanup.", "Kampüs temizliğini seç.") : undefined}
              variant={code === a.code ? undefined : "ghost"}
              title={(code === a.code ? "Seçildi · " : "") + a.title}
              onPress={() => select(a.code)}
            />
          ))}
          {choice && (
            <StatusBanner
              kind="used"
              title={choice.points + " EcoPoint"}
              text="Taban puanı sistem belirler. Her öğrenci bir kez katılabilir."
            />
          )}
          <Label>Kıbrıs saati · YYYY-AA-GG SS:DD</Label>
          <Label>Başlangıç</Label>
          <Input accessibilityLabel="Başlangıç" value={start} onChangeText={setStart} />
          <Label>Bitiş</Label>
          <Input accessibilityLabel="Bitiş" value={end} onChangeText={setEnd} />
          {create.error && (
            <ErrorText
              msg={
                create.error instanceof ApiError && create.error.uncertain
                  ? "Sonuç doğrulanamadı. Yeniden oluşturmadan önce paneli kontrol et."
                  : create.error.message
              }
            />
          )}
          <Button
            hint={guiding && choice ? t("The times are ready. Publish the QR.", "Saatler hazır. QR kodunu yayınla.") : undefined}
            title={create.isPending ? "Oluşturuluyor…" : "Oluştur ve QR göster"}
            disabled={
              !choice || create.isPending || (create.error instanceof ApiError && create.error.uncertain)
            }
            onPress={() => {
              if (!busy.current) {
                busy.current = true;
                create.mutate();
              }
            }}
          />
        </Card>
        <Button
          title="Vazgeç"
          variant="ghost"
          disabled={create.isPending}
          onPress={() => setCreating(false)}
        />
      </Page>
    );
  return (
    <Page narrow>
      <Heading title="Organizatör paneli" />
      <Label>Kıbrıs saati</Label>
      <Button
        hint={guiding && !live.event ? t("Tap here to organize a campus cleanup.", "Kampüs temizliği düzenlemek için buraya dokun.") : undefined}
        title="Etkinlik oluştur"
        icon="plus"
        onPress={() => {
          create.reset();
          if (guiding) select("");
          setStart(localInput(Date.now()));
          setEnd(localInput(Date.now() + 3600000));
          setCreating(true);
        }}
      />
      {events.isPending && <Skeleton />}
      {events.error && <Failure error={events.error} />}
      {!events.error && events.data?.length === 0 && <Empty text="Henüz etkinliğin yok." />}
      {!events.error &&
        events.data?.map((e) => (
          <Card key={e.id}>
            <Label weight="heavy">{e.title}</Label>
            <Label>
              {localInput(Date.parse(e.startsAt))} – {localInput(Date.parse(e.endsAt))}
            </Label>
            <Label>
              {status(e)} · {e.participants} katılımcı
            </Label>
            <Button
              variant="ghost"
              title={status(e) === "Geçerli" ? "QR göster" : "Ayrıntılar"}
              hint={guiding && live.event?.id === e.id ? t("Open your event QR.", "Etkinliğinin QR kodunu aç.") : undefined}
              onPress={() => setSelected(e.id)}
            />
          </Card>
        ))}
    </Page>
  );
}
