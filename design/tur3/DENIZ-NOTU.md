# Deniz'e not · Tur 3 tasarım teslimi

Ali'den (tasarım). Kısa tutuldu. Backend koduna, migration'lara ve canlı veritabanına dokunulmadı; API'ye bağlanılmadı.

## Durum
- Repodaki `docs/API.md` **tüm dallarda hâlâ v0** (main, mobile, backend, design). Tasarım, bana iletilen **v1 kopyasıyla** yapıldı.
  → Rica: v1'i `docs/API.md`'ye sen işle, Alp ile aynı metinden çalışalım.
- `0005_events_weekly` ve `0006_event_notifications` migration'ları **hiçbir uzak dalda yok** (yalnız 0001–0004). Hedef Supabase'e uygulandıklarını veya API'nin dağıtıldığını varsaymadım. Saha testi bu ikisi uygulanınca yapılabilir.

## v1'de belirsiz kalanlar (tasarım bunları bekliyor)
| # | Konu | Prototipte ne yaptım | Senden istenen |
|---|---|---|---|
| 1 | `competition.previousWinners` satır biçimi (v1 örneği boş dizi) | VARSAYIM: `people:[{publicId,name,points}]`, `dorms:[{id,name,average}]` | Gerçek biçim. Ekranda ad gerekiyor; ek istek atmadan gösterebilmeliyiz. Eşit liderlerin hepsi gelir mi? |
| 2 | `upcoming` bildirim `message` metni (v1 yalnız "Etkinlik başladı." örneği veriyor) | VARSAYIM: "Yeni etkinlik duyuruldu." | Sunucunun döndüğü gerçek metin |
| 3 | `POST /vouchers/confirm` yanıtı ağda kaybolursa | Görevliye "Onay gönderilemedi; kaydedilip kaydedilmediği belli değil, fişi yeniden tara" diyoruz | Yeniden taramada 409 `already_used` gelecek. Aynı görevlinin kendi onayı mı, başkasınınki mi ayırt edilebilir mi? Yeni alan uydurmadım; yalnız soru |
| 4 | Fakültesi olmayan öğrencide `GET /leaderboard?scope=faculty` | Genel liste geliyor varsayıp altına sabit not yazdım | Yanıt hangi kapsamı döndürdüğünü söylüyor mu? Söylemiyorsa not sabit kalır |
| 5 | Yurt seçme ucu v1 metninde yok | Prototipte geçici ad `PUT /me/dorm`, 409 `dorm_locked` | Gerçek uç ve hata kodu (mevcut mobil hangisini kullanıyorsa) |
| 6 | Hafta başında hiç puanı olmayan yurtlar `GET /dorms`'ta | Ekranda puanı 0 olan yurda sıra/madalya göstermiyorum | 0 puanlı yurtlar `rank: 1` mi gelir, `null` mı? |
| 7 | `GET /progress` (seviye, ömür boyu kazanım, seri, jackpot) | v0'daki gibi kullandım | v1'de değişti mi? |
| 8 | `GET /activities` doğrulama alanı | Oluşturma formunda yalnız QR türleri listeleniyor (`verification === "qr"` varsayımı) | Alanın gerçek adı/değeri |

## Saha testi için test verisi isteği (gerçek kullanıcı verisi DEĞİL)
Test ortamında, gerçek öğrenci olmayan hesaplarla:
- 2 öğrenci: A (fakülteli, yurtlu), B (fakültesiz, yurtsuz); 1 organizatör; 2 görevli.
- Sıralamada aynı haftalık puanla **14. sırada iki aynı görünen ad** (farklı publicId, farklı aktivite geçmişi), sonraki sıra 16.
- Yurtlar: 200 puan/10 üye ve 300 puan/20 üye; bir üyesiz yurt.
- Etkinlik: biri test anında devam eden, biri ~15 dk sonra başlayan.
- Fişler: biri 8 karakterli aktif, biri 32 karakterli aktif, biri kullanılmış.
- Kodları ve şifreleri sohbete yazma; test telefonlarına sen gir.

Soru olursa Ali'ye yaz; tasarım tarafı `design/tur3/` altında.
