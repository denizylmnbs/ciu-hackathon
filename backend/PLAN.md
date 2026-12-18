# EcoCampus backend · demo planı

## Mobil entegrasyon sırası

1. Fastify için `GET /health` ile bağlantıyı doğrula. Kayıt veya girişten alınan token ile `GET /api/me` çağır.
2. Ana ekranda `/progress` ile seviye, seri ve günün görevini göster. `/activities` sonucunda `verification` alanına göre QR veya bildirim akışını aç.
3. Örnek olarak `ECO-TREE-001` okut. Tarama yanıtındaki `awarded` ve `newBalance` değerlerini kullan. İkinci denemede günlük sınırı göster.
4. 50 puanla yemek fişi al, `/vouchers` listesinden göster ve kullan. Puan harcayınca seviye korunur.
5. `/dorms` listesinden yurt seç. `/sponsors` hedeflerine katkı yap, `/lotteries` ile çekilişe gir. Her harcamadan sonra bakiyeyi ve ilgili listeyi yenile.

[API sözleşmesi](../docs/API.md) ve [mobil tipleri](../mobile/src/api/types.ts) aynı alanları kullanır.

## Demo kuralları

- Görevli, fiziksel aktiviteyi gördükten sonra ilgili sabit QR'ı gösterir. Ödünç ve takasta her katılımcı kendi hesabından okutur. Oda doluluğunu, etkinlikte geçirilen süreyi ve eşya teslimini görevli kontrol eder.
- Yönetim arızaları Supabase'deki `reports` tablosunda inceleyebilir. Aşağıdaki sorguda gerçek bildirim kimliğini kullan. Onay için `true`, ret için `false` seç. Puan yalnızca ilk onayda yazılır.
- Jackpot her Kıbrıs gününün ilk sorgusunda aktif QR görevlerinden birini rastgele seçer. Aynı görev tüm kampüste gün boyunca üç kat taban puan verir.
- Eco Streak her 7 ardışık aktif günde bir 50 puan verir. Onaylanan bildirim onay tarihinde sayılır. Bonus üçle çarpılmaz.
- Ömür boyu kazanım eşikleri Bronze 0, Silver 100, Gold 250, Platinum 500 ve Diamond 1000 puandır.
- Dorm Wars seçilen yurttaki bütün kayıtlı öğrencilerin doğrulanmış kazanımını ve seri bonuslarını toplar, öğrenci sayısına böler. Yurt seçimi tek seferliktir. Geçmiş kazanımlar dahildir.
- Sponsor hedeflerinde fazladan ödeme engellenir. Aynı isteği tekrar yollarken aynı UUID kullanılmalıdır.
- Çekiliş 10 puan, kişi başı tek katılım. İlk kurulumdan 7 gün sonra kapanır. Sonraki ilk liste isteği kazananı kaydeder. Ödülü ekip teslim eder.

```sql
select id, location, description from public.reports where status = 'pending';
select public.review_report('<bildirim-uuid>', true);
```

### Operatör komutları

SQL Editor yerine sunucu bilgisayarında `backend/` içinden çalıştırılabilir. Çekiliş komutu için önce Supabase SQL Editor'da `supabase/migrations/0005_operator.sql` dosyasını bir kez çalıştır.

```bash
npm run op -- reports              # bekleyen arıza bildirimleri
npm run op -- approve <bildirim-id> # onayla, puanı yaz
npm run op -- reject <bildirim-id>  # reddet
npm run op -- lotteries            # çekilişler, katılımcı sayısı, kazanan
npm run op -- draw matara          # açık çekilişi şimdi kapat, kazananı seç (geri alınamaz)
```

Canlı çekiliş: öğrenci telefondan çekilişe katılır, `draw` çalıştırılır, Topluluk sekmesi yenilenir. Kazanan tüm katılımcılar arasından rastgele seçilir; demo verisindeki öğrenciler de katılımcıdır.

## Kontroller

- Lokal PostgreSQL test veritabanında migration'lardan sonra `psql -v ON_ERROR_STOP=1 -f supabase/test_game.sql` çalıştır. Test, geçici kayıtları geri alır.
- Demo öncesi telefondan sağlık kontrolü, QR kamera testi ve fiş ekranı provası yap. Ağ değişirse bilgisayarın Wi-Fi IP adresini güncelle.
- Yeni QR görevlerini `src/seed.ts` içindeki `qrTasks` listesine ekleyip `npm run seed` çalıştır. Eski bir görevi kaldırmak için `activity_types.is_active` değerini false yap.
