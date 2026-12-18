// EcoPoint görevleri: `npm run seed` bunları activity_types + qr_codes tablolarına basar.
// Liste docs/PRODUCT.md ile aynı tutulur; sadece hackathon brifindeki 3 track (food, energy, circular).
// Puan/limit değişecekse burayı ve PRODUCT.md'yi birlikte güncelle; kodda başka yerde sabit yok.

export type Track = "food" | "energy" | "circular";

export type ActivityTypeSeed = {
  code: string;
  title: string;
  track: Track;
  points: number;
  cooldownSec: number; // aynı kullanıcı + aynı QR için bekleme süresi
  dailyLimit: number; // kullanıcı başına bu aktivite için günlük üst sınır
};

export type QrCodeSeed = {
  activityCode: string; // activity_types.code
  location: string;
  secret: string; // QR'ın içeriği; demo için okunur sabit değer
};

const HOUR = 60 * 60;

export const activityTypes: ActivityTypeSeed[] = [
  // 01 · Sürdürülebilir Yemek
  { code: "food_clean_plate", title: "Tabağını bitir, boş tabağı iade et", track: "food", points: 10, cooldownSec: 3 * HOUR, dailyLimit: 2 },
  { code: "food_half_portion", title: "Yarım porsiyon seç", track: "food", points: 5, cooldownSec: 3 * HOUR, dailyLimit: 2 },
  { code: "food_last_call", title: "Son çağrı yemeği al (indirimli artan yemek)", track: "food", points: 15, cooldownSec: 12 * HOUR, dailyLimit: 1 },
  { code: "food_share_fridge", title: "Paylaşım dolabına paketli yiyecek bırak", track: "food", points: 15, cooldownSec: 12 * HOUR, dailyLimit: 1 },

  // 02 · Kampüs Enerjisi
  { code: "energy_last_out", title: "Son çıkan sensin: ışık/klimayı kapat", track: "energy", points: 10, cooldownSec: 2 * HOUR, dailyLimit: 2 },
  { code: "energy_shared_hall", title: "Ortak çalışma salonunu kullan", track: "energy", points: 10, cooldownSec: 4 * HOUR, dailyLimit: 1 },
  { code: "energy_laundry_eco", title: "Çamaşırı tam dolu ve 30 °C'de yıka", track: "energy", points: 10, cooldownSec: 12 * HOUR, dailyLimit: 1 },
  { code: "energy_dorm_check", title: "Yurttan çıkarken oda enerji kontrolü", track: "energy", points: 5, cooldownSec: 12 * HOUR, dailyLimit: 1 },

  // 03 · Döngüsel Kampüs
  { code: "circ_book_give", title: "Kitabını takas rafına bırak", track: "circular", points: 20, cooldownSec: 1 * HOUR, dailyLimit: 1 },
  { code: "circ_book_take", title: "Yeni almak yerine takastan kitap al", track: "circular", points: 10, cooldownSec: 24 * HOUR, dailyLimit: 1 },
  { code: "circ_device_return", title: "Ödünç cihazı zamanında iade et", track: "circular", points: 15, cooldownSec: 12 * HOUR, dailyLimit: 1 },
  { code: "circ_furniture_give", title: "Eşyanı yeniden kullanım deposuna devret", track: "circular", points: 30, cooldownSec: 24 * HOUR, dailyLimit: 1 },
];

export const qrCodes: QrCodeSeed[] = [
  { activityCode: "food_clean_plate", location: "Yemekhane – tepsi iade bandı", secret: "ECO-FOOD-PLATE-01" },
  { activityCode: "food_half_portion", location: "Yemekhane – kasa", secret: "ECO-FOOD-HALF-01" },
  { activityCode: "food_last_call", location: "Yemekhane – kasa (kapanış saati)", secret: "ECO-FOOD-LAST-01" },
  { activityCode: "food_share_fridge", location: "Öğrenci merkezi – paylaşım dolabı", secret: "ECO-FOOD-FRIDGE-01" },

  { activityCode: "energy_last_out", location: "Kütüphane – çalışma salonu A", secret: "ECO-ENERGY-LASTOUT-A" },
  { activityCode: "energy_last_out", location: "Kütüphane – çalışma salonu B", secret: "ECO-ENERGY-LASTOUT-B" },
  { activityCode: "energy_shared_hall", location: "Ortak çalışma salonu girişi", secret: "ECO-ENERGY-HALL-01" },
  { activityCode: "energy_laundry_eco", location: "Yurt – çamaşırhane", secret: "ECO-ENERGY-LAUNDRY-01" },
  { activityCode: "energy_dorm_check", location: "Yurt – kat çıkışı", secret: "ECO-ENERGY-DORM-01" },

  { activityCode: "circ_book_give", location: "Kütüphane – takas rafı (bırak)", secret: "ECO-CIRC-BOOKGIVE-01" },
  { activityCode: "circ_book_take", location: "Kütüphane – takas rafı (al)", secret: "ECO-CIRC-BOOKTAKE-01" },
  { activityCode: "circ_device_return", location: "Kütüphane/IT – ödünç masası", secret: "ECO-CIRC-DEVICE-01" },
  { activityCode: "circ_furniture_give", location: "Yeniden kullanım deposu", secret: "ECO-CIRC-FURNITURE-01" },
];
