# API Sözleşmesi (v0)

Base URL: `http://<host>:3000/api` · Auth: `Authorization: Bearer <jwt>` · JSON

> Bu dosya Alp/Deniz ile Ali arasındaki tek gerçek kaynak. Değişiklik → önce burayı güncelle.

## Auth (Alp)
| Metod | Yol | Body | Dönen |
|-------|-----|------|-------|
| POST | `/auth/register` | `{email, password, name}` | `{token, user}` |
| POST | `/auth/login` | `{email, password}` | `{token, user}` |
| GET | `/me` | – | `{user, balance}` |

## EcoPoint (Alp)
| Metod | Yol | Dönen |
|-------|-----|-------|
| GET | `/points/balance` | `{balance}` |
| GET | `/points/history?limit=20` | `[{id, delta, reason, createdAt}]` |
| GET | `/leaderboard?scope=faculty` | `[{rank, name, points}]` |

## Aktivite / QR (Deniz)
| Metod | Yol | Body | Dönen |
|-------|-----|------|-------|
| GET | `/activities` | – | `[{code, title, points}]` |
| POST | `/activities/scan` | `{qr: string}` | `{awarded, newBalance, activity}` veya `409 cooldown` |

## EcoCampus oyun özellikleri

Tüm yollar `/api` altında ve Bearer token gerektirir. Tarihler Kıbrıs gününe, saatler ISO 8601'e göre döner. ID alanları UUID'dir.

| Metot | Yol | Gövde | Yanıt |
|---|---|---|---|
| GET | `/progress` | — | `{earned,level,nextLevel,nextAt,streakDays,streakBonus,jackpot,dorm}` |
| GET | `/dorms` | — | `[{id,name,students,points,average,rank}]` |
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
| POST | `/vouchers/:id/use` | – | `{status:"used"}` |

## Hata formatı
`{ "error": "kod", "message": "okunur mesaj" }`

| HTTP | `error` | Nerede |
|------|---------|--------|
| 400 | `invalid_input`, `weak_password`, `register_failed` | register / scan |
| 401 | `unauthorized` | token yok/geçersiz (mobil → giriş ekranına dön) |
| 401 | `invalid_credentials` | login |
| 402 | `insufficient` | redeem: bakiye yetersiz |
| 404 | `invalid_qr`, `not_found` | scan / redeem / voucher use |
| 409 | `email_taken` | register |
| 409 | `cooldown`, `daily_limit` | scan |
| 409 | `out_of_stock` | redeem |
| 409 | `already_used` | voucher use |
| 400 | `invalid_input` | geçersiz gövde, puan veya UUID |
| 402 | `insufficient` | sponsor veya çekiliş bakiyesi yetersiz |
| 404 | `not_found` | yurt, hedef veya çekiliş bulunamadı |
| 409 | `dorm_locked`, `goal_limit`, `request_conflict` | yurt seçilmiş, hedef aşımı veya farklı içerikle tekrarlanan istek |
| 409 | `already_entered`, `lottery_closed` | tekrar katılım veya süre bitti |
| 409 | `duplicate_report` | aynı konum ve açıklamada bekleyen bildirim |
