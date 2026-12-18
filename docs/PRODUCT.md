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
