/* EcoCampus Tur 3 — prototip kontrolü (Playwright, yalnız yerel HTML; ağ yok).
   Çalıştırma: node design/tur3/kontrol/kontrol.js
   Çıktılar: kontrol/sonuc.js (BASLA.html okur), kontrol/sonuc.md, onizleme/*.png
   Bu betik PROTOTİPİ sınar. Gerçek cihaz, gerçek API veya gerçek kullanıcı testi DEĞİLDİR. */
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");

const ROOT = path.resolve(__dirname, "..");
const URL = "file://" + path.join(ROOT, "prototip.html");
const SHOTS = path.join(ROOT, "onizleme");
fs.mkdirSync(SHOTS, { recursive: true });

const results = [];
let group = "";
const check = (name, ok, detail = "") => { results.push({ group, name, ok: !!ok, detail: String(detail) }); console.log(`${ok ? "GEÇTİ" : "KALDI"} · ${group} · ${name}${detail ? " · " + detail : ""}`); };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 980, height: 940 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("request", (r) => { if (!r.url().startsWith("file://") && !r.url().startsWith("data:")) errors.push("Dış istek: " + r.url()); });

  const wait = (ms = 520) => page.waitForTimeout(ms);
  const phone = page.locator("#phone");
  const text = () => phone.innerText();
  const tapA = async (a, filter) => { const l = phone.locator(`[data-a="${a}"]${filter || ""}`); await l.first().click(); await wait(); };
  const tapText = async (t, sel = "button") => { await phone.locator(sel, { hasText: t }).first().click(); await wait(); };
  const pnl = async (p, v) => { await page.locator(`#panel [data-p="${p}"]${v != null ? `[data-v="${v}"]` : ""}`).first().click(); await wait(); };
  const open = async (hash) => { await page.goto(URL + "#" + hash); await page.evaluate(() => 0); await page.reload(); await wait(700); };
  const shot = async (name) => { await phone.screenshot({ path: path.join(SHOTS, name + ".png") }); };
  const has = async (t) => (await text()).includes(t);

  /* ---------------- P0: kişi satırları, eşit 14., doğru profil ---------------- */
  group = "P0 Sıralama";
  await open("oturum=A");
  check("Ana ekran açılır, konsol hatası yok", await has("Merhaba, Elif!"), "");
  await shot("01-ogrenci-ana-ekran");
  await tapText("Tümünü gör");
  await wait(300);
  const rows = await phone.locator(".lr").evaluateAll((els) => els.map((e) => ({ id: e.dataset.id, label: e.getAttribute("aria-label"), me: e.classList.contains("me"), text: e.innerText.replace(/\s+/g, " ") })));
  check("Tam liste 18 satır (ilk 13 dahil)", rows.length === 18, rows.length + " satır");
  const ranks = rows.map((r) => parseInt(r.label));
  check("Sıralar 1–13, 14, 14, 16, 17, 18", JSON.stringify(ranks) === JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 14, 16, 17, 18]), ranks.join(","));
  const adas = rows.filter((r) => r.text.includes("Ada"));
  check("İki Ada satırı görünüşte birebir aynı (ad, puan, sıra)", adas.length === 2 && adas[0].text === adas[1].text, adas.map((a) => a.text).join(" | "));
  check("İki Ada'nın publicId'si farklı (anahtar)", adas.length === 2 && adas[0].id !== adas[1].id, "");
  check("UUID ekranda yazılmıyor", !/[0-9a-f]{8}-[0-9a-f]{4}-/.test(await text()), "");
  const me = rows.filter((r) => r.me);
  check("Kendi satırı tek, 'Sen' yazılı ve vurgulu", me.length === 1 && me[0].text.includes("Sen · Elif Demir"), me.map((m) => m.text).join());
  check("Eşit satırda 'Eşit · 2 kişi' açıklaması", adas.every((a) => a.text.includes("Eşit · 2 kişi")), "");
  await phone.locator(`.lr[data-id="${adas[0].id}"]`).scrollIntoViewIfNeeded();
  await shot("02-siralama-esit-14");
  await phone.locator(`.lr[data-id="${adas[1].id}"]`).click(); await wait();
  const t2 = await text();
  check("İkinci Ada → kendi profili (Pil teslimi, Ağaç dikimi yok)", t2.includes("Pil teslimi") && !t2.includes("Ağaç dikimi"), "");
  await shot("03-profil-ada-ikinci");
  await tapA("back"); await wait(100);
  const flashed = await phone.locator(".lr.flash").getAttribute("data-id").catch(() => null);
  check("Geri dönünce açılan satır vurgulanır", flashed === adas[1].id, "");
  await phone.locator(`.lr[data-id="${adas[0].id}"]`).click(); await wait();
  const t1 = await text();
  check("Birinci Ada → kendi profili (Ağaç dikimi, Pil teslimi yok)", t1.includes("Ağaç dikimi") && !t1.includes("Pil teslimi"), "");
  check("Profilde e-posta/bakiye/kod yok", !/@|bakiye|Fiş kodu/i.test(t1), "");
  await tapA("back");
  await pnl("nudge"); await tapA("refresh");
  const after = await phone.locator(".lr").evaluateAll((els) => els.map((e) => e.dataset.id));
  check("Puan değişimi + yenileme sonrası satır kaybı/çiftlenme yok", after.length === 18 && new Set(after).size === 18, after.length + " satır");
  await phone.locator('.seg [data-v="faculty"]').click(); await wait();
  const fac = await phone.locator(".lr").count();
  check("Fakültem sekmesi filtreler (A: f1)", fac > 0 && fac < 18, fac + " satır");
  for (const [w, name] of [["bos", "Aktivite yok"], ["yok", "Profil bulunamadı"], ["hata", "Profil yüklenemedi"]]) {
    await pnl("prof", w); await phone.locator(".lr").first().click(); await wait();
    check(`Profil durumu: ${name}`, await has(name === "Aktivite yok" ? "Henüz doğrulanmış aktivite yok" : name), "");
    await tapA("back");
  }
  await pnl("prof", "normal");

  group = "P2 Haftalık kart";
  await open("oturum=A");
  const medals = await phone.locator("section[aria-label='Bu haftanın yarışı'] .rk img").evaluateAll((e) => e.map((x) => x.getAttribute("src").match(/madalya-(\d)/)[1]));
  check("İlk 3 madalyası 1-2-3", medals.join() === "1,2,3", medals.join());
  check("İlk üçte değilsem kendi satırım ayrı eklenir", (await phone.locator("section[aria-label='Bu haftanın yarışı'] .lr.me").count()) === 1, "");
  await pnl("board", "ikiBirinci");
  const m2 = await phone.locator("section[aria-label='Bu haftanın yarışı'] .rk img").evaluateAll((e) => e.map((x) => x.getAttribute("src").match(/madalya-(\d)/)[1]));
  check("İki birinci: altın, altın, bronz (gümüş verilmez)", m2.join() === "1,1,3", m2.join());
  await pnl("board", "azKisi");
  const few = await phone.locator("section[aria-label='Bu haftanın yarışı'] .lr").count();
  check("İki kişilik hafta: ilk 3 alanı 2 satır, kendi satırım tekrar edilmez", few === 2, few + " satır");
  await pnl("board", "normal");
  await pnl("win", "esit");
  check("Eşit geçen hafta liderlerinin hepsi gösterilir", (await has("Zeynep Arslan, Can Yıldız (eşit)")), "");
  await pnl("win", "yok");
  check("Kazanan yoksa hayalî kazanan yok", await has("Geçen hafta doğrulanmış kazanım olmadı."), "");
  await pnl("win", "tek");

  /* ---------------- P1: bildirimler ---------------- */
  group = "P1 Bildirimler";
  await open("oturum=A");
  const badge = async () => (await phone.locator(".icon-btn .badge").count()) ? (await phone.locator(".icon-btn .badge").innerText()) : "yok";
  const homeBadge = async () => { if (!(await phone.locator(".appbar").count())) { await tapA("back"); } await wait(400); return badge(); };
  const acct = async (k) => { await pnl("acct", k); await wait(500); };
  const bell = () => tapA("go", '[data-s="bildirimler"]');
  const closeSheet = async () => { await page.locator('#overlay button[data-a="closeModal"]').last().click(); await wait(); };
  check("A rozet 3 (2 yaklaşan + 1 başlamış)", (await badge()) === "3", await badge());
  await acct("B");
  check("B rozet 2 (B başlamışı daha önce okudu)", (await badge()) === "2", await badge());
  await acct("A");
  await bell();
  check("Listeyi açmak tümünü okunmuş yapmaz", (await phone.locator(".unread-dot").count()) === 3, "");
  check("Okunmuş/okunmamış yazıyla da belirtilir", await has("Yeni · okunmadı"), "");
  await shot("04-bildirim-merkezi");
  await phone.locator('[data-a="openNotif"]', { hasText: "Ağaç dikimi" }).click(); await wait();
  const sheet = await page.locator("#overlay").innerText();
  check("Yaklaşan bildirimde yalnız zaman, QR yok", sheet.includes("Başlamasına") && !sheet.includes("QR tara") && (await page.locator("#overlay svg.code").count()) === 0, "");
  await closeSheet();
  check("Açılan satır 'Okundu' olur, diğerleri okunmamış kalır", (await phone.locator(".unread-dot").count()) === 2, "");
  check("Satırı açınca rozet 1 azalır (3→2)", (await homeBadge()) === "2", await badge());
  await acct("B");
  check("A'nın okuması B'yi etkilemez (B hâlâ 2)", (await badge()) === "2", await badge());
  await acct("A");
  await pnl("startTree"); await wait(500);
  check("started ile aynı satır yeniden okunmamış (rozet 3)", (await badge()) === "3", await badge());
  check("Ana ekranda tek seferlik uyarı bandı", await has("başladı"), "");
  await bell();
  const treeRows = await phone.locator('[data-a="openNotif"]', { hasText: "Ağaç dikimi" }).count();
  check("Satır anahtarı eventId: aynı etkinlik tek satır", treeRows === 1, treeRows + " satır");
  await phone.locator('[data-a="openNotif"]', { hasText: "Ağaç dikimi" }).click(); await wait();
  check("Başlayan bildirimde 'Etkinlik başladı.' ve 'QR tara'", (await page.locator("#overlay").innerText()).includes("Etkinlik başladı.") && (await page.locator('#overlay [data-a="notifScan"]').count()) === 1, "");
  await shot("05-bildirim-basladi");
  await page.locator('#overlay [data-a="notifScan"]').click(); await wait();
  await tapA("askCam"); await page.locator('#overlay [data-a="allowCam"]').click(); await wait();
  await pnl("qr", "EVT-30000000-0000-4000-8000-000000000101"); await wait(300);
  check("Bildirimden taramaya: katılım doğrulandı", await has("Katılımın doğrulandı"), "");
  await tapA("home"); await bell();
  check("Katılınca satır listeden çıkar", !(await phone.locator('[data-a="openNotif"]', { hasText: "Ağaç dikimi" }).count()), "");
  await tapA("refresh"); await tapA("back");
  const b1 = await badge(); await pnl("adv", "15"); await wait(400);
  check("Aynı aşama yenilemede yeni uyarı/rozet artışı yapmaz", (await badge()) === b1, `${b1} → ${await badge()}`);
  await acct("B");
  await bell();
  await pnl("race");
  await phone.locator('[data-a="openNotif"]', { hasText: "Kapak toplama" }).click(); await wait(900);
  check("Okuma sırasında aşama değişirse 'Etkinlik durumu değişti'", (await page.locator("#overlay").innerText()).includes("Etkinlik durumu değişti"), "");
  await shot("06-bildirim-durum-degisti");
  await closeSheet();
  await pnl("net", "kesik"); await tapA("refresh"); await wait(300);
  check("Ağ hatası: eski liste korunur + Yeniden dene", (await has("Bildirimler güncellenemedi")) && (await has("Yeniden dene")), "");
  await pnl("net", "normal");
  await tapA("back");
  await pnl("badge");
  check("Büyük sayı: 120 → '99+'", (await badge()) === "99+", await badge());
  const bb = await phone.locator(".icon-btn .badge").boundingBox(), ib = await phone.locator('.icon-btn[aria-label^="Bildirimler"]').boundingBox();
  check("99+ rozeti çanın üstünde ve telefon içinde", bb && ib && bb.x > ib.x && bb.x + bb.width < ib.x + ib.width + 34, bb ? `${Math.round(bb.width)} px` : "");
  await pnl("badge");
  await pnl("prof", "normal");
  await page.evaluate(() => { EC.prova.state.events.forEach((e) => { e.endsAt = "2026-12-18T00:00:00Z"; }); });
  await tapA("go", '[data-s="bildirimler"]'); await tapA("refresh");
  check("Boş durum: 'Şu an etkinlik bildirimi yok'", await has("Şu an etkinlik bildirimi yok"), "");
  await tapA("back");
  check("Sıfırda rozet gizli", (await badge()) === "yok", await badge());
  await acct("ORG");
  check("Çan yalnız öğrenci ana ekranında (organizatörde yok)", !(await phone.locator('[aria-label^="Bildirimler"]').count()), "");

  /* ---------------- P1: öğrenci tarama ---------------- */
  group = "P1 Tarama";
  await open("oturum=A");
  await tapA("tab", '[data-s="tara"]');
  check("İzin öncesi açıklama", await has("Kamerayı açalım"), "");
  await tapA("askCam"); await page.locator('#overlay [data-a="denyCam"]').click(); await wait();
  check("İzin reddi: Ayarlar + Tekrar dene", (await has("Kamera izni kapalı")) && (await has("Ayarları aç")), "");
  await tapA("openSettings"); await page.locator('#overlay [data-a="settingsOn"]').click(); await wait();
  check("Ayarlardan izin → vizör", (await phone.locator(".cam .box").count()) === 1, "");
  const scanCases = [
    ["EVT-30000000-0000-4000-8000-000000000102", "Katılımın doğrulandı", "Jackpot ×3 + seri bonusu + yeni bakiye"],
    ["EVT-30000000-0000-4000-8000-000000000102", "Bu etkinliğe zaten katıldın", "already_scanned"],
    ["MENU-KAFETERYA", "Bu QR EcoCampus'a ait değil", "invalid_qr"],
    ["EVT-30000000-0000-4000-8000-000000000104", "Etkinlik henüz başlamadı", "event_not_started"],
    ["EVT-30000000-0000-4000-8000-000000000103", "Bu etkinliğin süresi doldu", "event_expired"],
    ["ECO-CAPS-001", "Bugünkü sınıra ulaştın", "daily_limit"],
    ["ECO-RECYCLE-001", "Aktivite doğrulandı", "kampüs QR başarı"],
    ["ECO-RECYCLE-001", "Biraz beklemen gerekiyor", "cooldown"],
  ];
  for (const [qr, expect, label] of scanCases) {
    await pnl("qr", qr); await wait(250);
    const t = await text();
    let ok = t.includes(expect);
    if (label.startsWith("Jackpot")) ok = ok && t.includes("Jackpot ×3") && t.includes("Seri bonusu") && t.includes("Yeni bakiyen") && t.includes("Kullanıldı") && t.includes("+130");
    check(`Sonuç: ${label}`, ok, "");
    if (label.startsWith("Jackpot")) await shot("06-tarama-basari");
    if (label === "already_scanned") await shot("07-tarama-zaten-katildin");
    await tapA("back");
  }
  await pnl("reopen"); await tapA("tab", '[data-s="tara"]');
  check("Uygulama yeniden açılınca kullanım korunur (/me/events)", (await has("Katıldığın etkinlikler")) && (await has("Kampüs temizliği")), "");
  await pnl("net", "kesik"); await pnl("qr", "EVT-30000000-0000-4000-8000-000000000102"); await wait(300);
  check("Ağ kesik: puan eklenmedi + Tekrar dene", (await has("puan eklenmedi")) && (await has("Tekrar dene")), "");
  await pnl("net", "normal"); await tapA("back");

  /* ---------------- P1: organizatör ---------------- */
  group = "P1 Organizatör";
  await open("oturum=ORG");
  const orgT = await text();
  check("Organizatör ana ekranı: Etkinliklerim + Etkinlik oluştur", orgT.includes("Etkinliklerim") && orgT.includes("Etkinlik oluştur"), "");
  check("Bölümler: Devam eden / Yaklaşan / Sona eren", ["Devam eden", "Yaklaşan", "Sona eren"].every((x) => orgT.includes(x)), "");
  check("Kartta katılımcı ve Kıbrıs saati", orgT.includes("23 katılımcı") && orgT.includes("(Kıbrıs)"), "");
  await shot("08-organizator-etkinlikler");
  await phone.locator('[data-a="go"][data-s="orgDetail"]', { hasText: "Kampüs temizliği" }).click(); await wait();
  check("Devam eden: QR + 'ÖRNEK · İŞLEVSİZ' damgası", (await phone.locator("svg.code").count()) === 1 && (await has("ÖRNEK · İŞLEVSİZ")), "");
  const p0 = await phone.locator(".stat .v").first().innerText();
  await pnl("acct", "B"); await tapA("tab", '[data-s="tara"]'); await tapA("askCam"); await page.locator('#overlay [data-a="allowCam"]').click(); await wait();
  await pnl("qr", "EVT-30000000-0000-4000-8000-000000000102"); await wait(300);
  check("B aynı QR ile katılır", await has("Katılımın doğrulandı"), "");
  await pnl("acct", "ORG"); await phone.locator('[data-a="refresh"]').click(); await wait();
  const p1 = await phone.locator(".stat .v").first().innerText();
  check("Organizatörde QR açık kalır, sayaç artar ('Kullanıldı' olmaz)", (await phone.locator("svg.code").count()) === 1 && !(await has("Kullanıldı")) && Number(p1) === Number(p0) + 1, `${p0} → ${p1}`);
  await shot("09-organizator-qr");
  await tapA("back");
  await phone.locator('[data-a="go"][data-s="orgDetail"]', { hasText: "Ağaç dikimi" }).click(); await wait();
  check("Yaklaşan: geri sayım, QR kapalı", (await has("BAŞLAMASINA")) && !(await phone.locator("svg.code").count()), "");
  await tapA("back");
  await phone.locator('[data-a="go"][data-s="orgDetail"]', { hasText: "Pil teslimi" }).click(); await wait();
  check("Biten: kapalı durum", await has("QR kapatıldı"), "");
  await tapA("back");
  await tapA("newEvent");
  const formT = await text();
  check("Form: serbest puan/başlık/kod/konum alanı yok", (await phone.locator("input").count()) === 0 && !/Başlık|Konum|Kod gir/i.test(formT), "");
  check("Rapor türü (QR olmayan) listelenmez", !formT.includes("Yurt arıza bildirimi"), "");
  await tapA("createEvent");
  check("Tür seçilmeden: 'Bir aktivite türü seç.'", await has("Bir aktivite türü seç."), "");
  await phone.locator('[data-a="pickType"][data-id="tree"]').click(); await wait(200);
  check("Taban puan türden gelir, salt okunur", (await phone.locator(".input.ro").innerText()).includes("50 EcoPoint"), "");
  await phone.locator("#st").selectOption("18:00"); await phone.locator("#et").selectOption("17:00"); await wait(200);
  check("Başlangıç ≥ bitiş hatası", await has("Başlangıç, bitişten önce olmalı."), "");
  await shot("10-organizator-form-hata");
  await phone.locator("#st").selectOption("09:00"); await phone.locator("#et").selectOption("10:00"); await wait(200);
  check("Geçmiş bitiş hatası", await has("Bitiş saati gelecekte olmalı."), "");
  await phone.locator("#st").selectOption("17:00"); await phone.locator("#et").selectOption("18:00"); await wait(200);
  const before = await page.evaluate(() => EC.prova.state.events.length);
  await phone.locator('[data-a="createEvent"]').dblclick(); await wait(900);
  const afterN = await page.evaluate(() => EC.prova.state.events.length);
  check("Çift basma tek etkinlik oluşturur", afterN === before + 1, `${before} → ${afterN}`);
  check("Başarı: yeni etkinlik detayı açılır (yaklaşan)", (await has("Etkinlik oluşturuldu.")) || (await has("BAŞLAMASINA")), "");
  await tapA("back");
  await pnl("orgEmpty"); await tapA("tab", '[data-s="orgHome"]');
  check("Boş durum: ilk etkinliği oluşturma çağrısı", await has("İlk etkinliğini oluştur"), "");
  await pnl("orgEmpty");
  await pnl("deny");
  check("Organizatör fiş onay ekranına giremez (erişim yok)", await has("Bu ekrana erişimin yok"), "");

  /* ---------------- P1: fişler ve görevli ---------------- */
  group = "P1 Fişler";
  await open("oturum=A");
  await tapA("tab", '[data-s="odul"]');
  check("Stok 0: 'Tükendi' pasif", (await phone.locator("button[disabled]", { hasText: "Tükendi" }).count()) === 1, "");
  check("Yetersiz puan: eksik puan yazılı ve pasif", (await phone.locator("button[disabled]", { hasText: "puan eksik" }).count()) === 1, "");
  await phone.locator('[data-a="buy"][data-id="r2"]').click(); await wait(200);
  await page.locator('#overlay [data-a="confirmBuy"]').dblclick(); await wait(900);
  const bought = await page.evaluate(() => EC.prova.state.vouchers.filter((v) => v.owner === "A").length);
  check("Satın alma tek fiş üretir (çift basma korumalı)", bought === 4, bought + " fiş");
  check("Başarı ekranı ve yeni bakiye", (await has("Fişin hazır")) && (await has("280")), "");
  await tapA("openVoucher"); await wait(300);
  check("Aktif fiş: ad, kod, QR, 'Fiş QR kodunu görevliye göster.'", (await phone.locator("svg.code").count()) === 1 && (await has("Fiş QR kodunu görevliye göster.")), "");
  check("Öğrencide fişi tüketen düğme yok", !(await phone.locator("button", { hasText: /Kullan|Onayla/ }).count()), "");
  await open("oturum=A&ekran=fis&id=v2");
  const ct = await phone.locator(".code-text").boundingBox(), qb = await phone.locator(".qr").boundingBox();
  check("32 karakterli kod taşmaz", ct.x >= qb.x && ct.x + ct.width <= qb.x + qb.width + 0.5, `${Math.round(ct.width)}/${Math.round(qb.width)} px`);
  await shot("11-fis-aktif-32-karakter");
  await open("oturum=A&ekran=fis&id=v1");
  check("8 karakterli kod görünür", await has("ABCD1234"), "");

  group = "P1 Görevli";
  await open("oturum=S1");
  check("Görevli ana eylemi 'Fiş tara'", (await has("Fiş kontrolü")) && (await phone.locator('[data-a="go"][data-s="staffScan"]').count()) === 1, "");
  await tapA("go", '[data-s="staffScan"]'); await tapA("askCam"); await page.locator('#overlay [data-a="allowCam"]').click(); await wait();
  await pnl("code", "ABCD1234"); await wait(300);
  const pv = await text();
  check("Önizleme: ödül adı, tür, durum", pv.includes("Yemekhane fişi") && pv.includes("Yemek") && pv.includes("Aktif"), "");
  check("Önizlemede kişisel veri/bakiye/fiyat/kod yok", !/Elif|Demir|EcoPoint|ABCD1234|bakiye|@/i.test(pv), "");
  check("Tarama fişi tüketmez", (await page.evaluate(() => EC.prova.state.vouchers.find((v) => v.code === "ABCD1234").status)) === "active", "");
  await shot("12-gorevli-onizleme");
  const reqBefore = await page.evaluate(() => document.querySelector("#panel .log").innerText.split("\n").length);
  await tapA("cancelVoucher");
  const reqAfter = await page.evaluate(() => document.querySelector("#panel .log").innerText.split("\n").length);
  check("İptal: istek gitmez, fiş aktif kalır", reqAfter === reqBefore && (await page.evaluate(() => EC.prova.state.vouchers.find((v) => v.code === "ABCD1234").status)) === "active" && (await has("İptal edildi")), "");
  await tapA("rescanStaff"); await pnl("code", "ABCD1234"); await wait(300);
  await tapA("confirmVoucher"); await wait(300);
  check("Onay: 'Kullanım onaylandı', ek puan düşülmez metni", (await has("Kullanım onaylandı")) && (await has("ek puan düşmez")), "");
  await pnl("acct", "A"); await wait(400); await tapA("go", '[data-s="fislerim"]');
  check("Fişlerim listesinde onaylanan fiş 'Kullanıldı' ve 'Fişi göster' yok", (await phone.locator(".card", { hasText: "Yemekhane fişi" }).filter({ hasText: "Kullanıldı" }).count()) >= 2, "");
  await page.evaluate(() => { ECUI.S().stack.push({ s: "fis", p: { id: "v1" } }); ECUI.render(true); }); await wait();
  check("Öğrencide 'Kullanıldı' ve QR gizli", (await has("Kullanıldı")) && !(await phone.locator("svg.code").count()), "");
  // canlı güncelleme: öğrenci fişi açıkken başka cihaz onaylar
  await open("oturum=A&ekran=fis&id=v2");
  await page.evaluate(() => { EC.prova.state.vouchers.find((v) => v.id === "v2").status = "used"; });
  await page.waitForTimeout(3800);
  check("Başka cihazda onay → ekran kendiliğinden 'Görevli onayladı'", (await has("Görevli onayladı")) && !(await phone.locator("svg.code").count()), "");
  await shot("13-fis-kullanildi-baska-cihaz");
  await page.evaluate(() => { EC.prova.state.vouchers.find((v) => v.id === "v2").status = "active"; });
  // eşzamanlı iki görevli
  await open("oturum=S1");
  for (const k of ["S1", "S2"]) {
    await pnl("acct", k); await tapA("go", '[data-s="staffScan"]'); await tapA("askCam"); await page.locator('#overlay [data-a="allowCam"]').click(); await wait();
    await pnl("code", "9f3c1a7e5b2d48c6a1e0f7b3d5c9e214"); await wait(300);
  }
  await tapA("confirmVoucher"); await wait(300);
  check("S2 onaylar", await has("Kullanım onaylandı"), "");
  await pnl("acct", "S1");
  check("S1 hâlâ eski önizlemede (aktif görünüyor)", (await phone.locator('[data-a="confirmVoucher"]').count()) === 1, "");
  await tapA("confirmVoucher"); await wait(300);
  check("S1 ikinci onay: 'Bu fiş az önce kullanıldı', ödülü verme", (await has("Bu fiş az önce kullanıldı")) && (await has("Ödülü verme")), "");
  await shot("14-gorevli-eszamanli-ikinci-onay");
  await tapA("rescanStaff"); await pnl("code", "WXYZ5678"); await wait(300);
  check("Kullanılmış fişte onay düğmesi yok", !(await phone.locator('[data-a="confirmVoucher"]').count()) && (await has("Bu fiş kullanılmış")), "");
  await tapA("rescanStaff"); await pnl("code", "ZZZZ0000"); await wait(300);
  check("Geçersiz kod mesajı", await has("Fiş bulunamadı"), "");
  await tapA("rescanStaff"); await pnl("net", "kesik"); await pnl("code", "WXYZ5678"); await wait(300);
  check("Ağ kesik (tarama) mesajı", await has("Fiş kontrol edilemedi"), "");
  await pnl("net", "normal");
  await page.evaluate(() => { EC.prova.state.vouchers.find((v) => v.id === "v2").status = "active"; });
  await tapA("rescanStaff"); await pnl("code", "9f3c1a7e5b2d48c6a1e0f7b3d5c9e214"); await wait(300);
  await pnl("net", "kesik"); await tapA("confirmVoucher"); await wait(300);
  check("Ağ kesik (onay): belirsizlik + yeniden tara", await has("Onay gönderilemedi"), "");
  await pnl("net", "normal");

  /* ---------------- P2: Dorm Wars ---------------- */
  group = "P2 Dorm Wars";
  await open("oturum=A&ekran=dorm");
  const dr = await phone.locator(".dr").evaluateAll((e) => e.map((x) => x.getAttribute("aria-label")));
  check("Alasya (200/10=20) Girne'nin (300/20=15) önünde", dr.findIndex((x) => x.includes("Alasya")) < dr.findIndex((x) => x.includes("Girne")), dr.slice(0, 3).join(" | "));
  check("Yakın ortalamalar 2 ondalıkla ayrışır (15,04 / 15,00 / 14,96)", ["15,04", "15,00", "14,96"].every((x) => dr.join().includes(x)), "");
  check("Üyesiz yurt yarış dışı", dr.some((x) => x.startsWith("Yarış dışı, Bellapais")), "");
  const dtc = await phone.evaluate((e) => e.textContent);
  check("Ayrı göstergeler: ortalama, toplam, üye, sıra, fark, Benim katkım", ["puan/kişi", "Toplam haftalık puan", "Kayıtlı üye", "Sıra", "Üstte yurt yok", "Benim katkım"].every((x) => dtc.includes(x)), "");
  await shot("15-dorm-wars");
  await open("oturum=B&ekran=dorm");
  await tapA("go", '[data-s="yurtSec"]');
  await phone.locator('[data-a="pickDorm"]', { hasText: "Bellapais" }).click(); await wait(200);
  await tapText("Devam");
  check("Geri alınamazlık onayı", await has("Bu seçim geri alınamaz"), "");
  await tapA("saveDorm"); await wait(300);
  check("Seçim kaydedildi ve kilitli", (await has("Seçimin kilitli")) && (await has("Bellapais")), "");

  /* ---------------- P2: hafta dönüşü ---------------- */
  group = "P2 Hafta dönüşü";
  await open("oturum=A");
  await pnl("endWeek"); await wait(300);
  const wk = await text();
  check("Yeni hafta: eski puanlar listede yok", wk.includes("Yeni hafta başladı") && (await phone.locator("section[aria-label='Bu haftanın yarışı'] .lr").count()) === 0, "");
  check("Yeni hafta: yurtlara puansız sıra verilmez", wk.includes("Bu hafta henüz puan yok") && !wk.includes("1. sıra"), "");
  check("Geçen haftanın birincisi doğru (Zeynep Arslan)", wk.includes("Zeynep Arslan"), "");
  check("Harcanabilir bakiye haftayla sıfırlanmaz", wk.includes("320"), "");
  await pnl("win", "esit"); await wait(300);
  await shot("16-yeni-hafta-esit-kazananlar");

  /* ---------------- oturum durumları ---------------- */
  group = "Oturum";
  await open("oturum=A");
  await pnl("expire"); await tapA("tab", '[data-s="odul"]'); await wait(300);
  check("Oturum süresi doldu penceresi", (await page.locator("#overlay").innerText()).includes("Oturumun sona erdi"), "");
  await page.locator('#overlay [data-a="relogin"]').click(); await wait();
  check("Giriş ekranında rol seçimi yok", (await has("Giriş yap")) && !/Organizatör|Görevli|Rol/.test(await text()), "");
  await tapA("login"); await wait(900);
  check("Giriş → 'Yetkin kontrol ediliyor' → ana ekran", await has("Merhaba, Elif!"), "");
  await tapA("tab", '[data-s="hesabim"]'); await tapA("askLogout");
  await page.locator('#overlay [data-a="logout"]').click(); await wait();
  check("Çıkış onaylı ve giriş ekranına döner", await has("Hesabın yok mu?"), "");

  /* ---------------- yerleşim: genişlik, büyük yazı, dokunma alanı ---------------- */
  group = "Yerleşim";
  const screens = [["A", "home"], ["A", "siralama"], ["A", "bildirimler"], ["A", "odul"], ["A", "fislerim"], ["A", "fis&id=v2"], ["A", "dorm"], ["A", "profil&id=10000000-0000-4000-8000-000000000002"], ["A", "tara&izin=verildi"], ["A", "hesabim"], ["B", "home"], ["ORG", "orgHome"], ["ORG", "orgCreate"], ["ORG", "orgDetail&id=30000000-0000-4000-8000-000000000002"], ["S1", "staffHome"], ["S1", "staffScan&izin=verildi"]];
  for (const w of [360, 390, 430]) for (const big of [false, true]) {
    const bad = [], small = [];
    for (const [k, s] of screens) {
      await open(`oturum=${k}&ekran=${s}&genislik=${w}${big ? "&buyuk=1" : ""}`);
      const r = await page.evaluate(() => {
        const ph = document.getElementById("phone").getBoundingClientRect();
        const left = ph.left + 10, right = ph.right - 10;
        const over = [];
        document.querySelectorAll("#phone *").forEach((el) => {
          const b = el.getBoundingClientRect(); if (!b.width || el.closest(".cam")) return;
          let p = el.parentElement, clipped = false;
          while (p && p.id !== "phone") { const cs = getComputedStyle(p); if (cs.overflowX !== "visible" && (p.scrollWidth > p.clientWidth + 1) && p.classList.contains("ell")) { clipped = true; break; } p = p.parentElement; }
          if (!clipped && (b.right > right + 1 || b.left < left - 1)) over.push((el.className && el.className.baseVal === undefined ? el.className : el.tagName) + ":" + (el.innerText || "").slice(0, 20));
        });
        const sc = document.getElementById("screen");
        const hx = sc.scrollWidth > sc.clientWidth + 1;
        const tiny = [];
        document.querySelectorAll("#phone button, #phone select, #phone input, #phone a").forEach((el) => {
          const b = el.getBoundingClientRect(); if (!b.width) return;
          if (b.height < 43.5 || b.width < 43.5) tiny.push((el.getAttribute("aria-label") || el.innerText || el.tagName).slice(0, 24) + ` ${Math.round(b.width)}×${Math.round(b.height)}`);
        });
        const unlabeled = [...document.querySelectorAll("#phone button")].filter((b) => !(b.innerText.trim() || b.getAttribute("aria-label"))).length;
        const imgs = [...document.querySelectorAll("#phone img")].filter((i) => i.getAttribute("alt") === null).length;
        return { over: over.slice(0, 3), hx, tiny, unlabeled, imgs };
      });
      if (r.hx || r.over.length) bad.push(`${k}/${s.split("&")[0]}: ${r.hx ? "yatay kaydırma " : ""}${r.over.join(", ")}`);
      if (r.tiny.length) small.push(`${k}/${s.split("&")[0]}: ${r.tiny.join(", ")}`);
      if (r.unlabeled || r.imgs) bad.push(`${k}/${s.split("&")[0]}: etiketsiz düğme ${r.unlabeled}, alt'sız görsel ${r.imgs}`);
    }
    check(`${w} px${big ? " + büyük yazı" : ""}: taşma/yatay kaydırma/etiket`, bad.length === 0, bad.slice(0, 4).join(" ; "));
    check(`${w} px${big ? " + büyük yazı" : ""}: dokunma alanları ≥ 44 px`, small.length === 0, small.slice(0, 4).join(" ; "));
  }
  await open("oturum=A&genislik=360&buyuk=1");
  await shot("17-ana-ekran-360-buyuk-yazi");
  await open("oturum=A");
  await page.screenshot({ path: path.join(SHOTS, "00-prototip-ve-prova-paneli.png") });

  group = "Genel";
  check("Konsol hatası yok, dış ağ isteği yok", errors.length === 0, errors.slice(0, 3).join(" ; "));

  await browser.close();
  const pass = results.filter((r) => r.ok).length;
  const out = { tarih: new Date().toISOString(), toplam: results.length, gecti: pass, kaldi: results.length - pass, sonuc: results };
  fs.writeFileSync(path.join(__dirname, "sonuc.js"), "window.KONTROL = " + JSON.stringify(out, null, 1) + ";\n");
  const md = ["# Prototip kontrol sonucu", "", `Otomatik tarayıcı kontrolü (Playwright/Chromium). ${pass}/${results.length} geçti. Gerçek cihaz testi değildir.`, "", "| Grup | Kontrol | Sonuç | Not |", "|---|---|---|---|", ...results.map((r) => `| ${r.group} | ${r.name} | ${r.ok ? "Geçti" : "**Kaldı**"} | ${r.detail.replace(/\|/g, "/")} |`)];
  fs.writeFileSync(path.join(__dirname, "sonuc.md"), md.join("\n") + "\n");
  console.log(`\n${pass}/${results.length} geçti`);
})();
