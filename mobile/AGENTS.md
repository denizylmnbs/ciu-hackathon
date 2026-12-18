# mobile/ — Expo (React Native + TypeScript)

Kök `AGENTS.md` geçerlidir. Sahip: **Ali** (kodlamaya yeni): kodu **basit, küçük dosyalı, Türkçe yorumlu** tut,
karmaşık soyutlama kullanma, yaptığın değişikliği kısaca açıkla.

## Kurallar
- Expo Go ile çalışmalı: **özel native modül / eject yok**. Sadece Expo SDK paketleri (`expo-camera`, `expo-secure-store` vb.).
- Dil: TypeScript, fonksiyonel bileşenler + hooks. Navigasyon: `expo-router`.
- API adresi **tek yerde**: `config.ts` (`API_URL`). Örn. `http://<bilgisayar-IP>:3000/api`. Başka yere sabit IP yazma.
- Backend hazır değilse `docs/API.md` şemasına birebir uyan **mock** kullan; mock'u tek dosyada (`mocks/`) tut, sonra gerçeğe geçmek kolay olsun.
- Token'ı `expo-secure-store`'da sakla. Puan hesabını istemcide yapma, sunucudan göster.
- UI metinleri Türkçe. Tasarım kararları `design/` ile uyumlu; renkler/boşluklar `theme.ts`'de merkezi.
- Her ekran için boş / yükleniyor / hata durumunu düşün (demo sırasında çökmesin).

## Ekranlar
Giriş/Kayıt · Ana (bakiye + geçmiş) · QR Tara · Fiş Kataloğu · Fişlerim · Profil/Liderlik.

## Çalıştırma
`npx expo start` → telefonda Expo Go ile QR okut (aynı Wi-Fi).
