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

Demo için `mobile/src/config.ts` içinde `USE_MOCKS = true` ayarla ve Expo’yu yeniden başlat. Giriş yaptıktan sonra QR sekmesinde demo kodunu gir veya aynı metni içeren bir QR okut.

- `ECO-RECYCLE-001` — plastik şişe teslimi
- `ECO-CLEANUP-001` — saatlik çöp toplama

Bakiyeyi ve hareketi ana ekranda kontrol et. Fişler sekmesinden fiş al, Fişlerim'de QR'ını göster ve kullanıldı olarak işaretle. Demo işlemleri bellekte tutulur.

## Gerçek API

Uygulama `src/config.ts` içinde `USE_MOCKS = false` ile Fastify sunucusuna bağlanır. Sunucu bilgisayarının IP adresi değişirse aynı dosyadaki `API_URL` değerini güncelle. Telefon tarayıcısında `http://172.16.133.170:3000/health` açılmalı. Supabase anahtarları yalnızca sunucuda tutulur.

Android ve iOS JavaScript paketini kontrol etmek için `npx expo export --platform android --platform ios` çalıştır. Fiziksel kamerayı ayrıca Expo Go'da dene.
