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

## Fişler (Deniz)
| Metod | Yol | Body | Dönen |
|-------|-----|------|-------|
| GET | `/rewards` | – | `[{id, title, type, cost, stock}]` |
| POST | `/rewards/:id/redeem` | – | `{voucher:{id, code}, newBalance}` veya `402 insufficient` |
| GET | `/vouchers` | – | `[{id, reward, code, status}]` |
| POST | `/vouchers/:id/use` | – | `{status:"used"}` |

## Hata formatı
`{ "error": "kod", "message": "okunur mesaj" }`
