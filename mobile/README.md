# mobile (Ali)

Expo + React Native + TypeScript. Ali için adım adım:

1. Bilgisayara Node.js LTS kur (nodejs.org).
2. Telefona **Expo Go** uygulamasını kur (App Store / Play Store).
3. Bu klasörde:
   ```bash
   npx create-expo-app@latest . --template tabs
   npx expo start
   ```
4. Çıkan QR'ı telefonla okut (bilgisayar ve telefon **aynı Wi-Fi'da** olmalı). Uygulama açılır.
5. Kodu değiştir → telefonda anında güncellenir.

Paketler: `npx expo install expo-camera expo-secure-store` · `npm i @tanstack/react-query`

Ekranlar: Giriş · Ana (bakiye) · QR Tara · Fişler · Fişlerim · Profil/Liderlik.
API: `../docs/API.md`. Backend hazır olana kadar mock veri kullan; API adresi tek bir yerde (`config.ts`) dursun.
