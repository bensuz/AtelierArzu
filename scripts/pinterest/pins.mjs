// Pin listesi. crop: [x, y, genişlik], kaynak fotoğrafın pikselleriyle. Yükseklik şablondan hesaplanır.
// photo: Sanity'deki görsel sırası (0 = ana görsel). Sıra yayın sırasıdır.
const B = {
  all: "El Örgüsü Çantalar",
  style: "Örgü Çanta Kombinleri",
  love: "Sevgililer Günü Hediyeleri",
  gift: "El Emeği Hediye Fikirleri",
  summer: "Yazlık Örgü Çantalar",
  detail: "Örgü Detayları ve Motifler"
};
const product = (slug, board, photo, crop, line, title, description, keywords) =>
  ({ id: `${slug}-urun`, type: "product", slug, board, photo, crop, line, title, description, keywords });
const detail = (slug, photo, crop, line, title, description, keywords) =>
  ({ id: `${slug}-detay`, type: "detail", slug, board: B.detail, photo, crop, line, title, description, keywords });
const style = (id, slug, photo, crop, line, title, description, keywords, textAt) =>
  ({ id, type: "style", slug, board: B.style, photo, crop, line, title, description, keywords, textAt });
const trio = (id, board, path, items, line, title, description, keywords) =>
  ({ id, type: "trio", board, path, items, line, title, description, keywords });

// Hediye pinlerinde ilk çanta büyük (tall), diğer ikisi küçük (small) kadrajda.
const tall = {
  flora: ["flora", 0, [200, 0, 780]], siena: ["siena", 0, [170, 0, 805]],
  oliva: ["oliva", 0, [145, 0, 805]], mila: ["mila", 0, [270, 0, 780]]
};
const small = {
  luna: ["luna", 0, [235, 0, 885]], livia: ["livia", 0, [235, 0, 885]], kakao: ["kakao", 0, [160, 0, 915]],
  marina: ["marina", 3, [140, 0, 885]], terra: ["terra", 0, [160, 0, 915]], viola: ["viola", 0, [160, 40, 800]],
  rosso: ["rosso", 0, [130, 0, 915]], flora: ["flora", 0, [150, 0, 885]]
};

// Ürün pinlerinin zemini. Renkler sitenin paletinden.
export const tones = {
  flora: "cream", mila: "cream", marina: "cream", kakao: "sand", siena: "sand",
  livia: "blush", viola: "blush", luna: "burgundy", rosso: "burgundy", terra: "clay", oliva: "sage"
};

export const pins = [
  trio("sevgililer-gunu", B.love, "/sevgililer-gunu-hediyeleri", [tall.flora, small.luna, small.livia],
    "14 Şubat için üç örgü çanta",
    "Sevgililer Günü hediyesi: el örgüsü üç çanta",
    "Bir buket yerine çiçeklerle örülü Flora, kırmızıyı sevenlere yuvarlak Luna, gri giyinenlere pembe yelpazeli Livia. Üçünü de evimde, tek tek örüyorum.",
    "sevgililer günü hediyesi, sevgiliye hediye, el örgüsü çanta, 14 şubat hediye"),
  product("flora", B.all, 0, [0, 15, 1122], "Askısına kadar çiçek motifli omuz çantası",
    "Çiçek motifli el örgüsü omuz çantası: Flora",
    "Flora’nın koyu zemininde renk renk çiçekler yan yana. Her birini ayrı ayrı örüyorum. Çiçekler gövdenin bittiği yerde askı boyunca devam ediyor.",
    "çiçekli örgü çanta, el örgüsü çanta, omuz çantası, tığ işi çanta"),
  product("luna", B.love, 0, [0, 60, 1122], "Kırmızı yuvarlak omuz çantası",
    "Kırmızı yuvarlak örgü çanta: Luna",
    "Luna’nın kırmızı gövdesi iç içe halkalardan oluşuyor. Ortadaki küçük halkadan başlayıp dışa doğru örüyorum. Sevgililer Günü’nde kırmızıyı sevenlere.",
    "kırmızı çanta, yuvarlak çanta, sevgililer günü hediyesi, örgü çanta"),
  detail("flora", 0, [290, 450, 620], "Her çiçeği ayrı ayrı örüyorum",
    "Flora’nın örgü çiçeklerine yakından bakın",
    "Birinin ortası sarı, ötekininki krem. Lacivert bir çiçeğin yanına turuncu, hemen üstüne gül kurusu geliyor. Aralarda koyu renk örgü yer yer görünüyor.",
    "örgü çiçek motifi, tığ işi motif, çiçekli örgü çanta"),
  style("oliva-kombin-beyaz-tisort", "oliva", 2, [60, 0, 965], "Beyaz tişört, kot ve zeytin yeşili",
    "Beyaz tişört ve kotla zeytin yeşili örgü çanta",
    "Oliva’nın iki sapını birlikte omzunuza alabilirsiniz. Beyaz tişört ve kotla zeytin yeşili örgü iyice belirginleşiyor.",
    "örgü çanta kombini, yeşil çanta kombini, tote çanta, günlük kombin"),
  product("livia", B.love, 0, [0, 0, 1122], "Pembe ve gri motifli omuz çantası",
    "Pembe ve gri motifli el örgüsü çanta: Livia",
    "Livia’da gri ve pembe yelpazeler, ayrı ayrı örülen karelerin içinde birbirini izliyor. Karelerin birleştiği çizgiler ön yüzde çapraz bir desen oluşturuyor.",
    "pembe gri çanta, motifli örgü çanta, sevgiliye hediye, omuz çantası"),
  product("viola", B.all, 0, [75, 165, 960], "Kısa saplı mor örgü clutch",
    "Mor örgü clutch çanta: Viola",
    "Viola’nın mor örgüsünde geniş ilmekler çapraz geçerek küçük kareler oluşturuyor. Yuvarlak hatlı gövdenin üzerinde aynı renkte, sıkı sıkı sarılmış kısa bir sap var.",
    "mor çanta, örgü clutch, el çantası, el örgüsü çanta"),
  detail("luna", 0, [430, 480, 610], "Ortadaki küçük halkadan başlıyor",
    "Luna’nın dairesel örgüsü yakından",
    "Luna’ya tam ortadaki küçük halkadan başlıyorum. Tığla döne döne ördükçe daire büyüyor, dıştaki kabartılı sıra küçük kıvrımlar oluşturuyor.",
    "dairesel örgü, tığ işi çanta, yuvarlak örgü çanta"),
  trio("dogum-gunu", B.gift, "/dogum-gunu-hediyeleri", [tall.oliva, small.terra, small.viola],
    "Doğum gününe sevdiği renk",
    "Doğum günü hediyesi: rengine göre örgü çanta",
    "Yeşili sevene Oliva, toprak tonlarını sevene Terra, mor ojesinden vazgeçmeyene Viola. Hediyenin yanına o rengi neden seçtiğinizi anlatan bir not bırakın.",
    "doğum günü hediyesi, kadına hediye, arkadaşa hediye, el emeği hediye"),
  product("marina", B.summer, 3, [0, 60, 1122], "Lacivert dalgalı, büzgülü yazlık çanta",
    "Lacivert dalgalı büzgülü yazlık çanta: Marina",
    "Marina’nın kum rengi gövdesinde iki sıra lacivert dalga var. Çantanın ağzını büzen lacivert kordonun iki ucunda da ahşap boncuklar sallanıyor.",
    "yazlık çanta, hasır çanta, büzgülü çanta, örgü çanta"),
  product("mila", B.all, 0, [0, 60, 1122], "Zincir askılı taba örgü çanta",
    "Zincir askılı taba rengi örgü çanta: Mila",
    "Mila’nın taba rengi kapağında ilmekler yan yana küçük başaklar gibi sıralanıyor. Sık örgüye altın tonunda ince bir zincir eşlik ediyor.",
    "taba çanta, zincir askılı çanta, örgü çanta, omuz çantası"),
  detail("livia", 0, [390, 380, 590], "Kareler çapraz bir çizgide buluşuyor",
    "Livia’nın pembe ve gri kare motifleri",
    "Önce her kareyi kendi ortasından başlayarak örüyorum. Gri ilmeklerin arasına bir sıra pembe yelpaze giriyor. Kareleri birleştirince pembe kenarlar ortada buluşuyor.",
    "granny square çanta, kare motif, tığ işi motif, pembe gri örgü"),
  style("viola-kombin-aksam", "viola", 0, [130, 0, 874], "Siyah bir elbisenin yanına mor",
    "Akşam kombini için mor örgü clutch",
    "Viola’yı elde, sapından tutarak taşıyabilirsiniz. Siyah bir elbiseyle örgünün hafif parlaklığı, kırık beyaz bir gömlekle morun açık tonları öne çıkıyor.",
    "akşam çantası, mor clutch kombini, siyah elbise kombini, el çantası", "top"),
  product("siena", B.all, 0, [0, 60, 1086], "Çizgili, örgü çiçekli omuz çantası",
    "Ekru ve kahverengi çizgili örgü çanta: Siena",
    "Siena’nın ekru ve koyu kahverengi çizgileri arasına küçük bir örgü çiçek yerleşiyor. Burgu sapların ön yüzdeki uçları birer püskülle bitiyor.",
    "çizgili çanta, hasır çanta, püsküllü çanta, el örgüsü çanta"),
  trio("hediye-bulucu", B.gift, "/hediye-rehberi#hediye-bulucu", [tall.mila, small.rosso, small.flora],
    "Üç soruda ona uygun çantayı bulun",
    "Hangi çantayı hediye almalı? Üç soruda bulun",
    "Kimin için seçiyorsunuz, nasıl bir tarzı var ve bütçeniz ne kadar? Hediye rehberindeki üç soruyla size uygun el örgüsü çantaları görün.",
    "hediye fikirleri, kadına hediye, el emeği hediye, çanta hediye"),
  product("terra", B.all, 0, [0, 110, 1086], "Krem püsküllü kiremit rengi mini çanta",
    "Kiremit rengi püsküllü mini çanta: Terra",
    "Terra’nın kiremit rengi gövdesi dar ve uzun. Yuvarlak kapağındaki üç krem çizgi iç içe kıvrılıyor, en alttakinin altından bir püskül sarkıyor.",
    "kiremit rengi çanta, mini çanta, püsküllü çanta, örgü çanta"),
  detail("mila", 0, [350, 560, 520], "İlmekler küçük başaklar gibi",
    "Mila’nın kabartılı başak deseni",
    "Kapağın üzerinde bir sağa bir sola yatan ilmekler üst üste kabartılı sıralar oluşturuyor. Gövdeyi tek renk taba iple örüyorum.",
    "başak deseni, kabartmalı örgü, tığ işi desen, taba örgü çanta"),
  product("rosso", B.summer, 0, [0, 90, 1086], "Nar çiçeği kırmızısı file çanta",
    "Nar çiçeği kırmızısı file örgü çanta: Rosso",
    "Rosso’nun file örgüsü yukarı doğru daralıp sapa dönüşüyor. Gövdeyle tek parça örülen kalın sapın ortasında oval bir açıklık kalıyor.",
    "file çanta, kırmızı yazlık çanta, örgü çanta, plaj çantası"),
  style("oliva-kombin-yandan", "oliva", 3, [0, 0, 1024], "Önden yeşil, yandan rengârenk",
    "Kot etekle renkli çizgili omuz çantası",
    "Oliva’yı yana çevirdiğinizde pembe, mavi, kırmızı ve krem çizgiler ortaya çıkıyor. Beyaz tişört ve kot etek bu renklere yer açıyor.",
    "kot etek kombini, renkli çanta, omuz çantası, örgü çanta kombini"),
  detail("siena", 0, [290, 560, 590], "İki burgu sap arasında bir çiçek",
    "Siena’nın örgü çiçeği ve püskülleri",
    "İki burgu sapın arasına ekru bir çiçek ördüm. Ortası koyu kahverengi. Altından sarkan küçük püskül, sap uçlarındakilerden biraz daha kısa.",
    "örgü çiçek, püskül detayı, burgu sap, tığ işi çanta"),
  product("kakao", B.summer, 0, [0, 80, 1086], "Kahverengi ajurlu omuz çantası",
    "Kahverengi ajurlu örgü omuz çantası: Kakao",
    "Kakao’nun sıcak kahverengi gövdesinde küçük ajurlar kare kare genişliyor. Yazın açık renk bir gömlekle bu küçük boşluklar daha iyi görünüyor.",
    "kahverengi çanta, ajurlu örgü, yazlık omuz çantası, örgü çanta"),
  product("oliva", B.all, 0, [0, 60, 1086], "Zeytin yeşili mini tote çanta",
    "Zeytin yeşili örgü mini tote çanta: Oliva",
    "Oliva önden bakınca zeytin yeşili, yandan bakınca rengârenk. Pembe ve mavi çizgiler gövdenin iki yanından çift sapın kenarlarına kadar uzanıyor.",
    "yeşil çanta, tote çanta, mini tote, el örgüsü çanta"),
  detail("marina", 4, [100, 0, 934], "Dalgalar, kordon ve ahşap boncuklar",
    "Marina’nın dalga deseni ve ahşap boncukları",
    "İki ince dalga yanlardan dönüp çantanın çevresini dolaşıyor. Kordonu çektiğinizde üst kenar küçük kıvrımlar hâlinde toplanıyor.",
    "dalga deseni örgü, ahşap boncuk, büzgülü çanta, tığ işi"),
  style("marina-kombin-yaz", "marina", 5, [100, 0, 934], "Beyaz bir yazlık elbiseyle",
    "Yaz kombini için kum ve lacivert örgü çanta",
    "Marina’yı beyaz bir yazlık elbise ya da lacivert bir tişörtle taşıyabilirsiniz. Kordonu önde gevşek bir fiyonkla bağlamak yeterli.",
    "yaz kombini, yazlık çanta, tatil çantası, beyaz elbise kombini"),
  trio("anneler-gunu", B.gift, "/anneler-gunu-hediyeleri", [tall.siena, small.marina, small.kakao],
    "Anneme hangi örgü çanta?",
    "Anneye hediye: el örgüsü üç çanta",
    "Annenizin alışkanlıklarından yola çıkın. İki sapı birlikte tutuyorsa Siena, ağzı geniş açılsın istiyorsa Marina, uzun askı seviyorsa Kakao.",
    "anneye hediye, anneler günü hediyesi, el emeği hediye, örgü çanta"),
  detail("terra", 0, [330, 540, 600], "Üç krem çizgi, bir püskül",
    "Terra’nın kavisli çizgileri ve püskülü",
    "Krem çizgilerin en kısası tam ortada, en uzunu kapağın dış kenarını takip ediyor. Püskülü de aynı açık renk iple bağlıyorum.",
    "püskül detayı, tığ işi çanta, kiremit rengi örgü"),
  detail("kakao", 0, [390, 340, 590], "Ortadaki küçük kareyi görün",
    "Kakao’nun kare kare genişleyen ajurları",
    "Dışa doğru her sırada ortadaki karenin çevresine bir sıra daha ajur ekleniyor. Köşelerdeki boşluklar çapraz bir çizgi gibi birbirini izliyor.",
    "ajur örgü, granny square çanta, tığ işi desen, kahverengi örgü"),
  detail("viola", 1, [520, 690, 420], "Aynı mor, ışıkta iki ton",
    "Viola’nın çapraz geçişli mor örgüsü",
    "İlmeklerin üstü yer yer lilaya çalıyor, aralarıysa koyu bir mürdüm rengine dönüyor. Geniş iplerin kesiştiği yerlerde deseni daha iyi görebilirsiniz.",
    "mor örgü, çapraz örgü deseni, el örgüsü clutch")
];
