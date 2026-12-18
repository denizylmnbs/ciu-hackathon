// Expo substitutes the public build flag at bundle time. Never enable via URL.
// @ts-ignore Node types aren't part of the standalone API tests.
export const JURY = process.env.EXPO_PUBLIC_JURY === "1";
export const USE_MOCKS = JURY;

// API adresi, öncelik sırasıyla:
// 1. EXPO_PUBLIC_API_URL (ör. `EXPO_PUBLIC_API_URL=http://192.168.1.20:3000/api npx expo start`)
// 2. Expo Go'nun bağlandığı bilgisayar: `npx expo start` hangi IP'de çalışıyorsa backend de oradadır (:3000).
// 3. Son çare: elle yazılmış adres.
const FALLBACK_API_URL = "http://172.16.133.170:3000/api";

function devServerHost(): string | undefined {
  try {
    // Node testlerinde expo-constants yüklenemez; o zaman yedek adrese düşülür.
    // @ts-ignore -- `require` has no Node types in the test build; Metro bundles it normally.
    const Constants = require("expo-constants").default;
    const uri: string | undefined = Constants?.expoConfig?.hostUri ?? Constants?.expoGoConfig?.debuggerHost;
    const host = uri?.split(":")[0];
    return host && host !== "localhost" && host !== "127.0.0.1" ? host : undefined;
  } catch {
    return undefined;
  }
}

function webHost(): string | undefined {
  const location = (globalThis as { location?: { hostname?: string } }).location;
  return location?.hostname || undefined;
}

// Expo inlines EXPO_PUBLIC_* only for this literal form.
// @ts-ignore -- `process` has no Node types in the test build.
const fromEnv: string | undefined = typeof process === "undefined" ? undefined : process.env.EXPO_PUBLIC_API_URL;
const host = devServerHost() ?? webHost();

export const API_URL = JURY ? "https://demo.invalid/api" : fromEnv || (host ? `http://${host}:3000/api` : FALLBACK_API_URL);
