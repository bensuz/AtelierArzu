# Arzu’dan · INBOX kurulum ve işletim notları

**Durum** — Kod hazır. Cloudflare Email Routing test edildi. SPF, DKIM ve DMARC doğrulandı. INBOXNotify hesap incelemesi sürüyor. Gönderim ve bülten kapalı. Bu rehberdeki kontroller tamamlanmadan gerçek kişi verisi kullanmayın.

## 1. Hesap ve alan adı

- [INBOX pazarlama](https://useinbox.com/tr/fiyatlar) ile [INBOX Notify](https://useinbox.com/tr/fiyatlar-notify) erişimlerini ayrı kontrol edin. Ücretsiz hesapta işlemsel API, kişi API’si, otomasyon tetikleyicileri ve gönderim sınırlarını teyit edin. [İYS entegrasyonu](https://useinbox.com/tr/fiyatlar-iys) ayrı bir hizmettir. Bu uygulama doğrudan İYS API’sine bağlanmaz.
- [Türkiye kontrol listesini](../turkiye-uyum.md) tamamlayın. Her iki üründe de veri konumunu, günlükleri, alt işleyenleri, posta kutusunu ve olası yurt dışı erişimini inceleyin. Alan adı, işletme adresi, iletişim bilgileri ve metin sürümünü kesinleştirin. Önerilen adresleri onay olmadan kullanmayın.
- Her iki panelde de göndericiyi doğrulayın. DNS sağlayıcısına paneldeki DKIM, SPF ve varsa diğer doğrulama kayıtlarını aynen girin. Aynı ad için birden fazla SPF kaydı oluşturmayın. Mevcut gelen posta MX kayıtlarını koruyun. DMARC hizalamasını doğrulayın.
- İlk kurulumda site ve eşitleme işi için [ortam değişkenlerini](../../.env.example) ayrı gizli alanlara girin. Şifreleri, tokenları ve müşteri listesini sohbete, tarayıcıya veya Git’e taşımayın.

## 2. Site ve INBOX Notify

1. [Resmî API belgesindeki](https://reference.useinbox.com/) INBOXNotify → Send Email işlemi kullanılır. Panelde gönderici aktif olmalıdır. Vercel Production içinde INBOX_FROM ve BUSINESS_EMAIL için iletisim@arzudan.com.tr kullanın. Özel Gmail hedefini yalnız Cloudflare yönlendirmesinde tutun. Gelen ve giden posta kuralları ayrı olduğundan aynı adresten gelen bildirimin dağıtımını sınayın.
2. Sunucuda INBOX_NOTIFY_TOKEN (geçerli Bearer değeri, öneksiz) veya INBOX_NOTIFY_EMAIL ve INBOX_NOTIFY_PASSWORD tanımlayın. İlk seçenek önceliklidir. Kısa ömürlü tokenı kalıcı anahtar gibi saklamayın. İkinci yöntemde her talep için POST /token çağrısından alınan oturum yalnız o gönderimlerde kullanılır. Sağlayıcı farklı türde anahtar verirse sözleşmesini doğrulamadan kullanmayın.
3. POST /notify/v1/send ile önce işletmeye sonra müşteriye iki ayrı ileti gönderilir. Belgelenmiş alanlar from, to, subject ve htmlContent. Yanıt için işletme bildirimindeki müşteri adresini kullanın. Müşteriye form mesajı kopyalanmaz. Yalnız HTTP başarısı ile birlikte resultStatus true kabul edilir. Hatalı veya belirsiz ilk yanıtta ikinci ileti gönderilmez. İkinci ileti doğrulanamazsa 202 döner. Otomatik tekrar yoktur.
4. [Vercel Firewall](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting-sdk) için önce plan ve maliyeti onaylayın. Firewall → Configure → New Rule → @vercel/firewall üzerinden arzudan-enquiry kimliğini seçin. Önerilen başlangıç kuralı sabit 60 saniyede 1 istek, aşımda 429. Kuralı yayımlayıp CONTACT_RATE_LIMIT_ID değerini aynı kimliğe ayarlayın. En az 32 karakterlik rastgele CONTACT_SECRET tanımlayın. IP ve e-posta adresinin anahtarlı özeti ayrı sayaçlara gider. Geçerli talep başına en fazla iki kontrol yapılır. Form içeriği WAF anahtarına eklenmez. Sayaçlar bölgeseldir. Ortak IP ve pencere sınırlarını test edin. Kural yoksa, IP bulunamazsa veya hizmet hatasında gönderim yapılmaz.
5. Yalnız doğrulamalardan sonra LEGAL_APPROVED, DATA_TRANSFERS_APPROVED ve ENQUIRIES_ENABLED değerlerini true yapıp yeniden derleyin. KVKK metni yayımlanmış olmalıdır. Vercel önizlemeleri kapalıdır. Kontrollü adreslerle iki iletiyi ve 429 davranışını doğrulayın. Gizli değerleri NEXT_PUBLIC_ ile tanımlamayın.
6. [Cloudflare Free](https://developers.cloudflare.com/waf/rate-limiting-rules/) bir kural içerir. DNS ve posta yönlendirmesi tek başına site isteklerini korumaz. Proxy ve doğrudan Vercel erişimini kısıtlama ayrı değerlendirme gerektirir. Bu alternatif etkinleştirilmedi. Turnstile eklenmedi.
7. Yalnız bülten için [veritabanı şemasını](../../lib/contact/schema.sql) uygulayın. Pazarlama izni kayıtları iletişim formundan bağımsızdır.
8. Doğrulama e-postasında bağlantı değiştirme ve açılma takibini kapatın. Adresin # sonrasındaki 24 saatlik kodun korunduğunu doğrulayın. E-postadaki bağlantıyı açmak tek başına kayıt oluşturmaz. Sayfada ayrıca onay gerekir.

## 3. İYS ve kişi eşitlemesi

- INBOX’ta yalnız bu marka için başlangıçta boş, ayrı bir liste oluşturun. Liste kimliğini hem sitede hem özel görevde INBOX_LIST_ID olarak tanımlayın. Listeyi paylaşmayın ve geçmiş müşteri adreslerini eklemeyin. Geçiş sonrasında liste kimliğini değiştirirseniz mevcut üyelikleri ayrıca eşleştirin.
- İki izni ve e-posta adresini doğrulayan kişi önce yalnızca yerel izin defterine kaydedilir. Sorumlu kişi aşağıdaki sorguyla bekleyen kayıtları her gün kontrol eder. İYS onay ve retlerini yasal süresinde işleyin. Çelişkide gönderimi durdurun. Yalnızca ilgili kaydın İYS işlemi doğrulandıktan sonra zaman damgasını yazın. İkinci sorguda $1, doğrulanan olayın kimliğidir.

```sql
SELECT id, email, full_name, channel, action, source, requested, occurred, version, wording
FROM newsletter_events WHERE iys_recorded_at IS NULL ORDER BY occurred;

UPDATE newsletter_events SET iys_recorded_at = now()
WHERE id = $1 AND iys_recorded_at IS NULL;
```

- Sadece özel görev için güncel INBOX_API_TOKEN sağlayın. Alternatif olarak INBOX_ACCOUNT_EMAIL ve INBOX_ACCOUNT_PASSWORD ile görev başlangıcında /token kullanılır. Sabit token önceliklidir ve süresi dolduğunda yenilenmelidir. Hesap parolasını web sunucusuna vermeyin. Görev için ayrıca DATABASE_URL, INBOX_LIST_ID, CONSENT_VERSION ve siteyle aynı onay bayrakları gerekir. Komut ortam değişkenlerini çalıştıran süreçten alır, .env.local dosyasını kendiliğinden okumaz.
- Onaylardan sonra özel görev çalıştırıcısında `npm run inbox:sync` çalıştırın. Liste hacmi ve API kotasına uygun sıklıkta, örneğin saatte bir ve her kampanyadan önce çalışacak şekilde zamanlayın. Aynı anda tek çalıştırma planlayın. Görev bilinen her kişi için durum sorgular. Adres içerebilen API yollarını günlüklerden çıkarın. [INBOX API referansı](https://reference.useinbox.com/)
- Yalnızca son olayı doğrulama olan, izin metni ve sürümü eşleşen, İYS kaydı tamamlanmış yeni e-posta adresleri aktarılır. Ad soyad ve soru içeriği INBOX pazarlama listesine gönderilmez. Kayıtlı kişiler kendiliğinden yeniden abone yapılmaz. Kişi sorgusunda belgelenmemiş hata yanıtları aktarımı durdurur. Onaylı test hesabında bulunmayan kişinin 404 yanıtını ve yeni kişi oluşturulduğunda dönen kimliği kontrol edin.
- INBOX genel abonelikten çıkış durumunu (3) yerel ret olarak kaydederiz. Buradaki zaman, ret durumunun saptanma zamanıdır. Asıl ret zamanını panelden ayrıca kontrol edin. Listeye özgü çıkış, panelden silme, şikâyet ve geri dönen adresleri ayrıca inceleyin. Retleri İYS’ye bildirin. İYS veya e-posta üzerinden gelen retleri hemen panelde engelleyin ve yerel deftere yeni bir withdrawn olayı olarak gerçek zaman ve kaynakla kaydedin. Eşitleme, eşleşmiş aktif kişilere bu retleri de uygular. Ret takibi için NEWSLETTER_ENABLED kapalıyken de görev çalışabilir. Hukuki veya aktarım izni geri alınırsa görevi durdurun ve retleri elle yönetin.
- Sonuçta added, withdrawn ve suppressed değişiklik sayılarını gösterir. review veya failed sıfırdan büyükse komut hata koduyla biter. Kampanyaları durdurun ve panel ile defteri karşılaştırın. Mevcut kişi, kayıp kişi, geçersiz durum veya belirsiz bağlantı hatasında otomatik yeniden kayıt yapmayın. Görev e-posta göndermez ancak panelde etkin bir akış listeye eklenmeyle tetiklenebilir.

## 4. İki düzenlenebilir kampanya taslağı

INBOX editöründe içerik bloklarını düzenleyin veya aşağıdaki dosyalardaki metinleri sürükle-bırak editörüne aktarın. Her taslağa panelin yerleşik ücretsiz abonelikten çıkma bağlantısını, doğrulanmış gönderici kimliğini, gereken yasal bilgileri ve onaylı iletişim kanalını ekleyin. Bunlar yalnızca gövde taslaklarıdır.

| Gönderim | Konu | Zaman |
| --- | --- | --- |
| [Karşılama](hos-geldiniz.html) | Arzu’dan haberlerine hoş geldiniz | İYS kontrolünden sonra listeye ilk eklenme |
| [Atölyeden](atolyeden.html) | Bir çantayı örmeden önce ne düşünüyorum? | İlk mesajdan üç gün sonra, izin hâlâ geçerliyse |

[Karşılama akışı](https://useinbox.com/tr/eposta-pazarlama-otomasyonu/hosgeldin-eposta-akisi) veya [e-posta dizisi](https://useinbox.com/tr/eposta-pazarlama-otomasyonu/eposta-dizisi-eposta-akisi) kurarken yeniden girişi engelleyin. İkinci adımdan önce üyelik ve ret kontrolü yapın. İzin denetimi ve iptal akışı doğrulanamıyorsa otomasyonu açmayın. Özel gün ve koleksiyon gönderimlerini ayrıca panelde hazırlayın.

## 5. Açılış

Test için hukuki ve teknik onaydan sonra ayrı bir hesap ve kontrollü adres kullanın. Alıcı ayrımını, yanıtları, bağlantıyı, İYS bekleme aşamasını, ilk eklemeyi, tekrarlı çalıştırmayı ve iki gönderim arasında abonelikten çıkmayı deneyin. Gönderici hesabında gerçek teslimatı kontrol edin. Sitedeki mevcut yayın kapıları ve Sanity’de yayımlanmış KVKK metni zorunluluğu korunur. Üretim için ayrıca onay alın.
