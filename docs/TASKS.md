# Görev Dağılımı

**Her şey 15:15'e kadar bitmiş olacak (sunum dahil).** Sunum son 45 dakikaya bırakılmaz, paralel hazırlanır.

## Sahipler
| Alan | Sahip | Branch |
|------|-------|--------|
| Mobil uygulama + **UI/UX tasarım** | **Ali** | `mobile`, `design` |
| Auth, kullanıcı, EcoPoint ledger, DB | **Alp** (ağırlık) | `backend` |
| Aktivite/QR doğrulama, fiş & ödül, seed veri | **Deniz** (ağırlık) | `backend` |
| Test, içerik, sunum, demo | **Hepimiz** | `docs` |

## Zaman akışı (15:15 teslime göre geri sayım)
- **İlk 30 dk:** kurulum, `docs/API.md` onayı, Ali Expo'yu kurar ve telefonda açar, EcoPoint alanları kararı.
- **→ 12:00:** Ali ekran taslakları + mock'la ekranlar · Alp auth+puan · Deniz QR+fiş.
- **12:00 – 13:30:** entegrasyon (Ali mock'tan gerçek API'ye).
- **13:30 – 14:00:** sunum slaytları + demo senaryosu (hepsi birlikte).
- **14:00:** feature freeze. Hata düzeltme + demo provası.
- **14:45:** son prova, telefon/Wi-Fi/IP kontrolü. **15:15 teslim.**

> Saatleri kendi başlangıç saatinize göre kaydırın.

## Önemli
- Ali Expo'yu ilk kez kullanıyor: `mobile/README.md`'deki adımlar tek tek yazıldı, takılırsa Alp/Deniz yardım eder.
- Backend ve Ali arasında tek bağ `docs/API.md`.
