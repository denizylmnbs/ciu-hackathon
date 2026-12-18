# EcoCampus mobil (Alp)

## Jüri provası

PowerShell'de `mobile` klasöründen çalıştırın. Wi-Fi IPv4 adresini bilgisayarın güncel adresiyle değiştirin. Port zaten açıksa yeni bir port seçin.

```powershell
$env:JURY_HOST = "172.16.133.170"
$env:JURY_PORT = "8097"
npm.cmd run jury
```

Aynı Wi-Fi'daki telefonda terminalin gösterdiği adresi açın. **Try as a judge** ile uygulama içinde sarı çerçeveleri izleyin. **See the tutorial first** kısa tanıtımı açar. Rehberi başlatmak örnek verileri sıfırlar. Üst menüden rehberden çıkıp rol değiştirebilirsiniz. Her tarayıcı sekmesi bağımsızdır ve sayfa yenilemesi oturumu bitirir.

Jüri derlemesi yalnız yerel örnek veriler kullanır. Kamera yerine etkinlik ve fiş kodları otomatik taşınır. Wi-Fi istemci izolasyonu varsa ortak bir mobil erişim noktası kullanıp IPv4 adresini güncelleyin. Normal derlemede `EXPO_PUBLIC_JURY` tanımlamayın.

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

1. `organizer@example.test` ile etkinlik oluştur. Kıbrıs saatine göre etkinlik başlar başlamaz QR metnini al.
2. Öğrenci demo hesabında çanı aç. Duyuruyu açıp QR tara düğmesine bas ve metni gir. Tekrarı reddedilmeli. Başka bir örnek öğrenci hesabı aynı QR ile puan alabilmeli.
3. Öğrenci fiş alsın ve Fişi göster ekranındaki kodu kopyalasın.
4. `staff@example.test` hesabında Fiş tara ile önce iptal et, sonra yeniden tara ve onayla. Öğrencide Kullanıldı görünmeli.
5. Tam sıralamada 14. sırayı paylaşan iki Ece'nin farklı aktivitelerini kontrol et. Harcama haftalık puanı değiştirmemeli.

İki cihaz için aynı v1 sunucusu gerekir. Deniz’in 18 Aralık v1 teslimindeki `/me` yanıtı rol ve publicId sağlamıyorsa uygulama rolü doğrulayana kadar korumalı ekranlar açılmaz. Tasarımdaki serbest etkinlik adı, erken kapatma, fiş sahibi ve onay zamanı bu sözleşmede yoktur.

## v1 kabul provası

- Öğrenci A ve B için farklı örnek e-postalar kullan. İkinci görevli için `staff2@example.test`, ikinci organizatör için `organizer2@example.test` kullanılabilir. Demo hesapları sadece mock modunda çalışır.
- İleride başlayacak etkinlik oluştur. Duyuruyu açınca çanın sayısı düşmeli. Başlangıçta yeni aşama yeniden okunmamış olmalı. Uygulama açıkken 30 saniyede bir ve ön plana dönünce yenilenir. Katılımdan sonra duyuru kalkar.
- Topluluk → Dorm Wars → Yurdunu seç ile boş yurdu seçip onayla. Yeniden seçim yapılamaz. Tam listede Genel ve Fakültem ayrı, yurtlar ortaktır.
- İki telefonda aynı API adresini kullan. Önce Deniz ile 0005_events_weekly, 0006_event_notifications ve v1 dağıtımını doğrula. Sağlık kontrolü tek başına yeterli değil.
- Organizatör telefonunda süre ve katılımı izle. Öğrenci telefonunda aynı QR'ı iki kez okut. Uygulamayı kapatıp tekrar aç ve katılımları kontrol et. B ile tekrar dene. Organizatör iki katılımcı görmeli.
- Öğrenci fişini açık bırak. İkinci telefonda görevliyle önce iptal et, sonra yeniden tara ve onayla. Açık fiş yaklaşık üç saniyede kapanmalı. Eşzamanlı onay yarışını iki görevli oturumuyla ayrıca dene. İki kez ödül verme.
- Kamera iznini reddet, ayarlardan geri aç. Küçük ekran, büyük yazı, TalkBack ve VoiceOver ile rol menüsü, bildirim sayısı, QR ve onay metinlerini kontrol et.

## Gerçek API

Uygulama `src/config.ts` içinde `USE_MOCKS = false` ile Fastify sunucusuna bağlanır. Sunucu bilgisayarının IP adresi değişirse aynı dosyadaki `API_URL` değerini güncelle. Telefon tarayıcısında aynı sunucunun `/health` yolu açılmalı. Supabase anahtarları yalnızca sunucuda tutulur.

Android ve iOS JavaScript paketini kontrol etmek için `npx expo export --platform android --platform ios` çalıştır. Fiziksel kamerayı ayrıca Expo Go'da dene.
