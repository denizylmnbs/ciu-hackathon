import { admin } from "./supabase.js";

// code, title, base points, cooldown in seconds, daily limit
const qrTasks = [
  ["last-seat", "Last Seat Hero · Aktif odadaki son masayı kullan", 15, 3600, 2],
  ["cleanup", "Saatlik kampüs temizliğine katıl", 30, 3600, 8],
  ["small-room", "Küçük grubun için uygun boyutta oda seç", 15, 3600, 2],
  ["loan", "Bir eşyayı ödünç paylaş", 20, 3600, 3],
  ["swap", "Eşya takası yap", 20, 3600, 3],
  ["recycle", "Plastik şişe veya içecek kutusu teslim et", 10, 600, 5],
  ["caps", "Şişe kapaklarını toplama noktasına getir", 5, 600, 5],
  ["battery", "Kullanılmış pilleri yetkili noktaya teslim et", 20, 3600, 2],
  ["tree", "Kampüste ağaç dikme etkinliğine katıl", 50, 0, 1],
] as const;

const activities = qrTasks.map(([code, title, points, cooldown_sec, daily_limit]) => ({
  code, title, points, cooldown_sec, daily_limit, verification: "qr",
}));
const report = {
  code: "repair", title: "Su sızıntısı veya arıza bildir", points: 20,
  cooldown_sec: 0, daily_limit: 3, verification: "report",
};

async function main() {
  const { data, error } = await admin.from("activity_types")
    .upsert([...activities, report], { onConflict: "code" }).select("id,code");
  if (error) throw error;
  const ids = new Map(data.map((row) => [row.code, row.id]));
  const codes = activities.map(({ code }) => ({
    activity_type_id: ids.get(code), secret: `ECO-${code.toUpperCase()}-001`, location: "Kampüs",
  }));
  await admin.from("qr_codes").upsert(codes, { onConflict: "secret" }).throwOnError();

  // Preserve existing stock, contributions and closing times when seeding again.
  const byTitle = { onConflict: "title", ignoreDuplicates: true };
  await admin.from("rewards").upsert([
    { title: "Yemekhane fişi", type: "yemek", cost: 50, stock: 100 },
    { title: "Çamaşırhane fişi", type: "camasirhane", cost: 30, stock: 100 },
    { title: "Kafe kahve fişi", type: "kafe", cost: 25, stock: 50 },
  ], byTitle).throwOnError();
  await admin.from("dorms").upsert(["Vuni", "Hilarion", "Kantara"].map(name => ({ name })),
    { onConflict: "name", ignoreDuplicates: true }).throwOnError();
  await admin.from("sponsor_goals").upsert([
    { title: "Kampüse yeni fidanlar", target: 500 },
    { title: "Yeni geri dönüşüm kutuları", target: 1000 },
  ], byTitle).throwOnError();
  await admin.from("lotteries").upsert({
    title: "Yeniden kullanılabilir çelik matara", cost: 10,
    closes_at: new Date(Date.now() + 7 * 86400000).toISOString(),
  }, byTitle).throwOnError();
  console.log("Demo hazır.", codes.map(row => row.secret).join(", "));
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
