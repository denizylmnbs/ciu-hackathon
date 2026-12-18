// Demo operatör komutları. Yalnızca sunucu bilgisayarında, backend/.env ile çalışır.
//   npm run op -- reports            Bekleyen arıza bildirimleri
//   npm run op -- approve <id>       Bildirimi onayla (puan yazılır)
//   npm run op -- reject <id>        Bildirimi reddet
//   npm run op -- lotteries          Çekilişler ve katılımcı sayıları
//   npm run op -- draw <id|başlık>   Açık çekilişi şimdi kapat ve kazananı seç (geri alınamaz)
//   npm run op -- role <e-posta> <student|organizer|staff>   Kullanıcıya rol ver
import { admin } from "./supabase.js";

const NOBODY = "00000000-0000-0000-0000-000000000000";
const [command, ...rest] = process.argv.slice(2);
const arg = rest.join(" ").trim();
const time = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("tr-TR", { timeZone: "Asia/Nicosia" }) : "—";

async function reports() {
  const { data } = await admin
    .from("reports")
    .select("id, location, description, created_at, user:profiles(name)")
    .eq("status", "pending")
    .order("created_at")
    .throwOnError();
  if (!data.length) return console.log("Bekleyen bildirim yok.");
  for (const r of data as unknown as { id: string; location: string; description: string; created_at: string; user: { name: string } | null }[])
    console.log(`${r.id}  ${time(r.created_at)}  ${r.user?.name ?? "?"}\n  ${r.location} · ${r.description}`);
}

async function review(approve: boolean) {
  if (!arg) throw new Error(`Kullanım: npm run op -- ${approve ? "approve" : "reject"} <bildirim-id>`);
  const { data, error } = await admin.rpc("review_report", { p_report: arg, p_approve: approve });
  if (error) throw new Error(error.message === "not_found" ? "Bildirim bulunamadı." : error.message);
  console.log(JSON.stringify(data));
}

type Draw = { id: string; title: string; cost: number; closes_at: string; drawn_at: string | null; winner: { name: string } | null };
async function listDraws(): Promise<(Draw & { entries: number })[]> {
  const { data } = await admin
    .from("lotteries")
    .select("id, title, cost, closes_at, drawn_at, winner:profiles(name)")
    .order("closes_at")
    .throwOnError();
  return Promise.all(
    (data as unknown as Draw[]).map(async (d) => {
      const { count } = await admin
        .from("point_ledger")
        .select("id", { count: "exact", head: true })
        .eq("kind", "lottery")
        .eq("ref_id", d.id)
        .throwOnError();
      return { ...d, entries: count ?? 0 };
    }),
  );
}

async function lotteries() {
  for (const d of await listDraws()) {
    const state = d.drawn_at ? `kapandı · kazanan: ${d.winner?.name ?? "katılımcı yok"}` : `açık · kapanış ${time(d.closes_at)}`;
    console.log(`${d.id}  ${d.title}  (${d.entries} katılımcı, ${state})`);
  }
}

async function draw() {
  const open = (await listDraws()).filter((d) => !d.drawn_at);
  const needle = arg.toLocaleLowerCase("tr");
  const matches = open.filter((d) => d.id === arg || (needle && d.title.toLocaleLowerCase("tr").includes(needle)));
  if (matches.length !== 1) {
    console.log(matches.length ? "Birden fazla çekiliş eşleşti, kimliği yaz:" : "Açık çekilişlerden birinin kimliğini veya başlığını yaz:");
    for (const d of matches.length ? matches : open) console.log(`  ${d.id}  ${d.title}  (${d.entries} katılımcı)`);
    process.exitCode = 1;
    return;
  }
  const [target] = matches;
  await admin.from("lotteries").update({ closes_at: new Date().toISOString() }).eq("id", target.id).throwOnError();
  // Süresi dolan çekilişler ilk listelemede kesinleşir (bkz. list_lotteries).
  const { error } = await admin.rpc("list_lotteries", { p_user: NOBODY });
  if (error) throw new Error(error.message);
  const done = (await listDraws()).find((d) => d.id === target.id);
  console.log(`${target.title}: ${done?.entries ?? 0} katılımcı · kazanan: ${done?.winner?.name ?? "katılımcı yok"}`);
  console.log("Uygulamada Topluluk sekmesini yenile: kazanan 'Kazandın!' görür.");
}

async function role() {
  const [email, value] = rest;
  if (!email || !value) throw new Error("Kullanım: npm run op -- role <e-posta> <student|organizer|staff>");
  const { data, error } = await admin.rpc("set_role", { p_email: email, p_role: value });
  if (error) {
    const known: Record<string, string> = { not_found: "Bu e-postayla kullanıcı yok.", invalid_input: "Rol student, organizer veya staff olmalı." };
    throw new Error(known[error.message] ?? error.message);
  }
  console.log(JSON.stringify(data), "· Uygulamada çıkış yapıp tekrar giriş yapınca yeni rol görünür.");
}

const commands: Record<string, () => Promise<void>> = {
  role,
  reports,
  approve: () => review(true),
  reject: () => review(false),
  lotteries,
  draw,
};

const run = commands[command ?? ""];
if (!run) {
  console.log("Komutlar: reports | approve <id> | reject <id> | lotteries | draw <id|başlık> | role <e-posta> <rol>");
  process.exitCode = 1;
} else {
  run().catch((e: Error) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
