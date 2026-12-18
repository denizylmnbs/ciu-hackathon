// Türkçe/İngilizce arayüz. Türkçe metin kaynak dildir: ekranlar Türkçe yazmaya devam eder,
// İngilizce seçildiğinde Label, Button, Heading, Input ve buradaki Text metni sözlükten çevirir.
// Sözlükte olmayan metin (kullanıcı adı, fiş kodu, yeni bir başlık) olduğu gibi gösterilir.
import * as SecureStore from "expo-secure-store";
import React, { type ReactNode, useSyncExternalStore } from "react";
import { Platform, Text as RNText, type TextProps } from "react-native";

export type Lang = "tr" | "en";
const KEY = "ecocampus_lang";
let current: Lang = "en";
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const getLang = () => current;

function apply(next: Lang) {
  if (next === current) return;
  current = next;
  listeners.forEach((listener) => listener());
}

export function setLang(next: Lang) {
  apply(next);
  if (Platform.OS === "web") globalThis.localStorage?.setItem(KEY, next);
  else void SecureStore.setItemAsync(KEY, next).catch(() => {});
}

// Kayıtlı dil seçimini uygulama açılırken yükle.
(Platform.OS === "web"
  ? Promise.resolve(globalThis.localStorage?.getItem(KEY) ?? null)
  : SecureStore.getItemAsync(KEY)
)
  .then((saved) => {
    if (saved === "en" || saved === "tr") apply(saved);
  })
  .catch(() => {});

/** Dil değişince bileşeni yeniden çizer ve geçerli dili döndürür. */
export const useLang = () => useSyncExternalStore(subscribe, getLang, getLang);
/** Tarih ve sayı biçimi için yerel ayar. */
export const locale = () => (current === "en" ? "en-GB" : "tr-TR");

// Anahtarlardaki {0}, {1} metindeki sayıların yerini tutar (ör. "Yeni bakiyen · {0} EcoPoint").
const en: Record<string, string> = {
  "Oda elektriği": "Room energy",
  "Oda enerji tasarrufu": "Room energy savings",
  // Sekmeler ve genel
  "Ana sayfa": "Home",
  Görevler: "Tasks",
  "QR Tara": "Scan QR",
  Ödüller: "Rewards",
  Topluluk: "Community",
  Etkinlikler: "Events",
  "Fiş tara": "Scan voucher",
  Fişlerim: "My vouchers",
  Profil: "Profile",
  Kapat: "Close",
  Yükleniyor: "Loading",
  "Tekrar dene": "Try again",
  Vazgeç: "Cancel",
  Yenile: "Refresh",
  Dil: "Language",
  // Giriş
  "Geçerli bir e-posta adresi yaz.": "Enter a valid email address.",
  "Adını ve soyadını yaz.": "Enter your full name.",
  "Şifreni yaz.": "Enter your password.",
  "Hesap oluştur": "Create account",
  "Tekrar hoş geldin!": "Welcome back!",
  "Demo modunda işlem yapıyorsun. Örnek bir e-posta kullanabilirsin. Şifre gerekmez.":
    "You're in demo mode. Any sample email works, no password needed.",
  "Ad soyad": "Full name",
  "Okul e-postası": "School email",
  Şifre: "Password",
  "Bekle…": "Please wait…",
  "Kayıt ol": "Sign up",
  "Giriş yap": "Sign in",
  "Demo hesabıyla gir": "Use demo account",
  "Zaten hesabım var": "I already have an account",
  "Hesabın yok mu? Kayıt ol": "No account? Sign up",
  // Ana sayfa ve ilerleme
  Geçmiş: "History",
  "Puan geçmişi": "Points history",
  "Henüz hareket yok.": "No activity yet.",
  "Önerilen görevler": "Suggested tasks",
  "Tümünü gör": "See all",
  "Şu an uygun görev yok.": "No tasks available right now.",
  "En yüksek seviyedesin!": "You're at the top level!",
  "QR okut": "Scan QR",
  "{0} günlük seri": "{0}-day streak",
  "Serini başlat": "Start your streak",
  "{0} gün tamamlandı": "{0} days done",
  "{0}. gün +{1}": "Day {0} +{1}",
  "Bugünün görevi": "Today's task",
  "Eco ilerlemesi": "Eco progress",
  "· Bugün {0}× EcoPoint": "· {0}× EcoPoints today",
  "Eco Streak · {0} gün": "Eco Streak · {0} days",
  "Arka arkaya {0} gün tamamla, {1} EcoPoint kazan.": "Complete {0} days in a row, earn {1} EcoPoints.",
  "{0} doğrulanmış EcoPoint": "{0} verified EcoPoints",
  "Etkinlik yönetimi": "Manage events",
  "Fiş doğrula": "Verify voucher",
  "Çıkış yap": "Sign out",
  // Görevler
  "Görev ara": "Search tasks",
  "QR ile doğrulanan aktiviteler": "QR-verified activities",
  "Aramana uygun görev bulunamadı.": "No tasks match your search.",
  "Şu an açık aktivite yok.": "No open activities right now.",
  "QR ekranını aç": "Open QR scanner",
  "· Onay sonrası": "· After approval",
  Konum: "Location",
  "Arıza açıklaması": "Describe the issue",
  "Bildirim gönder": "Send report",
  "Onay bekliyor": "Awaiting approval",
  Onaylandı: "Approved",
  Reddedildi: "Rejected",
  "Onay gerektiren aktiviteler · Demo": "Activities needing approval · Demo",
  "Onaylar bu cihazda simüle edilir.": "Approvals are simulated on this device.",
  "Demo onayını uygula": "Apply demo approval",
  "Kısa açıklama": "Short description",
  "Demo doğrulamaya gönder": "Send for demo verification",
  // QR tarama
  "QR tara": "Scan QR",
  "Tarama sonucu": "Scan result",
  "Katılımın doğrulandı": "Participation verified",
  "Yeni bakiyen · {0} EcoPoint": "New balance · {0} EcoPoints",
  "Tarama tamamlanmadı": "Scan not completed",
  "Kamera izni kapalı": "Camera permission is off",
  "QR okutmak için kamera izni gerekli. İzni telefon ayarlarından açabilirsin.":
    "Camera permission is needed to scan QR codes. You can enable it in your phone settings.",
  "Kamera açılamadı. Tekrar dene.": "Couldn't open the camera. Try again.",
  "Ayarları aç": "Open settings",
  "Ayarlar açılamadı. Kamera iznini elle açabilirsin.": "Couldn't open settings. Enable camera access manually.",
  "Yeni QR okut": "Scan a new QR",
  "Ana sayfaya dön": "Back to home",
  "Bu etkinlikten puanını aldın. Diğer öğrenciler katılabilir.":
    "You got your points for this event. Other students can still join.",
  "Feneri kapat": "Torch off",
  "Feneri aç": "Torch on",
  "Kamerayı kapat": "Close camera",
  "Kamerayı aç": "Open camera",
  "QR doğrulanıyor…": "Verifying QR…",
  "Etkinlik QR’ını okut, EcoPoint kazan": "Scan the event QR, earn EcoPoints",
  "Kamera yalnızca QR okumak için kullanılır.": "The camera is only used to read QR codes.",
  "Etkinlik …": "Event …",
  "· Kullanıldı": "· Used",
  "Katıldığın etkinlik": "Event you joined",
  "Demo QR kodu": "Demo QR code",
  "Etkinlik kodu veya ECO-RECYCLE-{0}": "Event code or ECO-RECYCLE-{0}",
  "QR kodunu gir": "Enter QR code",
  "Demo kodunu doğrula": "Verify demo code",
  "Kamera okumuyor mu? Kodu elle gir": "Camera not reading? Enter the code",
  "QR'ın altındaki kodu yaz, örn. ECO-TREE-{0}": "Type the code under the QR, e.g. ECO-TREE-{0}",
  "Kodu doğrula": "Verify code",
  "Fiş kodunu elle gir": "Enter the voucher code",
  "Fiş kodu": "Voucher code",
  "Bugünün Jackpot'u": "Today's Jackpot",
  "Bu görevde taban puanın {0} katı": "{0}× base points on this task",
  "Bugünün görevi! Taban puanın {0} katını kazandın.": "Today's task! You earned {0}× the base points.",
  "{0} günlük seri tamamlandı!": "{0}-day streak complete!",
  // Fiş doğrulama (görevli)
  "Fiş kontrolü": "Voucher check",
  "Ödülü verme": "Don't hand over the reward",
  "Fiş kullanılmadı.": "The voucher was not used.",
  "Ödülü verebilirsin.": "You can hand over the reward.",
  "Fiş kullanımı onaylandı.": "Voucher use confirmed.",
  "Bu fiş zaten kullanıldı.": "This voucher has already been used.",
  "Başka fiş tara": "Scan another voucher",
  "Aktif · Kullanılabilir": "Active · Ready to use",
  "Fiş kodu ·": "Voucher code ·",
  "Ödülü kontrol et. Onayladığında fiş tüketilecek.": "Check the reward. Confirming uses up the voucher.",
  "Onaylanıyor…": "Confirming…",
  "Kullanımı onayla": "Confirm use",
  Vazgeçildi: "Cancelled",
  "Öğrencinin fişini tara": "Scan the student's voucher",
  "Tarama fişi kullanmaz. Önce ödülü kontrol edeceksin.": "Scanning doesn't use the voucher. You'll check the reward first.",
  "Öğrencinin fiş kodunu gir.": "Enter the student's voucher code.",
  // Ödüller ve fişler
  "Fiş alındı · Kalan bakiye {0} EcoPoint": "Voucher claimed · Balance left {0} EcoPoints",
  "Fişlerime git": "Go to my vouchers",
  "Şu an fiş yok.": "No vouchers right now.",
  "{0} EcoPoints · Stok {1}": "{0} EcoPoints · Stock {1}",
  "Stok tükendi": "Out of stock",
  "Fiş al": "Get voucher",
  "{0} puan eksik": "{0} points short",
  "Bu fişi aldığında bakiyenden {0} EcoPoints düşülecek.": "{0} EcoPoints will be deducted from your balance.",
  "Alınıyor…": "Claiming…",
  "Satın almayı onayla": "Confirm purchase",
  "Fiş durumu güncellenemedi": "Couldn't refresh voucher status",
  "Bağlantını kontrol et. Kullanımı doğrulamadan ödülü teslim alma.":
    "Check your connection. Don't collect the reward before the use is verified.",
  "Onay bekleniyor": "Waiting for confirmation",
  "Görevliye göster. Fiş, görevli onayladığında kapanır.": "Show it to the staff. The voucher closes once they confirm it.",
  Kullanıldı: "Used",
  "Görevli onayladı. Bu fiş tekrar kullanılamaz.": "Confirmed by staff. This voucher can't be used again.",
  "Fişlerime dön": "Back to my vouchers",
  "Henüz fişin yok.": "You don't have any vouchers yet.",
  "Ödüllere git": "Go to rewards",
  "Fişi göster": "Show voucher",
  "Sonraki fiş": "Next voucher",
  "QR gösterilemedi. Tekrar dene.": "Couldn't display the QR. Try again.",
  // Topluluk
  "Demo ·": "Demo ·",
  "İşlem tamamlandı.": "Done.",
  "Katkın eklendi · Yeni bakiyen {0} EcoPoint": "Contribution added · New balance {0} EcoPoints",
  "Çekilişe katıldın · Yeni bakiyen {0} EcoPoint": "You're in the draw · New balance {0} EcoPoints",
  "Yurdun seçildi": "Dorm selected",
  "İşlem tamamlanmadı": "Action not completed",
  "Katkı miktarı": "Amount",
  "Katkı yap": "Contribute",
  "Hedef tamamlandı": "Goal reached",
  "Şu an çekiliş yok.": "No draws right now.",
  "Kazandın!": "You won!",
  "Çekiliş bitti": "Draw closed",
  "Katıldın": "Entered",
  "Çekilişe katıl": "Enter draw",
  "Kapanış ·": "Closes ·",
  "Sonuçlandı · Kazanan belirlendi": "Drawn · Winner chosen",
  "Tebrikler! Ödülünü ekipten teslim al.": "Congratulations! Collect your prize from the team.",
  "Yurt seçimini sonradan değiştiremezsin.": "You can't change your dorm later.",
  "Öğrenci başına doğrulanmış EcoPoint": "Verified EcoPoints per student",
  "Henüz yurt seçmedin": "You haven't chosen a dorm yet",
  "Seçim yaptıktan sonra doğrulanmış puanların yurduna katkı sağlar.":
    "Once you choose, your verified points count toward your dorm.",
  "Yurdunu seç": "Choose your dorm",
  "(Yurdun)": "(Your dorm)",
  "· Sıralama dışı": "· Unranked",
  üye: "members",
  "· Katkın": "· Your share",
  "puan / kişi ·": "points / person ·",
  "puan ·": "points ·",
  "· Geçen haftanın lideri": "· Last week's leader",
  "Üye yok · Sıralanmıyor": "No members · Unranked",
  "Sıralama henüz oluşmadı.": "No ranking yet.",
  // Sıralama
  Öğrenci: "Student",
  Sen: "You",
  "Sen ·": "You ·",
  "(Sen)": "(You)",
  "Bu hafta": "This week",
  "Bu hafta {0} EcoPoint": "This week {0} EcoPoints",
  "Son doğrulanmış aktiviteler": "Recent verified activities",
  "Henüz doğrulanmış aktivite yok.": "No verified activities yet.",
  "Hafta bitişi ·": "Week ends ·",
  "(Kıbrıs)": "(Cyprus)",
  "Geçen haftanın lideri": "Last week's leader",
  "Henüz puan sıralaması yok.": "No rankings yet.",
  Sıran: "Your rank",
  "{0}. sıra": "#{0}",
  "Bu haftanın yarışı": "This week's race",
  "Haftalık sıralama": "Weekly ranking",
  "Liderlik tablosu": "Leaderboard",
  Kampüs: "Campus",
  Fakültem: "My faculty",
  "✓ Kampüs": "✓ Campus",
  "✓ Fakültem": "✓ My faculty",
  "Öğrenci profili": "Student profile",
  "Sıralamaya dön": "Back to ranking",
  "Lider · eşit puana önce ulaştı": "Leader · reached this score first",
  "Eşit puan · önce ulaşan üstte": "Tied on points · first to reach ranks higher",
  Lider: "Leader",
  "Üst sırayla fark {0}": "{0} behind the next rank",
  // Etkinlikler (organizatör)
  Başlamadı: "Not started",
  "Sona erdi": "Ended",
  Geçerli: "Active",
  "Başlangıç ve bitiş tarihlerini kontrol et.": "Check the start and end times.",
  "Öğrenciler QR Tara ile okutabilir.": "Students can scan it with Scan QR.",
  "{0} katılımcı": "{0} participants",
  katılımcı: "participants",
  "Son güncelleme ·": "Last update ·",
  "Panele dön": "Back to panel",
  "Etkinlik oluştur": "Create event",
  "Aktivite seç": "Choose activity",
  "Uygun aktivite yok.": "No eligible activities.",
  "Seçildi ·": "Selected ·",
  "Taban puanı sistem belirler. Her öğrenci bir kez katılabilir.":
    "The system sets the base points. Each student can join once.",
  "Telefon saati · YYYY-AA-GG SS:DD": "Phone time · YYYY-MM-DD HH:MM",
  Başlangıç: "Start",
  Bitiş: "End",
  "Oluşturuluyor…": "Creating…",
  "Oluştur ve QR göster": "Create and show QR",
  "Organizatör paneli": "Organizer panel",
  "Henüz etkinliğin yok.": "You have no events yet.",
  "QR göster": "Show QR",
  Ayrıntılar: "Details",
  // Uygulama ve sunucu hata mesajları
  "Sunucuya ulaşılamadı. Wi-Fi bağlantını kontrol edip tekrar dene.": "Can't reach the server. Check your Wi-Fi and try again.",
  "İşlem tamamlanamadı. Tekrar dene.": "Couldn't complete the action. Try again.",
  "Sunucudan beklenmeyen yanıt geldi.": "Unexpected response from the server.",
  "Bu işlem yalnızca demo modunda kullanılabilir.": "This is only available in demo mode.",
  "Fiş durumu doğrulanamadı.": "Couldn't verify the voucher status.",
  "Gönderilen bilgileri kontrol et.": "Check the information you sent.",
  "Yurt seçimini zaten yaptın.": "You've already chosen a dorm.",
  "Katkın hedefte kalan puanı aşıyor.": "Your contribution exceeds what the goal still needs.",
  "Bu işlem kimliği başka bir katkıda kullanıldı.": "This request ID was used for another contribution.",
  "Bu çekilişe zaten katıldın.": "You've already entered this draw.",
  "Çekilişin katılım süresi doldu.": "This draw is closed.",
  "Aynı bildirimin inceleme bekliyor.": "The same report is already awaiting review.",
  "Geçersiz veya pasif QR kod.": "Invalid or inactive QR code.",
  "Bu QR'ı kısa süre önce okuttun, biraz bekle.": "You scanned this QR recently, please wait a bit.",
  "Bu aktivite için günlük limite ulaştın.": "You've reached today's limit for this activity.",
  "EcoPoint bakiyen yetersiz.": "Not enough EcoPoints.",
  "Bu fişin stoğu tükendi.": "This voucher is out of stock.",
  "Kayıt bulunamadı.": "Not found.",
  "Veritabanı işlemi tamamlanamadı.": "The database operation failed.",
  "Beklenmeyen bir hata oluştu.": "Something went wrong.",
  "İstek biçimini kontrol et.": "Check the request format.",
  "Giriş yapmalısın.": "Please sign in.",
  "Oturum geçersiz, tekrar giriş yap.": "Session expired, please sign in again.",
  "Kullanıcı bulunamadı.": "User not found.",
  "E-posta veya şifre hatalı.": "Wrong email or password.",
  "E-posta ve isim zorunlu.": "Email and name are required.",
  "Şifre en az {0} karakter olmalı.": "Password must be at least {0} characters.",
  "Bu e-posta ile zaten kayıt var.": "An account with this email already exists.",
  "QR içeriği boş.": "The QR code is empty.",
  "Fiş bulunamadı.": "Voucher not found.",
  "Bu fiş zaten kullanılmış.": "This voucher has already been used.",
  // Veritabanı içeriği (görev, ödül, hedef, çekiliş ve hareket başlıkları)
  "Last Seat Hero · Aktif odadaki son masayı kullan": "Last Seat Hero · Take the last free desk in an active room",
  "Saatlik kampüs temizliğine katıl": "Join the hourly campus clean-up",
  "Küçük grubun için uygun boyutta oda seç": "Pick a right-sized room for your small group",
  "Bir eşyayı ödünç paylaş": "Lend an item",
  "Eşya takası yap": "Swap an item",
  "Plastik şişe veya içecek kutusu teslim et": "Return a plastic bottle or drink can",
  "Şişe kapaklarını toplama noktasına getir": "Bring bottle caps to a collection point",
  "Kullanılmış pilleri yetkili noktaya teslim et": "Drop off used batteries at an official point",
  "Kampüste ağaç dikme etkinliğine katıl": "Join a tree-planting event on campus",
  "Su sızıntısı veya arıza bildir": "Report a water leak or fault",
  "Yemekhane fişi": "Cafeteria meal voucher",
  "Çamaşırhane fişi": "Laundry voucher",
  "Kafe kahve fişi": "Café coffee voucher",
  "Kampüse yeni fidanlar": "New saplings for campus",
  "Yeni geri dönüşüm kutuları": "New recycling bins",
  "Yeniden kullanılabilir çelik matara": "Reusable steel water bottle",
  "Bisiklet farı ve reflektör seti": "Bike light and reflector set",
  "Güneş enerjili taşınabilir şarj cihazı": "Solar-powered portable charger",
  // Demo modu içerikleri
  "Plastik şişe teslimi": "Plastic bottle return",
  "Saatlik çöp toplama": "Hourly litter pick-up",
  "İçecek kutusu teslimi": "Drink can return",
  "Şişe kapağı teslimi": "Bottle cap return",
  "Kullanılmış pil teslimi": "Used battery return",
  "Ağaç dikme etkinliği": "Tree-planting event",
  "Gruba uygun çalışma odası": "Right-sized study room",
  "Eşya ödünç veya takas": "Lend or swap an item",
  "Yurt arıza bildirimi": "Dorm fault report",
  "Yemek fişi": "Meal voucher",
  "Yeniden kullanılabilir matara çekilişi": "Reusable bottle draw",
  // Alp'in bildirim, sıralama ve görevli akışı metinleri
  "Hesap rolü doğrulanamadı. Sunucunun v1 sürümünü kontrol et.": "Couldn't verify the account role. Check the server's v1 version.",
  "Daha önce yurt seçtin. Seçimini değiştiremezsin.": "You already chose a dorm. You can't change it.",
  "Bitiş başlangıçtan sonra ve gelecekte olmalı. Saat değişiminde belirsiz saatleri kullanma.":
    "End must be after start and in the future. Avoid ambiguous times around clock changes.",
  "Etkinlik bulunamadı veya sana ait değil.": "Event not found or not yours.",
  "Sonuç doğrulanamadı. Yeniden oluşturmadan önce paneli kontrol et.": "Couldn't verify the result. Check the panel before creating it again.",
  "Kıbrıs saati · YYYY-AA-GG SS:DD": "Cyprus time · YYYY-MM-DD HH:MM",
  "Kıbrıs saati": "Cyprus time",
  "Başlamasına": "Starts in",
  "Bitmesine": "Ends in",
  kaldı: "",
  Organizatör: "Organizer",
  Görevli: "Staff",
  "Eco Streak ·": "Eco Streak ·",
  gün: "days",
  "Arka arkaya 7 gün tamamla,": "Complete 7 days in a row,",
  "EcoPoint kazan.": "EcoPoints.",
  "Eco Level ·": "Eco Level ·",
  "doğrulanmış EcoPoint": "verified EcoPoints",
  "Sonraki seviye": "Next level",
  "Fiş alındı · Kalan bakiye": "Voucher claimed · Remaining balance",
  "EcoPoint · Stok": "EcoPoints · Stock",
  "Bu fişi aldığında bakiyenden": "Claiming this voucher deducts",
  "EcoPoint düşülecek.": "EcoPoints from your balance.",
  "Satın alma doğrulanamadı. Tekrar almadan önce Fişlerim ekranını kontrol et.":
    "Couldn't verify the purchase. Check My vouchers before trying again.",
  "Yenileniyor…": "Refreshing…",
  "Durumu yenile": "Refresh status",
  "Oturum değişti.": "Session changed.",
  "Bu işlem için yetkin yok.": "You don't have permission for this.",
  "Bu işlem için yetkin yok. Hesabın yeniden kontrol ediliyor.": "You don't have permission for this. Re-checking your account.",
  "Fiş kullanılmış görünüyor. Teslimi diğer görevliyle kontrol et.": "The voucher looks used. Check the hand-over with the other staff member.",
  "Fiş hâlâ aktif. Onay doğrulanamadı. Yeniden tara.": "The voucher is still active. Couldn't verify the confirmation. Scan again.",
  "Yetki gerekli": "Permission required",
  "Kalan süre ·": "Time left ·",
  "Sıralama yenilenemedi": "Couldn't refresh the ranking",
  "Son alınan veriler gösteriliyor.": "Showing the last loaded data.",
  Genel: "Overall",
  "✓ Genel": "✓ Overall",
  "7 gün tamamlandı": "7 days completed",
  "7. gün +{0}": "Day 7 +{0}",
  "Diğer duyurular için bildirimleri aç.": "Open notifications for other announcements.",
  Bildirimler: "Notifications",
  "Etkinlik bildirimleri yüklenemedi": "Couldn't load event notifications",
  "Etkinlik bildirimleri, {0} okunmamış": "Event notifications, {0} unread",
  "Etkinlik bildirimleri": "Event notifications",
  "Bildirim açılamadı": "Couldn't open the notification",
  "Etkinlik başladı. Yeni bildirimi açabilirsin.": "An event has started. You can open the new notification.",
  "Şu anda etkinlik bildirimin yok.": "You have no event notifications right now.",
  "Açılıyor…": "Opening…",
  "Okundu · Aç": "Read · Open",
  "Okunmadı · Aç": "Unread · Open",
  "Etkinlik henüz başlamadı": "The event hasn't started yet",
  "Bu etkinliğe zaten katıldın. Tekrar puan alamazsın.": "You already joined this event. You can't earn points again.",
  "Bu QR kodu geçersiz.": "This QR code is invalid.",
  "Etkinlik henüz başlamadı.": "The event hasn't started yet.",
  "Etkinlik sona erdi.": "The event has ended.",
  "Biraz bekledikten sonra tekrar okutabilirsin.": "Wait a moment before scanning again.",
  "Bugünkü tarama sınırına ulaştın.": "You reached today's scan limit.",
  "Bu fişi başka bir görevli daha önce onayladı.": "Another staff member already confirmed this voucher.",
  "Taban puan · {0}": "Base points · {0}",
  "Çarpan · {0}×": "Multiplier · {0}×",
  "Seri bonusu · {0} EcoPoint": "Streak bonus · {0} EcoPoints",
  "Ödül türü ·": "Reward type ·",
  Çamaşırhane: "Laundry",
  Onayla: "Confirm",
  "Etkinlik QR kodu": "Event QR code",
  "Aktif fişin QR kodu": "Active voucher QR code",
  // Sunucudan gelen bildirim ve hata metinleri (backend/src, supabase/migrations)
  "Etkinlik başladı.": "The event has started.",
  "Yeni etkinlik duyuruldu.": "A new event was announced.",
  "Etkinliğin süresi doldu.": "The event has ended.",
  "Bu etkinlikten zaten puan aldın.": "You already earned points from this event.",
  "Etkinlik durumu değişti. Listeyi yenile.": "The event status changed. Refresh the list.",
  "Bu fiş zaten kullanılmış. Ödülü verme.": "This voucher was already used. Don't hand out the reward.",
  "Şifre en az 6 karakter olmalı.": "The password must be at least 6 characters.",
  "Geçerli bir başlangıç ve daha ileri bir bitiş gir.": "Enter a valid start and a later end.",
  "Aktivite seç.": "Choose an activity.",
  "Bildirim aşaması geçersiz.": "Invalid notification phase.",
  "Fişi yalnız görevli onaylayabilir.": "Only staff can confirm a voucher.",
  "Fiş kodu boş veya geçersiz.": "The voucher code is empty or invalid.",
};

// Metin içinde ad veya seviye geçen kalıplar.
const patterns: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^Merhaba, (.+)!$/, (m) => `Hi, ${m[1]}!`],
  [/^(.+) yurdunu seç$/, (m) => `Choose ${m[1]}`],
  [/^(\S+) için ([\d.,]+) puan$/, (m) => `${m[2]} points to ${m[1]}`],
  [/^Sonraki seviye (\S+) · ([\d.,]+) EcoPoint$/, (m) => `Next level ${m[1]} · ${m[2]} EcoPoints`],
  [/^(.+) Durumu kontrol etmek için tekrar tara\.$/, (m) => `${translate(m[1])} Scan again to check the status.`],
  [/^(.+) katkı miktarı$/, (m) => `${translate(m[1])} amount`],
  [/^Kıbrıs saati · (.+)$/, (m) => `Cyprus time · ${m[1]}`],
  [/^Başlangıç · (.+) \(Kıbrıs\)$/, (m) => `Starts · ${m[1]} (Cyprus)`],
  // Dorm Wars özet bandı: "<yurt> · 2. sıra" ve "62,92 puan / kişi · 12 üye · Katkın 100 EP"
  [/^(.+) · (\d+)\. sıra$/, (m) => `${m[1]} · #${m[2]}`],
  [/^(.+) · Sıralama dışı$/, (m) => `${m[1]} · Unranked`],
  [
    /^([\d.,]+) puan \/ kişi · (\d+) üye(?: · Katkın (\d+) EP)?$/,
    (m) => `${m[1]} points / person · ${m[2]} members` + (m[3] ? ` · Your share ${m[3]} EP` : ""),
  ],
];

const NUMBER = /\d+(?:[.,]\d+)*/g;

function lookup(text: string): string | undefined {
  if (!text) return undefined;
  const exact = en[text];
  if (exact !== undefined) return exact;
  const numbers: string[] = [];
  const key = text.replace(NUMBER, (n) => `{${numbers.push(n) - 1}}`);
  const shaped = numbers.length ? en[key] : undefined;
  if (shaped !== undefined) return shaped.replace(/\{(\d+)\}/g, (_, i) => numbers[Number(i)] ?? "");
  for (const [re, make] of patterns) {
    const m = text.match(re);
    if (m) return make(m);
  }
  return undefined;
}

/** Türkçe metni seçili dile çevirir; bilinmeyen metni değiştirmez. */
export function translate(text: string): string;
export function translate(text: string | undefined): string | undefined;
export function translate(text: string | undefined) {
  if (current === "tr" || typeof text !== "string") return text;
  const [, lead, core, trail] = text.match(/^(\s*)([\s\S]*?)(\s*)$/)!;
  const hit = lookup(core);
  return hit === undefined ? text : lead + hit + trail;
}

/** Metin içeren JSX çocuklarını çevirir. Önce birleşik cümleyi, olmazsa parçaları dener. */
export function translateNode(node: ReactNode): ReactNode {
  if (current === "tr") return node;
  if (typeof node === "string") return translate(node);
  if (!Array.isArray(node)) return node;
  const parts = React.Children.toArray(node);
  if (parts.every((p) => typeof p === "string" || typeof p === "number")) {
    const whole = lookup(parts.join("").trim());
    if (whole !== undefined) return whole;
  }
  return parts.map((p) => (typeof p === "string" ? translate(p) : p));
}

/** react-native Text yerine kullanılır; içindeki metni seçili dile çevirir. */
export function Text(props: TextProps) {
  useLang();
  return <RNText {...props}>{translateNode(props.children)}</RNText>;
}
