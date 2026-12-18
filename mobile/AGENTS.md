# mobile/ — Expo (React Native + TypeScript)

Kök `AGENTS.md` geçerlidir. Sahip: **Alp** (Codex ile). Plan ve yapı: **`mobile/PLAN.md`** — önce onu oku.
İskelet hazır ve `USE_MOCKS=true` ile çalışıyor; yeni iş eklerken mevcut yapıyı koru.

## Kurallar
- Expo Go ile çalışmalı: **özel native modül / eject yok**. Sadece Expo SDK paketleri.
- TypeScript, fonksiyonel bileşenler + hooks. Navigasyon `expo-router` (`app/`); dosya adı = rota.
- Ekranlar **sadece `src/api/endpoints.ts` içindeki `api.*`** fonksiyonlarını çağırır; ekranda doğrudan `fetch` yok.
- API adresi ve `USE_MOCKS` **sadece `src/config.ts`**'de. Telefonda `localhost` çalışmaz, bilgisayarın yerel IP'si kullanılır.
- `src/api/types.ts` ↔ `docs/API.md` birebir. Backend (Deniz) değişirse ikisini birlikte güncelle.
- Token `expo-secure-store`'da. Puan hesabı istemcide yapılmaz, sunucudan gösterilir.
- UI metinleri Türkçe. Renk/boşluk `src/theme.ts`, ortak bileşenler `src/components/ui.tsx` (Ali'nin tasarımı `design/`).
- Her ekranda boş / yükleniyor / hata durumu olsun (demo sırasında çökmesin).
- Bitirmeden: `npx tsc --noEmit` temiz olmalı.

## Çalıştırma
`npm install && npx expo start` → telefonda Expo Go ile QR okut (aynı Wi-Fi).
