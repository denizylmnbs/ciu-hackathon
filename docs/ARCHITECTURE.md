# Mimari

## Karar: Tek kod tabanı (Expo / React Native + TypeScript)
Native (Swift + Kotlin) 3 kişi ve birkaç saat için uygun değil: iki ayrı uygulama, iki kat iş.
Tek kodla Android + iOS çıkarmak şart.

| Seçenek | Artı | Eksi | Karar |
|---------|------|------|-------|
| **Expo (React Native)** | Telefonda Expo Go ile anında test, kamera/QR hazır, backend ile aynı dil (TS) | Çok ağır native modül gerekirse zorlanır | ✅ Seçildi |
| Flutter | İyi performans, güzel UI | Dart öğrenme maliyeti, backend ile tip paylaşımı yok | Ali Flutter biliyorsa alternatif |
| Native | En iyi performans | 2 kod tabanı | ❌ |

> Ali Flutter'a çok daha hakimse karar değişebilir, ama bunu **bugün ilk 15 dakikada** netleştirin.

## Backend
- **Node.js + TypeScript (Fastify veya Express) + SQLite.** Kurulum gerektirmez, tek dosya DB.
- **Hosting lokal:** API bilgisayarda `0.0.0.0:3000` üzerinde çalışır. Telefonlar ve bilgisayar
  **aynı Wi-Fi'da** olur, mobil uygulama `http://<bilgisayar-IP>:3000/api` adresine bağlanır.
  IP'yi `.env` / app config'den değiştirilebilir yap. Sorun çıkarsa telefonun hotspot'una bağlanın.
- JWT ile auth. Puan işlemleri **sadece sunucuda** yapılır (istemciye güvenme).

## Veri modeli (taslak)

```
users            id, email, name, faculty, created_at
activity_types   id, code, title, points, cooldown_sec, daily_limit
qr_codes         id, activity_type_id, location, secret, is_active
point_ledger     id, user_id, delta, reason, ref_id, created_at   -- bakiye = SUM(delta)
rewards          id, title, type(yemek|camasirhane|...), cost, stock, is_active
vouchers         id, user_id, reward_id, code, status(active|used), created_at, used_at
```

## Kötüye kullanım önlemi (kısa)
- QR başına kullanıcı bazlı cooldown + günlük limit (`activity_types`).
- QR içeriği sabit değil, imzalı/dönen token olabilir (zaman kalırsa).
- Fiş kodu tek kullanımlık; kullanıcı uygulamada "Kullanıldı" işaretler (işletme entegrasyonu yok).
