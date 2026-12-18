# Deniz'e not — Tur 2 için sunucu ihtiyaçları ve test verisi

Hazırlayan: Ali · Bu bir **öneri ve istek listesi**; `docs/API.md`'yi değiştirmedim. Sözleşme kararı senin ve Alp'in. Alan adları örnektir.

---

## 1. Deniz'e gönderilecek mesaj

> Selam Deniz, canlı test sonrası tasarım turunu `design/tur2/` altına koydum. Yeni ekranların çalışması için sunucu tarafında aşağıdakiler gerekiyor. Uygun gördüklerini önce `docs/API.md`'ye yazarsan Alp `types.ts`'i ona göre eşler.
>
> 1. **Roller:** `student`, `organizer`, `voucher_staff` (fiş görevlisi). Bir kişide birden fazla rol olabilir ama `organizer` tek başına fiş onaylayamaz. `GET /me` yanıtında `roles` alanı lazım; ekranlar menüyü buna göre gösterecek.
> 2. **Etkinlikler:** organizatör `POST /events {title, activityTypeCode, startsAt, endsAt}` ile oluşturur. Puan `activity_types`'tan gelir, istemci göndermez. Yanıtta `{id, qr, points, startsAt, endsAt, participants}`. Katılımcı sayısı için `GET /events/:id`, liste için `GET /events?mine=1`.
> 3. **Etkinlik taraması:** aynı QR'ı birçok öğrenci okutabilir. `(user_id, event_id)` benzersiz olmalı; ikinci okutmada puan yazılmaz. Hata kodu önerileri: `409 already_joined` (yanıtta `joinedAt` ve `awarded`), `409 event_expired` (`endsAt`), `409 event_not_started` (`startsAt`). Eski kampüs aktivitelerindeki bekleme süresi (`cooldown`) aynen kalsın. Öğrenci etkinliği tekrar açınca "Kullanıldı" görebilsin diye `GET /events/:id` yanıtında `myJoin: {joinedAt, awarded} | null` alanı olsun.
> 4. **Fiş onayı:** öğrencinin fişi tüketmesi kapatılsın (`POST /vouchers/:id/use` öğrenciye 403). Görevli için:
>    - `POST /staff/vouchers/lookup {qr}` → `{voucher:{id, rewardTitle, ownerDisplayName, code, status, purchasedAt, usedAt}}`. **Fişi tüketmez.**
>    - `POST /staff/vouchers/:id/confirm {requestId}` → `{status:"used", usedAt}`. Aynı `requestId` tekrar gelirse aynı başarılı yanıt dönsün (bağlantı kesintisinde "Tekrar dene" için). Başka bir istekle zaten kullanılmışsa `409 already_used` + `usedAt`. Yetkisizse `403 forbidden`.
>    - Öğrenci ekranı durumu sorgulayabilsin: `GET /vouchers/:id` → `{status, usedAt}`.
> 5. **Haftalık sıralama:** hafta Kıbrıs saatiyle (`Europe/Nicosia`) pazartesi 00.00'da başlar. Sadece doğrulanmış kazanımlar sayılır, harcamalar düşmez, cüzdan sıfırlanmaz. `GET /leaderboard?period=week` → `{weekStart, weekEnd, items:[{userId, rank, name, points}], me:{rank, points, tiedWith}}`. Eşit puan aynı sırayı alır (1, 2, 2, 4). Eşitlerin listedeki sırası her yenilemede aynı kalsın (ör. `userId`'ye göre). `userId` herkese açık, opak bir kimlik olabilir; e-posta olmasın.
> 6. **Üye profili:** `GET /users/:userId/profile` → `{userId, name, weekPoints, weekRank, recent:[{title, verifiedAt}]}` (en fazla 5, en yeni önce). E-posta, bakiye, harcama, fiş kodu ve konum dönmesin.
> 7. **Dorm Wars haftalık:** `GET /dorms?period=week` → `[{id, name, members, weekPoints, perCapita, rank}]`. `perCapita = weekPoints / members`. `members = 0` ise `rank: null`. Eşitler aynı sırayı paylaşır. Ayrıca `myContribution` (benim haftalık kazanımım) ve `previousWinnerId` (geçen haftanın birincisi) alanları gerekli.
>
> Test için aşağıdaki verileri hazırlayabilir misin? Şifreleri dosyaya yazma, testte yüz yüze verirsin.
> — Ali

## 2. Test verisi isteği

Hepsi sahte/demo veri olmalı; gerçek öğrenci adı ve e-postası kullanılmasın.

| # | Ne | Neden (test) |
|---|---|---|
| V1 | 2 öğrenci hesabı: **öğrenci A**, **öğrenci B** (ikisi aynı yurtta olmasın) | T2, T3 |
| V2 | 1 **organizatör** hesabı (fiş görevlisi yetkisi **yok**) | T2, T3-negatif |
| V3 | 1 **fiş görevlisi** hesabı | T3 |
| V4 | Test anında açık bir etkinlik (ör. "Kampüs Çöp Toplama Günü", 30 EcoPoint) + süresi dolmuş bir etkinlik | T2 |
| V5 | Öğrenci A için 1 aktif yemek fişi | T3 |
| V6 | Bu hafta için haftalık puanlar: 15 kişilik liste, **14. sırada iki kişi eşit puanla**. Eşitlerden biri öğrenci A olsun. Ayrıca 14. sıradakilerden biriyle **aynı adı taşıyan** ama farklı puanlı üçüncü bir kişi | T1 |
| V7 | Yurt X: **10 üye, haftalık toplam 200** · Yurt Y: **20 üye, haftalık toplam 300** · Yurt Z: **0 üye** | T4 |
| V8 | Öğrenci B, Yurt X üyesi ve fiş alabilecek kadar bakiyesi olsun | T4 |
| V9 | Geçen haftaya ait 1 kazanan yurt kaydı | rozet kontrolü |
| V10 | Hiç aktivitesi olmayan 1 öğrenci (sıralamada görünmez ama profili açılabilir) | P3 |

Test sabahı lazım olanlar: sunucu adresi (yerel IP), hangi hesabın hangi rolü taşıdığı listesi (şifresiz), verinin nasıl sıfırlanacağı.
