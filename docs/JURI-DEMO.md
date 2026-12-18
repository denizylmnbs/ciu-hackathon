# EcoCampus | Jüri demosu

**Plan · 90 saniye · Tek telefon, üç rol, bir yemek fişi**

Jüri üyesi kampüs temizliği etkinliğini başlatır, öğrenci olarak katılır, kazandığı puanla yemek fişi alır ve görevli olarak aynı fişi doğrular. Son ekranda öğrenciye döner ve fişin kullanıldığını görür.

## Telefonda ilk 10 saniye

Sunumun ilk slaydında büyük bir **Open EcoCampus** QR’ı ve altında aynı adrese giden kısa bağlantı olsun. QR, telefonda tarayıcıdan açılan HTTPS demo sürümüne gitsin. Uygulamayı indirmek, kayıt olmak veya kampüs ağına bağlanmak gerekmesin. Yayın adresi [EcoCampus](https://ecocampus-ciu-jury.builtapple32.chatgpt.site). Try as a judge uygulamalı rehberi, Sign in ise örnek öğrenci hesabını açar. See the tutorial first ile aşağıdaki tanıtım turu başlatılabilir.

İngilizce açılış ekranı, üstte TR seçeneği. Normal giriş formunun üzerinde **Try as a judge** yer alsın. Bu düğme yerel organizatör hesabını açsın ve ilk girişte turu otomatik başlatsın. Karşılama metni ilk görevle aynı kartta görünsün.

> **Can a campus cleanup pay for lunch?**
> Try all three roles in 90 seconds. You’ll use sample data on this phone.
> **Start cleanup** · Explore freely

## Uygulama içi tur

Her adımda mevcut ekranın tek bir kontrolünü vurgula. Alttaki küçük kartta rol, ilerleme, bir cümle ve tek eylem göster. Kontrolü kartın altında bırakma. İlerlemeyi işlem başarıyla tamamlanınca güncelle. Zamanlar prova hedefi, otomatik geçiş yok.

| Süre | Ekran | Jüriye gösterilecek yönlendirme | Beklenen sonuç |
|---|---|---|---|
| 0–10 sn | Giriş | **Try as a judge** | Organizatör oturumu açılır. |
| 10–25 sn | 1/5 · Organizer · Etkinlikler | “Start a cleanup so students can check in.” **Start cleanup** | Tür ve saatler hazır gelir. Etkinlik açılır, katılım QR’ı görünür. **Switch to student** |
| 25–40 sn | 2/5 · Student · Etkinlik bildirimi | “You’re 30 EcoPoints away from lunch. Check in to earn them.” **Use demo QR** | Öğrenci 70 puanla başlar. Az önce üretilen etkinlik kodu okutma işlemine gönderilir. Bakiye 100 olur. |
| 40–55 sn | 3/5 · Student · Fişler | “Spend 100 EcoPoints on a meal voucher.” **Get meal voucher** | Bakiye 0 olur. Aktif fiş ve QR’ı görünür. **Switch to staff** |
| 55–75 sn | 4/5 · Staff · Fiş doğrulama | “Check the meal voucher before accepting it.” **Confirm voucher** | Aynı fişin önizlemesi otomatik açılır. Yalnız görevli onaylayınca durum değişir. **View as student** |
| 75–90 sn | 5/5 · Student · Fişlerim | “Your voucher is now marked as used.” **Explore freely** | Aynı fişte **Used** görünür. Özet satırı etkinliği, kazanılan puanı ve kullanılan fişi gösterir. |

Tur boyunca **Demo · 2/5 · Student** gibi sabit bir başlık ve **Skip tour** bağlantısı kullan. Atlamak veriyi silmesin. Demo menüsünde üç rol, **Resume tour** ve **Restart demo** bulunsun. Serbest gezintide bir adım tamamlanmışsa geri dönüşte aynı işlemi tekrar yaptırma. Yeniden başlatma yalnız bu cihazdaki örnek verileri sıfırlasın. Türkçe seçilirse yönlendirmeler de uygulamayla birlikte dil değiştirsin.

## Sunucunun anlatımı

| Slayt | Süre | Söylenecek söz ve gösterilecek ekran |
|---|---|---|
| 1 · Problem | 15 sn | “How can a student see a tangible benefit from helping on campus? Scan this code and tap Try as a judge.” QR’ı ekranda tut. |
| 2 · Çözüm | 10 sn | “EcoCampus connects a verified activity to a reward. You’ll play the organizer, the student and the staff member.” Üç rolü tek satırda göster. |
| 3 · Canlı deneme | 90 sn | “You already have 70 points. Join the cleanup to earn the last 30.” Ekip telefonunu yansıt. Jüri kendi hızında ilerlesin. Açılış QR’ını ayrı bir masa kartında tut. |
| 4 · Etki ve pilot | 20 sn | “The student sees a used voucher. What we’d measure in a pilot is how many students come back and how many vouchers are used.” İlk pilot için bir kulüp, bir etkinlik ve bir yemekhane öner. |

**Toplam hedef 2 dk 15 sn.** Süre 45 saniyeye düşerse ekip telefonunda önceden açılmış etkinlik QR’ını göster, öğrenciye geç, puanı kazan, fişi al ve görevli olarak onayla. Jüri bağlantıyı sunumdan sonra da deneyebilsin. Ölçülmemiş çevresel kazanım veya gerçek bir yemekhane anlaşması iddia etme.

## Uygulama sırası

1. **Alp ve Deniz · Önce erişimi kanıtlayın.** EcoCampus-main/mobile üzerinde yalnız jüri derlemesinde yerel örnek veriyi etkinleştirin. Mevcut web sürümünü dışa aktarıp ayrı HTTPS önizlemesinde iPhone Safari ve Android Chrome ile açın. Mobil veriyle, geliştirme bilgisayarına bağlanmadan giriş ve rol geçişini sınayın. Web’de kamera bileşeni sorun çıkarırsa turda kamerayı hiç yüklemeyin.
2. **Deniz · Tekrar edilebilir senaryo.** Mevcut mobil örnek hesaplarını kullanın. Organizatör için `organizer@example.test`, öğrenci için `a@example.test`, görevli için `staff@example.test`. Başlangıç hareketini 70 puana ayarlayın. İlk etkinlikte bonus ve çarpan çıkmayacak bir örnek geçmiş hazırlayın. Katalogdan temizlik ve yemek fişini okuyun. Prova testi 70 + 30 − 100 = 0 sonucunu doğrulasın. Değerler değişirse kartları veriden üretin.
3. **Alp · İşlemleri bağlayın.** `app/(auth)/login.tsx` ve `src/auth/AuthContext.tsx` üzerinden demo girişi ve rol geçişini kurun. `src/mocks/api.ts` içindeki aynı örneği koruyun. Etkinliği bir dakika önce başlamış ve 30 dakika sonra bitecek şekilde oluşturun. Etkinlik ve fiş kodlarını turda saklayın. `createEvent → scan → redeem → preview → confirm → vouchers` akışını kullanın. Tek telefonda kendi ekranını taratmayın. Rol geçişinde önceki ekranı kapatıp verileri yenileyin.
4. **Ali ve Alp · Rehber.** Önce rol geçişleri ve beş görev kartı, sonra vurgu ve geçiş efektleri. Çift dokunmada ikinci isteği engelleyin. Hata durumunda aynı adımda **Try again** gösterin. Sayfa yenilenirse bellek içi veri kaybolacağından temiz başlangıca dönün.
5. **Ali · Sunum malzemeleri.** Bağlantı kesinleşince açılış QR’ını üretin. Etkinlik ve fiş QR’larından görsel olarak ayırın. Son provayı 45 saniyelik sessiz, altyazılı bir yedek video olarak bilgisayara kaydedin.

## Prova ve sınırlar

- İki farklı telefonda eşzamanlı başlayın. A’nın fişi kullanılırken B’nin fişi aktif kalmalı. Her cihazın verisi ayrı. Aynı işlemi iki cihaz arasında göstermek için ortak sunucu gerekir.
- Aynı etkinliğe ikinci katılım puan vermemeli. Kullanılmış fiş ikinci kez onaylanmamalı. Sunumda süre kalırsa **Try again** ile ikinci fiş kontrolünü gösterin.
- Normal sürümde demo rol seçimi görünmemeli. Yerel tur gerçek kullanıcı, yetki, stok veya puan verilerine erişmemeli. Jüriye canlı servis şifresi dağıtmayın. Sunucu doğrulamasını anlatırken telefondaki örneğin yerel simülasyon olduğunu belirtin.
- İlk kez gören iki kişi sözlü yardım almadan 90 saniyede bitirebilmeli. Turdan çıkışı, devam etmeyi, başa dönmeyi ve küçük ekranları deneyin.
- Web bağlantısı açılmazsa önceden hazır ekip telefonunu verin. Yansıtma da aksarsa yerel videoya geçin. Sunum sırasında kurulumla zaman kaybetmeyin.
