# Görev Dağılımı

Saat dilimi: **15:30 teslim**. Çalışma sırasını kendi saatinize göre güncelleyin.

## Sahipler
| Alan | Sahip | Çıktı |
|------|-------|-------|
| Mobil uygulama (ekranlar, navigasyon, QR tarayıcı) | **Ali** | `mobile/` |
| Auth, kullanıcı, EcoPoint ledger, DB, deploy/hosting | **Alp** | `backend/` |
| Aktivite/QR doğrulama, ödül & kupon, işletme paneli, seed veri | **Deniz** | `backend/` |
| UI/UX tasarım (renk, logo, ekran taslakları) | ❓ ata | `design/` |
| Pitch / demo senaryosu / sunum | ❓ ata | `docs/` |
| QA, demo cihazı hazırlığı, QR çıktıları | ❓ ata | – |
| İçerik: aktivite listesi, puanlar, sahte partner/ödül verisi | ❓ ata | `docs/PRODUCT.md` |

## Akış
1. **İlk 30 dk:** stack kararı, `docs/API.md` onayı, repo/branch kurulumu, kağıttaki aktivite listesini `PRODUCT.md`'ye aktar.
2. **Paralel:** Ali mock veriyle ekranları yapar · Alp auth+puan · Deniz QR+ödül.
3. **Entegrasyon:** Ali mock'tan gerçek API'ye geçer.
4. **Son 1 saat:** feature freeze, hata düzeltme, demo provası.

## Bağımlılıklar
- Ali → API.md (mock için)
- Deniz → Alp'in `users` ve `point_ledger` tablosu (ilk 1 saatte hazır olmalı)
