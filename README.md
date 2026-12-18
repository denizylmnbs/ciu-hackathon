# 🌱 EcoCampus (çalışma adı)

Kampüs için gamify edilmiş sürdürülebilirlik uygulaması. Kullanıcı ekosisteme faydalı bir
aktivite yapar → **EcoPoint** kazanır → kampüs içi işletmelerde **indirim kuponu, yemek fişi,
çamaşırhane fişi** vb. ile harcar.

Hedef platform: **Android + iOS** · Teslim: **15:15** (sunum dahil her şey bitmiş olacak)

## Takım

| Kişi | Sorumluluk |
|------|-----------|
| Ali | Frontend (mobil uygulama) + **UI/UX tasarım** |
| Alp | Backend / sistem (ağırlık: auth, kullanıcı, EcoPoint ledger, DB) |
| Deniz | Backend / sistem (ağırlık: aktivite/QR doğrulama, ödül & fiş) |
| Hepimiz | Test, içerik, **sunum/presentation**, demo |

## Yapı

```
mobile/    Expo (React Native + TypeScript) uygulaması
backend/   API + veritabanı
design/    Figma linkleri, logo, ekran görüntüleri
docs/      Ürün, mimari, API sözleşmesi, görev listesi
```

## Çalışma kuralları (hackathon modu)

1. `main` her zaman çalışır durumda kalır, sadece alan branch'lerinden PR ile güncellenir.
2. Her alanın kendi branch'i var: `mobile`, `backend`, `design`, `docs`. Kendi alanında o branch'e çalış;
   Alp ve Deniz aynı `backend` branch'ini kullanır, ayrı modüllerde çalışıp sık `git pull --rebase` yapın.
3. Alan branch'i hazır olunca `main`'e PR aç (kısa review, uzatma).
4. **API sözleşmesi** `docs/API.md` dosyasıdır. Değişecekse önce orayı güncelle, sonra kodla.
   Ali sözleşmeye göre mock veriyle ilerler, backend hazır olunca gerçeğe bağlanır.
5. PR'ı 1 kişi bakıp merge etsin, uzun review yok. Çakışmayı azaltmak için herkes kendi klasöründe çalışır.
6. Saat 14:00 sonrası yeni özellik yok, sadece bug fix + sunum.

AI ajanları için kurallar: [`AGENTS.md`](AGENTS.md) (Claude Code için `CLAUDE.md` aynısını içe aktarır).

Detaylar: [`docs/PRODUCT.md`](docs/PRODUCT.md) · [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) ·
[`docs/API.md`](docs/API.md) · [`docs/TASKS.md`](docs/TASKS.md)
