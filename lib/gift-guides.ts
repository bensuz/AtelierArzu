// Dizideki sıra rehberdeki kart sırasıdır. Seçimlerde ürün URL'sinin son kısmını kullanın.
// Fiyat ve stok katalogdan okunur. İlk yayımlanmış seçim kapakta gösterilir.
export const giftGuide = {
  title: "Hediye Rehberi",
  seoTitle: "Hediye Rehberi · Özel Günler İçin El Örgüsü Çantalar",
  description: "Yılbaşı, Sevgililer Günü, Anneler Günü ve doğum günü için el emeği çanta önerileri. Sevdiğiniz kişinin tarzına ve çantasını nasıl taşıdığına göre seçin.",
  intro: "Hediye alacağınız kişi çantasını omzuna mı asıyor, yoksa elinde mi taşıyor? Bir de en çok giydiği paltonun rengini biliyorsanız seçim epey kolaylaşır.",
  shipping: "Hazırlık süresi çantanın kargoya verilişine kadar geçen süredir. Hediyeyi belli bir tarihte verecekseniz siparişten önce modeli, şehri ve tarihi yazın, birlikte planlayalım."
};

type Occasion = {
  slug: string;
  title: string;
  description: string;
  intro: string;
  note: string;
  picks: { slug: string; reason: string }[];
};

export const occasions: Occasion[] = [
  {
    slug: "yilbasi-hediyeleri",
    title: "Yılbaşı Hediyeleri",
    description: "Yılbaşı için kırmızı örgü çantalardan zincir askılı modellere uzanan hediye fikirleri. Yeni yıl akşamında ve sonrasında kullanabileceği bir çanta seçin.",
    intro: "Yılbaşı sofrasında herkesin yerini küçük bir hediyeyle işaretlemeye ne dersiniz? Kırmızı bir çanta, sapına bağlanmış bir isim kartı… Daha paketi açmadan kimin nerede oturacağı belli.",
    note: "Birlikte yeni yılda yapmak istediğiniz ilk şeyi küçük bir kâğıda yazıp çantaya koyun. Ocak ayında bir pazar kahvaltısı bile güzel bir başlangıç.",
    picks: [
      { slug: "luna", reason: "Koyu renk bir paltonun üzerinde yuvarlak, kırmızı bir çanta." },
      { slug: "rosso", reason: "Yazı özleyenlere nar çiçeği renginde file örgü." },
      { slug: "viola", reason: "Akşam yemeği için kısa saplı, mor bir clutch." },
      { slug: "mila", reason: "Altın rengi takılarına eşlik edecek ince zincirli bir model." },
      { slug: "flora", reason: "Kışın da çiçekli desenlerden vazgeçmeyenlere." },
      { slug: "siena", reason: "Krem ve kahverengi atkılarına uyacak çizgili bir çanta." }
    ]
  },
  {
    slug: "sevgililer-gunu-hediyeleri",
    title: "Sevgililer Günü Hediyeleri",
    description: "14 Şubat’ta sevgiliye el emeği bir hediye arıyorsanız çiçek motifli Flora, kırmızı Luna ve pembe gri Livia’yı renk ve askılarına göre karşılaştırın.",
    intro: "Birlikte çekildiğiniz birkaç fotoğrafa bakın. Hep aynı renk hırka mı var üstünde, omzunda yine o uzun askılı çanta mı? Sevgilinize hediye seçerken en iyi ipucu bazen o fotoğrafta.",
    note: "İlk buluşmanızdan bir fotoğrafı bastırıp arkasına o günden aklınızda kalan bir cümleyi yazın. Çantanın içinde bulsun.",
    picks: [
      { slug: "flora", reason: "Bir buket yerine, askısına kadar çiçeklerle örülü Flora." },
      { slug: "luna", reason: "Kırmızıyı sevenlere, kenarları kabartılı yuvarlak bir model." },
      { slug: "livia", reason: "Gri giyinmeyi sevenlere küçük pembe yelpazeler." }
    ]
  },
  {
    slug: "anneler-gunu-hediyeleri",
    title: "Anneler Günü Hediyeleri",
    description: "Annenize el örgüsü bir çanta seçerken günlük alışkanlıklarından yola çıkın. Çift saplı, büzgülü ve uzun askılı üç modelin ayrıntılarını inceleyin.",
    intro: "Annenizle son yürüyüşünüzü düşünün. Çantasını koluna mı takmıştı, omzuna mı asmıştı? Onun alışkanlıklarına göre seçebileceğiniz modelleri bir araya getirdim.",
    note: "Annenizin sevdiği çantayı düz bir zemine koyup enini ve yüksekliğini ölçün. Aynı ölçülere yakın bir model için bana yazabilirsiniz.",
    picks: [
      { slug: "siena", reason: "İki sapı birlikte tutmayı sevenlere burgu saplı Siena." },
      { slug: "marina", reason: "Çantasının ağzını genişçe açmayı sevenlere büzgülü Marina." },
      { slug: "kakao", reason: "Uzun omuz askısı ve tek renk örgü tercih edenlere." }
    ]
  },
  {
    slug: "dogum-gunu-hediyeleri",
    title: "Doğum Günü Hediyeleri",
    description: "Arkadaşınıza veya kardeşinize doğum günü hediyesi seçerken en sevdiği renklerden başlayın. Yeşil, kiremit ve mor tonlarında el örgüsü çantaları keşfedin.",
    intro: "Bir arkadaşım için çanta seçsem önce onunla özdeşleştirdiğim rengi düşünürüm. Hep sürdüğü o mor oje, hiç çıkarmadığı yeşil atkı ya da evindeki kiremit rengi saksılar…",
    note: "Hediyenin yanına o rengi neden seçtiğinizi anlatan bir not bırakın. Belki de yıllardır dikkat ettiğiniz o küçük ayrıntıyı ilk kez duyacak.",
    picks: [
      { slug: "oliva", reason: "Zeytin yeşiline yandan bakınca pembe ve mavi de karışıyor." },
      { slug: "terra", reason: "Toprak tonlarını sevenlere krem püsküllü, uzun askılı bir mini." },
      { slug: "viola", reason: "Mor ojesine eşlik edecek kısa saplı bir el çantası." }
    ]
  }
];
