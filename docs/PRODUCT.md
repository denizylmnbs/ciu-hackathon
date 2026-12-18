# Ürün

## Fikir
Kampüste sürdürülebilir davranış → EcoPoint → fiş (yemek, çamaşırhane vb.).
İşletmelerle entegrasyon yok: fişler uygulama içinde üretilir ve gösterilir.

## EcoPoint kazanma alanları
Demo değerleri `backend/src/seed.ts` üzerinden `activity_types` tablosuna yüklenir.

| Aktivite | Taban puan | Günlük sınır | Doğrulama |
|---|---:|---:|---|
| Last Seat Hero | 15 | 2 | ECO-LAST-SEAT-001 |
| Saatlik kampüs temizliği | 30 | 8 | ECO-CLEANUP-001 |
| Küçük gruba uygun oda | 15 | 2 | ECO-SMALL-ROOM-001 |
| Eşya ödünç paylaşımı | 20 | 3 | ECO-LOAN-001 |
| Eşya takası | 20 | 3 | ECO-SWAP-001 |
| Plastik şişe ve içecek kutusu | 10 | 5 | ECO-RECYCLE-001 |
| Şişe kapağı | 5 | 5 | ECO-CAPS-001 |
| Atık pil teslimi | 20 | 2 | ECO-BATTERY-001 |
| Ağaç dikme | 50 | 1 | ECO-TREE-001 |
| Su sızıntısı ve arıza bildirimi | 20 | 3 | Yönetici onayı |

## Öneri: 3 track'e bağlı görev seti (henüz seed'e bağlı değil)
> Aşağıdaki liste `backend/src/modules/seed/activities.ts` dosyasında duruyor ama `npm run seed` hâlâ `backend/src/seed.ts`'teki yukarıdaki listeyi yüklüyor. Hangisinin kullanılacağına takım karar verecek.
Sadece hackathon brifindeki 3 track'e bağlı görevler. Hepsi **QR okut** ile doğrulanır (sensör/entegrasyon yok).
Kaynak veri: `backend/src/modules/seed/activities.ts` → `activity_types` + `qr_codes` tabloları (koda gömülü değil).
Limit: **cooldown** = aynı kullanıcı + aynı QR için bekleme, **günlük** = aktivite başına günlük üst sınır.
"≤5 dk" sütunu brifteki B senaryosu (5 dakikalık teneffüs) için: hangi görev kısa arada da yapılabilir.

### 01 · Sürdürülebilir Yemek (uygun fiyatlı öğün + daha az gıda israfı)
| Kod | Görev | Puan | Cooldown / günlük | QR yeri | ≤5 dk | Tahmini etki |
|-----|-------|------|-------------------|---------|-------|--------------|
| `food_clean_plate` | Tabağını bitir, boş tabağı iade et | 10 | 3 sa / 2 | Yemekhane tepsi iade bandı | ✅ | ~80 g tabak atığı önlenir |
| `food_half_portion` | Yarım porsiyon seç (daha ucuz, daha az artık) | 5 | 3 sa / 2 | Yemekhane kasası | ✅ | ~50 g artık önlenir |
| `food_last_call` | "Son çağrı" yemeği al (kapanışa yakın indirimli artan yemek) | 15 | 12 sa / 1 | Yemekhane kasası (kapanış saati) | ✅ | ~1 porsiyon (~0,4 kg) çöpe gitmez |
| `food_share_fridge` | Paylaşım dolabına açılmamış/paketli yiyecek bırak | 15 | 12 sa / 1 | Paylaşım dolabı | ✅ | ~0,3 kg gıda kurtarılır |

### 02 · Kampüs Enerjisi (çalışma alanı ve yurtlarda elektrik israfı)
| Kod | Görev | Puan | Cooldown / günlük | QR yeri | ≤5 dk | Tahmini etki |
|-----|-------|------|-------------------|---------|-------|--------------|
| `energy_last_out` | Son çıkan sensin: boş salonda ışık/klimayı kapat | 10 | 2 sa / 2 | Çalışma salonu kapısı (şalter yanı) | ✅ | ~1 kWh (boş odada 1 sa ışık+klima) |
| `energy_shared_hall` | Boş sınıf açmak yerine açık ortak çalışma salonunu kullan | 10 | 4 sa / 1 | Ortak çalışma salonu girişi | ✅ | ~1 kWh/sa (fazladan oda açılmaz) |
| `energy_laundry_eco` | Çamaşırı tam dolu ve 30 °C'de yıka | 10 | 12 sa / 1 | Yurt çamaşırhanesi | ✅ | ~0,5 kWh/yıkama |
| `energy_dorm_check` | Yurttan çıkarken oda kontrolü: ışık, ısıtıcı, şarj aletleri kapalı | 5 | 12 sa / 1 | Yurt kat çıkışı | ✅ | ~0,3 kWh/gün |

### 03 · Döngüsel Kampüs (kitap, cihaz, eşya dolaşımda kalsın)
| Kod | Görev | Puan | Cooldown / günlük | QR yeri | ≤5 dk | Tahmini etki |
|-----|-------|------|-------------------|---------|-------|--------------|
| `circ_book_give` | Kitabını takas rafına bırak | 20 | 1 sa / 1 | Kütüphane takas rafı | ✅ | 1 yeni kitap alımı önlenir (~3 kg CO₂e) |
| `circ_book_take` | Yeni almak yerine takas rafından kitap al | 10 | 24 sa / 1 | Kütüphane takas rafı | ✅ | Öğrenciye kitap parası kalır |
| `circ_device_return` | Ödünç cihazı (hesap makinesi, şarj aleti, laptop) zamanında iade et | 15 | 12 sa / 1 | Kütüphane/IT ödünç masası | ✅ | 1 gereksiz cihaz alımı önlenir |
| `circ_furniture_give` | Eşya/mobilyanı (lamba, sandalye, mini buzdolabı) yeniden kullanım deposuna devret | 30 | 24 sa / 1 | Yeniden kullanım deposu | ❌ (~10 dk) | ~10 kg eşya çöpe gitmez |

**Puan dengesi:** Yemek fişi 100, çamaşırhane fişi 60 puan. Tipik gün (2× boş tabak + son çıkan + ortak salon) ≈ 40 puan
→ ~2,5 günde bir yemek fişi. Rakamlar `seed` dosyasından değiştirilebilir.

**Etki varsayımları (hepsi tahmin, sunumda "tahmini" diye etiketle):** gıda israfı ≈ 2,5 kg CO₂e/kg;
şebeke elektriği ≈ 0,6 kg CO₂/kWh; porsiyon ≈ 0,4 kg; ışık+klima açık boş salon ≈ 1 kW.

**Bilinen sınır (sunumda söylenecek):** QR okutmak kişinin orada olduğunu kanıtlar, eylemi yaptığını değil
(ör. ışığı gerçekten kapattı mı). Cooldown + günlük limit kötüye kullanımı sınırlar ama onur sistemine dayanır.

### Kapsam dışı bırakılanlar (track'lere uymuyor)
Genel geri dönüşüm, kendi bardağını getirme (ambalaj atığı, gıda israfı değil), bisiklet/toplu taşıma, ağaç dikme,
merdiven kullanma. Not (Alp): `mobile/src/mocks/data.ts`'teki "Geri dönüşüm" ve "Kendi bardağınla kahve" örnekleri
bu yüzden backend'de yok; mock'u yukarıdaki kodlarla değiştirmek istersen ör. `food_clean_plate` kullan.

## Harcama (fişler)
- Yemek fişi
- Çamaşırhane fişi
- (İsteğe bağlı) kafe/kırtasiye fişi

## MVP (15:15'e kadar kesin olacaklar)
1. Giriş / kayıt
2. Ana ekran: EcoPoint bakiyesi + son hareketler
3. QR okut → puan kazan
4. Fiş kataloğu → puanla al → fiş kodu/QR göster ("Kullanıldı" işaretle)
5. Sunum (slaytlar + demo senaryosu)

## Oyun özellikleri
Eco Jackpot, Eco Streak, Eco Level, Dorm Wars, Eco Sponsor ve Eco Lottery kuralları [backend planında](../backend/PLAN.md) yer alıyor.

## Kapsam dışı
İşletme paneli, gerçek ödeme, push bildirim, çoklu kampüs.

### Yurt odası elektriği
Kapanmış ayın son sayaç değerinden ilk değer çıkarılır. Oda toplamı 100 kWh altında kalırsa kayıtlı her öğrenci 50 EcoPoint kazanır. Eşikte ödül yoktur. Yurt yönetimi sınırı ve puanı dönem kaydında değiştirebilir.
