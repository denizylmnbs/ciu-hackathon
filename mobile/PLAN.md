# Mobil Plan (Alp — Codex ile)

Durum: **iskelet hazır ve mock veriyle çalışıyor.** Backend'e (Deniz) bağlanana kadar `src/config.ts` → `USE_MOCKS = true`.

## Çalıştırma
```bash
cd mobile
npm install
npx expo start          # telefonda Expo Go ile QR okut (aynı Wi-Fi)
```
Telefon + bilgisayar aynı Wi-Fi'da olmalı. Olmazsa: `npx expo start --tunnel` değil (ekstra host gerekir), telefonun hotspot'unu kullan.

## Klasör yapısı
```
app/                 ekranlar (expo-router: dosya adı = rota)
  _layout.tsx        giriş kontrolü (login yoksa /login'e atar)
  (auth)/login, register
  (tabs)/index       Ana: bakiye + son hareketler
         scan        QR tara → POST /activities/scan
         rewards     fiş kataloğu → redeem
         vouchers    fişlerim → "kullanıldı"
         profile     profil + liderlik + çıkış
src/config.ts        USE_MOCKS, API_URL  (TEK ayar yeri)
src/theme.ts         renk/boşluk (Ali'nin tasarımı buraya işlenir)
src/api/             types.ts · client.ts (fetch) · endpoints.ts (ekranların çağırdığı tek yer)
src/mocks/data.ts    sahte veri
src/auth/            AuthContext (token SecureStore'da)
src/components/ui.tsx ortak Button/Card/Input/Loading
```
Kural: ekranlar sadece `api.*` (src/api/endpoints.ts) çağırır. Mock/gerçek ayrımı orada.

## Yapılacaklar (sırayla)
1. [x] Expo + expo-router iskeleti, 5 sekme, giriş/kayıt, mock API  *(hazır)*
2. [ ] Telefonda aç, her ekranı gez, mock akışı doğrula (kayıt → QR → fiş al → fişlerim)
3. [ ] Ali'nin tasarımını `theme.ts` ve `ui.tsx`'e işle (renk, font, logo, ikonlar)
4. [ ] `USE_MOCKS=false`, `API_URL`'e bilgisayarın IP'sini yaz → Deniz'in backend'iyle test
5. [ ] QR: backend'de üretilen gerçek QR'ları okut, hata durumları (cooldown `409`, geçersiz QR)
6. [ ] Fiş kodunu QR olarak göster (`react-native-qrcode-svg`)
7. [ ] Cila: yükleniyor/boş/hata, "çekerek yenile", küçük animasyonlar
8. [ ] Zaman kalırsa: rozet, haftalık seri, "CO₂ tasarrufu" kartı

## Dikkat
- Telefonda `localhost` çalışmaz; `API_URL` bilgisayarın yerel IP'si olmalı.
- Sözleşme `docs/API.md`; `src/api/types.ts` onunla birebir. Backend değişirse ikisini birlikte güncelle.
- Sadece Expo Go ile çalışan paketler ekle (özel native modül yok). Yeni paket: `npx expo install <paket>` (olmazsa `npm i`).
- 14:00 sonrası yeni özellik yok.
