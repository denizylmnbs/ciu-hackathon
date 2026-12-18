import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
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
  console.log("Hesaplar hazır. Supabase SQL Editor içinde supabase/demo.sql çalıştırın.");
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
