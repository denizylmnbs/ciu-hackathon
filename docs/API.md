# API Sözleşmesi (v1)

Base URL: `http://<host>:3000/api` · Auth: `Authorization: Bearer <jwt>` · JSON

> Bu dosya Alp/Deniz ile Ali arasındaki tek gerçek kaynak. Değişiklik → önce burayı güncelle.

## Auth (Alp)
| Metod | Yol | Body | Dönen |
|-------|-----|------|-------|
| POST | `/auth/register` | `{email, password, name}` | `{token, user}` |
| POST | `/auth/login` | `{email, password}` | `{token, user}` |
| GET | `/me` | – | `{user:{id,email,name,role,publicId}, balance}` |

## EcoPoint (Alp)
| Metod | Yol | Dönen |
|-------|-----|-------|
| GET | `/points/balance` | `{balance}` |
| GET | `/points/history?limit=20` | `[{id, delta, reason, createdAt}]` |
| GET | `/leaderboard?scope=global\|faculty` | Haftalık: `[{publicId, name, points, rank, gap}]` |

## Aktivite / QR (Deniz)
| Metod | Yol | Body | Dönen |
|-------|-----|------|-------|
| GET | `/activities` | – | `[{code, title, points, verification}]` |
| POST | `/activities/scan` | `{qr: string}` | `{awarded, newBalance, activity, multiplier, bonus}`; etkinlik QR'ında ayrıca `eventId, used:true` |

## EcoCampus oyun özellikleri

Tüm yollar `/api` altında ve Bearer token gerektirir. Tarihler Kıbrıs gününe, saatler ISO 8601'e göre döner. ID alanları UUID'dir.

| Metot | Yol | Gövde | Yanıt |
|---|---|---|---|
| GET | `/progress` | — | `{earned,level,nextLevel,nextAt,streakDays,streakBonus,jackpot,dorm}` |
| GET | `/dorms` | — | Haftalık: `[{id,name,students,points,average,rank,gap}]` |
| PUT | `/me/dorm` | `{dormId}` | `{dormId}` |
| POST | `/reports` | `{location,description}` | `{id,location,description,status,createdAt}` |
| GET | `/reports` | — | Kullanıcının son 50 bildirimi, aynı alanlar |
| GET | `/sponsors` | — | `[{id,title,target,raised}]` |
| POST | `/sponsors/:id/contribute` | `{points,requestId}` | `{raised,newBalance}` |
| GET | `/lotteries` | — | `[{id,title,cost,closesAt,entered,status,won}]` |
| POST | `/lotteries/:id/enter` | — | `{entered:true,newBalance}` |

- `/activities` ayrıca `verification` (`qr` veya `report`) döndürür. `points` taban puandır. Tarama sonucunda `awarded` toplam kazanım, `multiplier` 1 veya 3, `bonus` seri bonusudur.
- `earned` ömür boyu kazanım. `nextAt` bir sonraki seviye için toplam puan eşiği. Diamond'da sonraki seviye ve eşik null. `jackpot` günün QR aktivitesi (`{date,code,title,multiplier:3}` veya null). `dorm` seçilen yurt ID'si veya null. Yurt bir defa seçilir. Kayıtsız yurtların sırası null.
- Bildirimde konum 1–120, açıklama 1–500 karakter. Durum `pending`, `approved` veya `rejected`. Puan onayda işlenir.
- Her katkı için yeni bir UUID `requestId` üret. Ağ hatası sonrası aynı isteği aynı UUID ile tekrarla. Puan pozitif tam sayıdır ve hedefte kalan miktarı aşamaz.
- Çekilişe kişi başı tek katılım. Durum `open` veya `closed`. Süre dolduktan sonraki ilk listeleme sonucu kesinleştirir. `won` yalnızca kazanan için true.

## Fişler (Deniz)
| Metod | Yol | Body | Dönen |
|-------|-----|------|-------|
| GET | `/rewards` | – | `[{id, title, type, cost, stock}]` |
| POST | `/rewards/:id/redeem` | – | `{voucher:{id, code}, newBalance}` veya `402 insufficient` |
| GET | `/vouchers` | – | `[{id, reward, code, status}]` |
| POST | `/vouchers/:id/use` | – | v1'de kapalı: her zaman `403 forbidden` (fişi görevli onaylar) |

## v1: roller, etkinlikler, haftalık yarış, fiş onayı

Roller: `student` (varsayılan, kayıt olan herkes), `organizer`, `staff`. Rol `GET /me` → `user.role` alanında döner;
mobil kök ekranı buna göre seçer. Rol sadece operatör komutuyla verilir: `npm run op -- role <e-posta> <rol>`.
`publicId` herkese açık opak kimliktir; sıralama satırları ve profil bununla eşlenir (e-posta/UUID gösterilmez).

| Metot | Yol | Kim | Gövde | Yanıt |
|---|---|---|---|---|
| GET | `/competition?scope=global\|faculty` | herkes | — | `{weekEndsAt, top:[≤3 satır], me:satır\|null, dorm:yurt\|null, contribution, previousWinners:{people:[publicId], dorms:[id]}}` |
| GET | `/profiles/:publicId` | herkes | — | `{name, points, activities:[{title, createdAt}]}` (haftalık puan, son 5 doğrulanmış aktivite) |
| POST | `/events` | organizer | `{activityCode, startsAt, endsAt}` | etkinlik |
| GET | `/events` | organizer | — | Kendi etkinlikleri, en yeni önce `[etkinlik]` |
| GET | `/events/:id` | organizer | — | etkinlik (başkasınınki `404`) |
| GET | `/me/events` | öğrenci | — | `[{eventId, used:true, title}]` |
| GET | `/me/notifications` | öğrenci | — | `{unreadCount, items:[{eventId,title,startsAt,endsAt,phase,message,read}]}` |
| PUT | `/me/notifications/:eventId/read` | öğrenci | `{phase}` | `{read:true}`; aşama değiştiyse `409 phase_changed`, listede yoksa `404` |
| POST | `/vouchers/preview` | staff | `{code}` | `{reward:{title,type}, status}` — fişi tüketmez |
| POST | `/vouchers/confirm` | staff | `{code}` | `{status:"used"}`; zaten kullanıldıysa `409 already_used` |

- **Etkinlik** = `{id, activityCode, title, qr, startsAt, endsAt, participants}`. `qr` = `EVT-<id>`; öğrenci bunu `/activities/scan` ile okutur.
  Puan ve başlık `activity_types`'tan gelir (sadece `verification="qr"` türleri). Kural: başlangıç < bitiş ve bitiş > şimdi.
- Etkinlik taraması öğrenci başına bir kez: tekrar `409 already_scanned`, başlamadan `409 event_not_started`, bittiyse `409 event_expired`.
  Etkinlik puanı aktivitenin günlük limitine takılmaz; Jackpot ×3 sadece kampüs QR'larında. Seri (streak) etkinlikleri de sayar.
- **Bildirimler**: bitmemiş ve öğrencinin katılmadığı her etkinlik listelenir. `phase` = `upcoming` (başlamadı) / `started`. Okundu bilgisi öğrenci + `phase` başına; listeyi açmak okundu yapmaz. Öğrenci olmayan için `{unreadCount:0, items:[]}`.
- **Hafta**: Pazartesi 00:00 `Asia/Nicosia`. Haftalık puan = o hafta doğrulanan kazanımlar (scan, report, event, seri bonusu); harcama düşürmez. Sadece öğrenciler sıralanır.
- **Sıralama satırı** = `{publicId, name, points, rank, gap}`. Sıralar benzersizdir (1, 2, 3, 4): eşit puanda **o puana bu hafta önce ulaşan** üstte, sonra `publicId`. `gap` = hemen üstteki satırın puanına fark (eşitse 0), lider için `null`. Madalyalar `rank` 1-2-3'e göre.
  `scope=faculty` kullanıcının fakültesi; fakültesi yoksa genel liste döner.
- **Dorm Wars** haftalıktır: `points` haftalık toplam, `students` kayıtlı öğrenci, `average` = points/students (2 ondalık), `gap` hemen üstteki yurdun ortalamasına fark. Sıra benzersiz: eşit ortalamada haftalık toplamı yüksek olan, sonra ada göre. Üyesiz yurtta `average/rank/gap = null`.
  `competition.contribution` = kullanıcının bu haftaki puanı (yurdu yoksa 0). `previousWinners` geçen haftanın 1.'si (tek kişi / tek yurt; puanı 0 ise boş).
- **Fişler**: yeni kodlar 32 karakter (büyük harf hex); eski 8 karakterli kodlar geçerli. Görevli kodu büyük/küçük harf duyarsız girebilir. Kendi fişini önizleyemez/onaylayamaz (`403`).
- **Yetki**: rol uymayan istek `403 forbidden` (ör. öğrenci `/events`, görevli `/rewards/:id/redeem`, organizatör `/activities/scan`). Fiş alma ve yurt seçme sadece öğrenci.

## Hata formatı
`{ "error": "kod", "message": "okunur mesaj" }`

| HTTP | `error` | Nerede |
|------|---------|--------|
| 400 | `invalid_input`, `weak_password`, `register_failed` | register / scan |
| 401 | `unauthorized` | token yok/geçersiz (mobil → giriş ekranına dön) |
| 401 | `invalid_credentials` | login |
| 402 | `insufficient` | redeem: bakiye yetersiz |
| 404 | `invalid_qr`, `not_found` | scan / redeem / profil / etkinlik / fiş |
| 409 | `email_taken` | register |
| 409 | `cooldown`, `daily_limit` | scan |
| 409 | `out_of_stock` | redeem |
| 403 | `forbidden` | rol yetkisi yok (v1) |
| 409 | `already_used` | voucher confirm |
| 409 | `already_scanned`, `event_not_started`, `event_expired` | etkinlik QR'ı |
| 409 | `phase_changed` | bildirim okundu |
| 400 | `invalid_input` | geçersiz gövde, puan veya UUID |
| 402 | `insufficient` | sponsor veya çekiliş bakiyesi yetersiz |
| 404 | `not_found` | yurt, hedef veya çekiliş bulunamadı |
| 409 | `dorm_locked`, `goal_limit`, `request_conflict` | yurt seçilmiş, hedef aşımı veya farklı içerikle tekrarlanan istek |
| 409 | `already_entered`, `lottery_closed` | tekrar katılım veya süre bitti |
| 409 | `duplicate_report` | aynı konum ve açıklamada bekleyen bildirim |

## Oda elektriği
GET /me/energy (Bearer) → {room: null | {dorm: string, number: string, month: string (YYYY-MM-DD), start: number, end: number, used: number, threshold: number, residents: number, points: number, awarded: number}}. Son kapanan kayıt, kWh. Oda ve sayaç verileri sadece yetkili SQL aktarımıyla girilir. Puan otomatik işlenir.
