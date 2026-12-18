# Görev Dağılımı

**Her şey 15:15'e kadar bitmiş olacak (sunum dahil).** Sunum son 45 dakikaya bırakılmaz, paralel hazırlanır.

## Sahipler
| Alan | Sahip | Branch |
|------|-------|--------|
| Mobil uygulama (Expo, ekranlar, API bağlantısı) | **Alp** (Codex ile) | `mobile` |
| Backend: auth, puan, QR, fiş, DB, seed | **Deniz** | `backend` |
| UI/UX tasarım (renk, logo, ekran taslakları) + sunum görselleri | **Ali** | `design` |
| Test, içerik, sunum, demo | **Hepimiz** | `docs` |

## Zaman akışı (15:15 teslime göre geri sayım)
- **İlk 30 dk:** kurulum, `docs/API.md` onayı, Alp mobil iskeleti telefonda açar, EcoPoint alanları kararı.
- **→ 12:00:** Ali tasarım taslakları · Alp mobil ekranlar (mock) · Deniz backend.
- **12:00 – 13:30:** entegrasyon (Alp mock'tan gerçek API'ye).
- **13:30 – 14:00:** sunum slaytları + demo senaryosu (hepsi birlikte).
- **14:00:** feature freeze. Hata düzeltme + demo provası.
- **14:45:** son prova, telefon/Wi-Fi/IP kontrolü. **15:15 teslim.**

> Saatleri kendi başlangıç saatinize göre kaydırın.

## Önemli
- Mobil iskelet hazır ve mock veriyle çalışıyor; plan: `mobile/PLAN.md`. Alp ilk iş telefonda açıp doğrular.
- Ali kod yazmıyor: tasarımı (renk, font, logo, ekran taslağı) `design/`'a koyar, Alp `theme.ts`'e işler.
- Backend (Deniz) ve mobil (Alp) arasında tek bağ `docs/API.md`.

- [x] Oda bazında aylık sayaç farkı, toplu EcoPoint ve öğrenci ekranı.
- [ ] Gerçek yurt listeleri ve sayaç verilerini yetkili kaynaktan aktar.
