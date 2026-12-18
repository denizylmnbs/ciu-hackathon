declare const process: { env: { EXPO_PUBLIC_API_URL?: string } };

// Expo .env: EXPO_PUBLIC_API_URL=http://<bilgisayar-IP>:3000/api
// Adres boşsa uygulama yerel demo verisiyle çalışır.
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");
export const USE_MOCKS = API_URL === "";
