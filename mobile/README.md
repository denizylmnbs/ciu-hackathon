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

Bakiyeyi ve hareketi ana ekranda kontrol et. Fişler sekmesinden fiş al, Fişlerim'de QR'ını göster. Yalnız görevli onaylar.

### İkinci tur provası

Demo verileri tek uygulama sürecinde saklanır. Uygulamayı yeniden başlatmadan çıkış yapıp hesap değiştir. Demo girişlerinde şifre gerekmez.

1. `organizer@example.test` ile etkinlik oluştur. Etkinlik QR metnini kopyala.
2. Öğrenci demo hesabıyla QR Tara ekranına metni gir. Tekrarı reddedilmeli. Başka bir örnek öğrenci hesabı aynı QR ile puan alabilmeli.
3. Öğrenci fiş alsın ve Fişi göster ekranındaki kodu kopyalasın.
4. `staff@example.test` hesabında Fiş tara ile önce vazgeç, sonra yeniden tara ve onayla. Öğrencide Kullanıldı görünmeli.
5. Tam sıralamada 14. sırayı paylaşan iki Ece'nin farklı aktivitelerini kontrol et. Harcama haftalık puanı değiştirmemeli.

İki cihaz için aynı v1 sunucusu gerekir. Deniz’in 18 Aralık v1 teslimindeki `/me` yanıtı rol ve publicId sağlamıyorsa görevli ve organizatör araçları açılmaz, haftalık profil bağlantıları gösterilmez. Tasarımdaki serbest etkinlik adı, erken kapatma, fiş sahibi ve onay zamanı bu sözleşmede yoktur.

## Gerçek API

Uygulama `src/config.ts` içinde `USE_MOCKS = false` ile Fastify sunucusuna bağlanır. Sunucu bilgisayarının IP adresi değişirse aynı dosyadaki `API_URL` değerini güncelle. Telefon tarayıcısında aynı sunucunun `/health` yolu açılmalı. Supabase anahtarları yalnızca sunucuda tutulur.

Android ve iOS JavaScript paketini kontrol etmek için `npx expo export --platform android --platform ios` çalıştır. Fiziksel kamerayı ayrıca Expo Go'da dene.
