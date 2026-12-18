# EcoCampus mobil

Expo SDK 58, React Native, TypeScript ve Expo Router kullanılır. Komutları `mobile/` içinde çalıştır.

```bash
npm ci
npx expo start
```

Telefonu bilgisayarla aynı Wi-Fi ağına bağla ve Expo Go ile terminaldeki QR kodunu okut. Web için `npm run web` kullan.

## Demo

Uygulama örnek hesapla açılır. **Eco Jackpot → QR kodunu tara → Demo QR okut → Ödüllere git → Fiş al** yolunu izle. Satın almayı onayladığında fişin QR kodu açılır. Fişlerim ekranından aktif fişlerini tekrar gösterebilirsin.

- Kamera ile örnek tarama için içeriği tam olarak `eco:seat` olan QR kodu Last Seat Hero görevini doğrular. Kod biçimi yalnızca demo içindir.
- Her görev günde bir kere puan verir. Jackpot görevi üç kat puan verir. Örnek hesapta altı günlük seriyle başlarsın. Yedinci günün ilk görevine ayrıca 50 puan eklenir.
- Görevler, yerler, puan tarifesi, seviye eşikleri ve yurt verileri örnektir. Oda doluluğu veya yönetim sistemi bağlantısı yoktur.
- Profil simgesinden çıkış yapıp kayıt ekranını deneyebilirsin. Demo şifre istemez. Uygulamayı yeniden yükleyince tüm örnek hesaplar ve işlemler sıfırlanır.

## Gerçek API

[API sözleşmesi](../docs/API.md) için [config.ts](src/config.ts) içinde `USE_MOCKS = false` yap ve `API_URL` değerine sunucunun yerel ağ adresini yaz. Mobilde token SecureStore'da, web'de yalnızca bellekte tutulur. Gerçek modda oturum açma zorunludur ve sunucunun döndürdüğü puanlar gösterilir. Sözleşmede henüz bulunmayan görev detayları, seri, seviye, Jackpot ve yurt verileri gizlenir.

## Kontroller

```bash
npx tsc --noEmit
npx expo install --check
npx expo export --platform all
```

Paket çıktıları `dist/` içine yazılır. Gerçek kamera ve yerel sunucu bağlantısı için ayrıca cihaz testi gerekir.
