// `npm run seed` — demo verisini idempotent basar (tekrar calistirmak guvenli).
// NOT: Aktivite listesi henuz kesin degil; asagidakiler ORNEK. Listeyi degistirip tekrar seed'le.
import { admin } from "./supabase.js";

const activities = [
  { code: "recycle", title: "Geri dönüşüm kutusuna atık at", points: 10, cooldown_sec: 600, daily_limit: 5 },
  { code: "bike", title: "Bisikletle kampüse gel", points: 20, cooldown_sec: 43200, daily_limit: 1 },
  { code: "bottle", title: "Kendi bardağını getir", points: 5, cooldown_sec: 3600, daily_limit: 3 },
  { code: "tree", title: "Ağaç dikme etkinliği", points: 50, cooldown_sec: 86400, daily_limit: 1 },
];

// Her aktivite icin bir QR (secret = mobilin okuttugu `qr` degeri)
const qrs = activities.map((a) => ({
  code: a.code,
  secret: `ECO-${a.code.toUpperCase()}-001`,
  location: "Kampüs",
}));

const rewards = [
  { title: "Yemekhane fişi", type: "yemek", cost: 50, stock: 100 },
  { title: "Çamaşırhane fişi", type: "camasirhane", cost: 30, stock: 100 },
  { title: "Kafe kahve fişi", type: "kafe", cost: 25, stock: 50 },
];

async function main() {
  const a = await admin.from("activity_types").upsert(activities, { onConflict: "code" }).select("id, code");
  if (a.error) throw a.error;
  const idByCode = new Map(a.data.map((r) => [r.code, r.id]));

  const q = await admin.from("qr_codes").upsert(
    qrs.map((x) => ({ activity_type_id: idByCode.get(x.code), secret: x.secret, location: x.location })),
    { onConflict: "secret" },
  );
  if (q.error) throw q.error;

  const r = await admin.from("rewards").upsert(rewards, { onConflict: "title" });
  if (r.error) throw r.error;

  console.log("Seed tamam. QR secret'lari:", qrs.map((x) => x.secret).join(", "));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
