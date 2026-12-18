# Mobil plan

Sahip Alp · Expo + React Native + TypeScript · Dal `mobile`

Sürüm sırası ve test sonuçları [HEDEFLER.md](HEDEFLER.md) dosyasında, kurulum ve demo kodları [README.md](README.md) dosyasında.

## Uygulama yapısı

- `app/` giriş ve kayıt, ana sayfa, aktiviteler, QR tarama, fişler, profil ve demo topluluk ekranları.
- `src/api/` ekranların çağırdığı API, Bearer oturumu ve `docs/API.md` ile uyumlu tipler.
- `src/config.ts` API adresi ve demo/gerçek kip seçimi. Telefonda bilgisayarın aynı ağdaki IP adresini kullan.
- `src/mocks/` demo kataloğu, puan hareketleri, ilerleme ve topluluk kuralları. Bu veriler oturum belleğinde tutulur. Gerçek API kipinde demo işlemleri kapalıdır.
- `src/vouchers/` fiş kodundan QR matrisi üretimi. Ortak bileşenler kodu erişilebilir metin ve QR olarak gösterir.
- `src/theme.ts` ve `src/components/` ortak renkleri, yazı tiplerini ve bileşenleri tutar. Görev, ödül, Jackpot ve Gold görselleri `assets/illustrations/` içindedir.
- `src/i18n.tsx` Türkçe/İngilizce arayüz. Ekranlar Türkçe yazılır; İngilizce seçilince `Label`, `Button`, `Heading`, `Input` ve `src/i18n` içindeki `Text` metni sözlükten çevirir. Yeni bir metin eklerken İngilizcesini `en` sözlüğüne ekle; eksik metin Türkçe görünür. Dil seçici Profil ve giriş ekranında.

## Telefon provası

1. Expo Go ile demo kipinde uygulamayı aç. Kayıt veya giriş yap.
2. Aktivitelerden bir QR seç. Geçerli kodun puan ve hareket eklediğini kontrol et. Geçersiz kodu ve aynı gün içinde tekrarlanan kodu dene.
3. Puanla fiş al. Fişin kodunu ve QR'ını aç, görevli hesabıyla tara ve onayla. Bakiye ve stok güncellenmeli.
4. Demo topluluk sekmesinde katkı yap, çekilişe bir kez katıl ve yurt sırasını aç. Profilde Jackpot, Streak ve Level kartlarını kontrol et.
5. Deniz'in çalışan API'siyle aynı temel QR ve fiş akışını gerçek kipte tekrarla. Ali'nin tasarımı uygulandığında bu provayı yeniden yap.

Yeni sunucu uçları ve canlı etkinlik kuralları ekipçe netleştiğinde önce ortak API sözleşmesini güncelle.
