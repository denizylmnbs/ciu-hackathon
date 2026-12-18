# Mimari

## Karar: Tek kod tabanı (Expo / React Native + TypeScript)
Native (Swift + Kotlin) 3 kişi ve birkaç saat için uygun değil: iki ayrı uygulama, iki kat iş.
Tek kodla Android + iOS çıkarmak şart.

| Seçenek | Artı | Eksi | Karar |
|---------|------|------|-------|
| **Expo (React Native)** | Telefonda Expo Go ile anında test, kamera/QR hazır, backend ile aynı dil (TS) | Çok ağır native modül gerekirse zorlanır | ✅ Seçildi |
| Flutter | İyi performans, güzel UI | Dart öğrenme maliyeti, backend ile tip paylaşımı yok | Elendi |
| Native | En iyi performans | 2 kod tabanı | ❌ |

> Karar kesin: Expo / React Native. Mobil iskelet `mobile/` altında hazır (`mobile/PLAN.md`).

## Backend
- **Node.js + TypeScript + Fastify + Supabase (Postgres + Auth).** Fastify ince REST katmanı (`docs/API.md` sözleşmesi aynı kalır);
  veri ve kullanıcılar Supabase'de, atomik iş mantığı (QR okutma, fiş alma) Postgres fonksiyonlarında. Detay: `backend/PLAN.md`.
- **Hosting lokal (Fastify):** API bilgisayarda `0.0.0.0:3000` üzerinde çalışır. Telefonlar ve bilgisayar
  **aynı Wi-Fi'da** olur, mobil uygulama `http://<bilgisayar-IP>:3000/api` adresine bağlanır.
  IP'yi `.env` / app config'den değiştirilebilir yap. Sorun çıkarsa telefonun hotspot'una bağlanın.
- Supabase Auth (JWT). Puan işlemleri **sadece sunucuda** yapılır (istemciye güvenme).

## Veri modeli (Postgres; gerçek şema: `backend/supabase/migrations/0001_init.sql`)

```
profiles         id (= auth.users.id), email, name, faculty, created_at
activity_types   id, code, title, points, cooldown_sec, daily_limit
qr_codes         id, activity_type_id, location, secret, is_active
point_ledger     id, user_id, delta, kind(scan|redeem|bonus), reason, ref_id, created_at   -- bakiye = SUM(delta)
rewards          id, title, type(yemek|camasirhane|...), cost, stock, is_active
vouchers         id, user_id, reward_id, code, status(active|used), created_at, used_at
```

## Kötüye kullanım önlemi (kısa)
- QR başına kullanıcı bazlı cooldown + günlük limit (`activity_types`).
- QR içeriği sabit değil, imzalı/dönen token olabilir (zaman kalırsa).
- Fiş kodu tek kullanımlık; kullanıcı uygulamada "Kullanıldı" işaretler (işletme entegrasyonu yok).

### Oda elektriği
0008_room_energy.sql sonrası yetkili aktarım, ayın ilk günüyle birlikte doğrulanmış öğrenci listesini ve kümülatif kWh değerlerini tek işlemde kaydeder. Örnek parametreli SQL çağrısı

    select public.close_room_month($1::uuid, '204', date '2026-11-01', $2::uuid[], 1240, 1312, 100, 50);

$1 yurt kimliği, $2 odanın tam öğrenci listesidir. Öğrencilerin profilindeki yurt eşleşmelidir. Aynı ay bir öğrenci yalnızca bir odada bulunabilir. Tekrarlı aktarım reddedilir. Puanlar point_ledger tablosuna bonus olarak yazılır. Otomatik sayaç bağlantısı yoktur.
