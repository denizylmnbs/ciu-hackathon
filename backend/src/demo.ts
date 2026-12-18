import { randomBytes } from "node:crypto";
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { admin, anon } from "./supabase.js";

const names = [
  "Ece Aydın", "Arda Yılmaz", "Dalia Hassan", "Mert Aksoy", "Ada Şahin", "Lara Demir",
  "Can Özkan", "Nora Ali", "Elif Kaya", "Kerem Çelik", "Maya George", "Selin Aras",
  "Omar Khalil", "İpek Gür", "Yiğit Deniz", "Amara Okafor", "Baran Uslu", "Naz Ersoy",
  "Emir Tan", "Aylin Koç", "Zara Malik", "Eren Tunç", "Defne Yalın", "Sami Musa",
  "Cem Kılıç", "Rana Kurt", "Leila Abbas", "Doruk Yüce", "Sude Ekin", "Jonas Weber",
  "Melis Topal", "Alper Can", "Asya Korkmaz", "Lina Nasr", "Bora Yıldız", "Duru Oral",
];
const faculties = ["Mühendislik", "Mimarlık", "İletişim", "Sağlık Bilimleri", "Eğitim", "Eczacılık"];
const password = () => randomBytes(18).toString("hex") + "Aa7!";
const file = ".env.demo";
const email = "ece.demo@example.com";
// v1 roles. Passwords live only in .env.demo, next to the student demo password.
const staffAccounts = [
  { key: "ORGANIZER_PASSWORD", email: "organizer.demo@example.com", name: "Etkinlik Organizatörü", role: "organizer" },
  { key: "STAFF_PASSWORD", email: "staff.demo@example.com", name: "Fiş Görevlisi", role: "staff" },
] as const;

function secret(key: string) {
  const found = readFileSync(file, "utf8").match(new RegExp(`^${key}=(.+)$`, "m"))?.[1];
  if (found) return found;
  const value = password();
  appendFileSync(file, `${key}=${value}\n`);
  return value;
}

async function roles() {
  for (const account of staffAccounts) {
    const pass = secret(account.key);
    const { data } = await admin.from("profiles").select("id").eq("email", account.email).throwOnError();
    if (!data.length) {
      const { error } = await admin.auth.admin.createUser({
        email: account.email, password: pass, email_confirm: true,
        app_metadata: { eco_role: account.role }, user_metadata: { name: account.name },
      });
      if (error) throw error;
    }
    const { error } = await admin.rpc("set_role", { p_email: account.email, p_role: account.role });
    if (error) throw new Error(`Rol atanamadı (${account.email}): ${error.message}. 0006_v1.sql çalıştırıldı mı?`);
  }
  // One running event so students see a notification and can scan it during the demo.
  const { data: org } = await admin.from("profiles").select("id").eq("email", staffAccounts[0].email).single().throwOnError();
  const { data: running } = await admin.from("events").select("id").eq("owner_id", org!.id)
    .gt("ends_at", new Date().toISOString()).throwOnError();
  if (!running.length) {
    const start = new Date(Date.now() - 60_000);
    const { error } = await admin.rpc("create_event", {
      p_user: org!.id, p_code: "cleanup",
      p_start: start.toISOString(), p_end: new Date(start.getTime() + 4 * 3600_000).toISOString(),
    });
    if (error) throw new Error(`Demo etkinliği oluşturulamadı: ${error.message}`);
  }
}

async function main() {
  if (!existsSync(file)) {
    writeFileSync(file, `DEMO_EMAIL=${email}\nDEMO_PASSWORD=${password()}\n`, { flag: "wx", mode: 0o600 });
  }
  const pass = readFileSync(file, "utf8").match(/^DEMO_PASSWORD=(.+)$/m)?.[1];
  if (!pass) throw new Error("Eksik DEMO_PASSWORD");
  const { data } = await admin.from("profiles").select("email").like("email", "%.demo@example.com").throwOnError();
  const existing = new Set(data.map(p => p.email));
  for (const [i, name] of names.entries()) {
    const address = i === 0 ? email : `eco${i + 1}.demo@example.com`;
    if (!existing.has(address)) {
      const { error } = await admin.auth.admin.createUser({
        email: address, password: i === 0 ? pass : password(), email_confirm: true,
        app_metadata: { eco_demo: i + 1 },
        user_metadata: { name, faculty: faculties[(i * 7 + Math.floor(i / 7)) % faculties.length] },
      });
      if (error) throw error;
    }
    if (i === 0) {
      const { data, error } = await anon.auth.signInWithPassword({ email, password: pass });
      if (error || data.user?.app_metadata.eco_demo !== 1)
        throw new Error("Demo hesabı ile .env.demo eşleşmiyor. Mevcut hesap değiştirilmedi.");
    }
  }
  await roles();
  console.log("Hesaplar hazır (öğrenci, organizer.demo, staff.demo; şifreler .env.demo içinde).");
  console.log("Supabase SQL Editor içinde supabase/demo.sql çalıştırın.");
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
