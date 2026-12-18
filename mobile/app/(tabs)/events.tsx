import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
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

function localInput(time: number) {
  return new Date(time - new Date(time).getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16)
    .replace("T", " ");
}

function parse(value: string) {
  const time = Date.parse(value.trim().replace(" ", "T"));
  return Number.isFinite(time) && localInput(time) === value.trim() ? time : NaN;
}

function status(e: { startsAt: string; endsAt: string }) {
  return Date.now() < Date.parse(e.startsAt)
    ? "Başlamadı"
    : Date.now() >= Date.parse(e.endsAt)
      ? "Sona erdi"
      : "Geçerli";
}

function Organizer() {
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<string>();
  const activities = useQuery({ queryKey: ["activities"], queryFn: api.activities });
  const events = useQuery({ queryKey: ["events"], queryFn: api.events, refetchInterval: 10000 });
  const [code, select] = useState("");
  const [start, setStart] = useState(() => localInput(Date.now()));
  const [end, setEnd] = useState(() => localInput(Date.now() + 3600000));
  const create = useMutation({
    mutationFn: async () => {
      const from = parse(start),
        to = parse(end);
      if (!Number.isFinite(from) || !Number.isFinite(to) || from >= to)
        throw new Error("Başlangıç ve bitiş tarihlerini kontrol et.");
      return api.createEvent({
        activityCode: code,
        startsAt: new Date(from).toISOString(),
        endsAt: new Date(to).toISOString(),
      });
    },
    onSuccess: async (event) => {
      setCreating(false);
      setSelected(event.id);
      select("");
      await events.refetch();
    },
  });
  const choices = activities.data?.filter((a) => a.verification !== "report");
  const detail = events.data?.find((e) => e.id === selected) ?? (selected ? create.data : undefined);
  const choice = choices?.find((a) => a.code === code);
  if (detail && selected === detail.id)
    return (
      <Page narrow>
        <Heading title={detail.title} />
        <StatusBanner
          kind={status(detail) === "Geçerli" ? "ok" : "warn"}
          title={status(detail)}
          text={localInput(Date.parse(detail.startsAt)) + " – " + localInput(Date.parse(detail.endsAt))}
        />
        {status(detail) === "Geçerli" && (
          <>
            <VoucherQr code={detail.qr} event />
            <Label style={{ textAlign: "center" }}>Öğrenciler QR Tara ile okutabilir.</Label>
            <Label size={13}>{detail.qr}</Label>
          </>
        )}
        <Card>
          <Label weight="black" size={22}>
            {detail.participants} katılımcı
          </Label>
          <Label>
            Son güncelleme ·{" "}
            {new Date(events.dataUpdatedAt || create.submittedAt).toLocaleTimeString(locale())}
          </Label>
        </Card>
        {events.error && <Failure error={events.error} />}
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
          {choices?.map((a) => (
            <Button
              key={a.code}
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
          <Label>Telefon saati · YYYY-AA-GG SS:DD</Label>
          <Label>Başlangıç</Label>
          <Input accessibilityLabel="Başlangıç" value={start} onChangeText={setStart} />
          <Label>Bitiş</Label>
          <Input accessibilityLabel="Bitiş" value={end} onChangeText={setEnd} />
          {create.error && <ErrorText msg={create.error.message} />}
          <Button
            title={create.isPending ? "Oluşturuluyor…" : "Oluştur ve QR göster"}
            disabled={!code || create.isPending}
            onPress={() => create.mutate()}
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
      <Button
        title="Etkinlik oluştur"
        icon="plus"
        onPress={() => {
          create.reset();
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
              onPress={() => setSelected(e.id)}
            />
          </Card>
        ))}
    </Page>
  );
}
