# 🌱 EcoCampus (çalışma adı)

Kampüs için gamify edilmiş sürdürülebilirlik uygulaması. Kullanıcı ekosisteme faydalı bir
aktivite yapar → **EcoPoint** kazanır → kampüs içi işletmelerde **indirim kuponu, yemek fişi,
çamaşırhane fişi** vb. ile harcar.

Hedef platform: **Android + iOS** · Teslim: **15:30**

## Takım

| Kişi | Alan | Klasör |
|------|------|--------|
| Ali  | Frontend (mobil uygulama) | `mobile/` |
| Alp  | Backend / sistem: auth, kullanıcı, EcoPoint ledger, veritabanı | `backend/` |
| Deniz | Backend / sistem: aktivite doğrulama (QR), ödül/kupon/partner, admin | `backend/` |
| _Boş_ | UI/UX tasarım, pitch/sunum, test/QA, içerik (bkz. `docs/TASKS.md`) | `design/`, `docs/` |

## Yapı

```
mobile/    Expo (React Native + TypeScript) uygulaması
backend/   API + veritabanı
design/    Figma linkleri, logo, ekran görüntüleri
docs/      Ürün, mimari, API sözleşmesi, görev listesi
```

## Çalışma kuralları (hackathon modu)

1. `main` her zaman çalışır durumda kalır. Doğrudan push yok, küçük PR aç.
2. Branch adı: `ali/<konu>`, `alp/<konu>`, `deniz/<konu>`.
3. **API sözleşmesi** `docs/API.md` dosyasıdır. Değişecekse önce orayı güncelle, sonra kodla.
   Ali sözleşmeye göre mock veriyle ilerler, backend hazır olunca gerçeğe bağlanır.
4. PR'ı 1 kişi bakıp merge etsin, uzun review yok. Çakışmayı azaltmak için herkes kendi klasöründe çalışır.
5. Saat 14:00 sonrası yeni özellik yok, sadece bug fix + demo hazırlığı.

Detaylar: [`docs/PRODUCT.md`](docs/PRODUCT.md) · [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) ·
[`docs/API.md`](docs/API.md) · [`docs/TASKS.md`](docs/TASKS.md)
