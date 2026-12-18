# EcoCampus mobil (Alp)

Expo, React Native ve TypeScript. Çalışma sırası ile doğrulama sonuçları [HEDEFLER.md](HEDEFLER.md) dosyasında.

```bash
npm ci
npm test
npx tsc --noEmit
npx expo start
```

Expo Go ile bilgisayarla aynı Wi-Fi'daki telefonda Expo QR kodunu okut.

## Demo modu

API adresi boşken uygulama demo verisiyle açılır. Giriş yaptıktan sonra QR sekmesinde demo kodunu gir veya aynı metni içeren bir QR okut.

- `ECO-RECYCLE-001` — plastik şişe teslimi
- `ECO-CLEANUP-001` — saatlik çöp toplama

Bakiyeyi ve hareketi ana ekranda kontrol et. Fişler sekmesinden fiş al, Fişlerim'de QR'ını göster ve kullanıldı olarak işaretle. Demo işlemleri bellekte tutulur.

## Gerçek API

`.env.example` dosyasını `.env` olarak kopyala ve `EXPO_PUBLIC_API_URL` değerine Deniz'in paylaştığı adresi yaz. Örnek adres `http://192.168.1.23:3000/api`. Expo'yu yeniden başlat ve backend'in verdiği gerçek demo QR'larını kullan. Bu ayar herkese açık sunucu adresidir. Mobil uygulamaya sunucu anahtarı koyma.

Android ve iOS JavaScript paketini kontrol etmek için `npx expo export --platform android --platform ios` çalıştır. Fiziksel kamerayı ayrıca Expo Go'da dene.
