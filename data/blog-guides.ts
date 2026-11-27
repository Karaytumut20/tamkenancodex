export const blogGuides: Partial<Record<string, { description: string; body: string[]; faqs: { question: string; answer: string }[] }>> = {
  "akilli-ev-sistemleri-ile-guvenlik-nasil-artirilir": {
    description: "Kapı sensörü, su sızıntısı uyarısı ve akıllı ev otomasyonunda hangi işlevlerin internet kesildiğinde çalışması gerektiğini planlayın.",
    body: [
      "Akıllı ev güvenliğini olaylara göre planlayın. Giriş kapısı açıldığında telefonunuza bildirim gelmesi, su sensörü tetiklendiğinde vananın kapanması ve ev boşken aydınlatmanın belirli saatlerde çalışması farklı kurulumlar gerektirir.",
      "Kurulumdan önce kablosuz kapsama alanı ve cihazlar arası uyumluluğu kontrol edin. Özellikle kritik otomasyonların internet olmadan yerel ağda çalışıp çalışmadığını ve akıllı anahtarların elle kullanılabilir durumda kalacağını sorun.",
      "Kurulum sonunda gerçek bir senaryo ile test yapın. Bir kapı sensörünü açın, mobil bildirimi doğrulayın ve interneti kesip yerel kontrolü tekrar test edin. Evdeki herkesin aynı yönetici hesabına ihtiyacı olup olmadığını ayrıca değerlendirin.",
    ],
    faqs: [{ question: "Akıllı ev sistemi internet kesilince çalışır mı?", answer: "Yerel kontrolü destekleyen sistemler bazı işlevleri sürdürebilir. Uzaktan erişim ve bulut bildirimleri genellikle bağlantı gerektirir. Seçilen cihazlara göre test yapılmalıdır." }],
  },
  "arac-takip-sistemi-isletmelere-ne-saglar": {
    description: "Filo takibinde canlı konum, rota geçmişi, bölge uyarıları ve abonelik maliyetini araç sayınıza göre değerlendirin.",
    body: [
      "Araç takip sistemi, işletmenin araç konumunu ve geçmiş rotalarını tek panelde görmesini sağlar. Saha ekibi için en yakın aracı göreve yönlendirme, teslimat ekibi için varış saatini tahmin etme ve filo sorumlusu için belirli bir bölgeye giriş çıkışları izleme gibi farklı amaçlar vardır.",
      "Teklif alırken canlı konumun güncelleme aralığını, kapsama dışındaki kayıtların daha sonra senkronize edilip edilmediğini ve rota geçmişinin ne kadar süre saklandığını karşılaştırın. Cihaz, montaj, veri hattı ve yazılım maliyetlerinin ayrı ayrı belirtilmesini isteyin.",
      "Önce az sayıda araçla deneme yapın. Sürücü değişiminde hesabın veya araç atamasının nasıl yönetildiğini kontrol edin. Konum verisi için işletme içinde kimlerin erişeceğini ve hangi amaçla kullanılacağını belirleyin.",
    ],
    faqs: [{ question: "Tüm araçlar aynı cihazla takip edilebilir mi?", answer: "Araç tipi, besleme gerilimi ve kullanılacak özellikler uyumluluğu etkiler. Tekliften önce aracın marka, model ve kullanım biçimini paylaşın." }],
  },
  "dahua-kamera-sistemleri-hangi-alanlarda-kullanilir": {
    description: "Dahua kamera projesinde mağaza, fabrika, otopark veya konut için görüş açısı, aydınlatma ve kayıt cihazı seçimini planlayın.",
    body: [
      "Bir Dahua kamera seçerken önce izlenecek alanın amacını belirleyin. Mağaza girişinde geniş bir alanı görmek, otoparkta araç hareketini izlemek ve depoda belirli bir yükleme noktasını ayırt etmek farklı lens ve yerleşim kararları gerektirir.",
      "İç mekânda ters ışık ve tavandan montaj yüksekliğini, dış mekânda ise gece aydınlatması ile ürünün ortam koşullarına uygunluğunu kontrol edin. IP kamera kurulumunda ağ ve PoE kapasitesi, analog altyapıda ise mevcut koaksiyel hat ile kayıt cihazı uyumluluğu önemlidir.",
      "Teklifte tam model, kamera başına çözünürlük, kayıt cihazı kanal sayısı ve hedef kayıt süresi ayrı ayrı yazılmalıdır. Gece görüntüsü gibi kritik bir beklenti varsa kabul öncesinde örnek görüntü veya sahada test isteyin.",
    ],
    faqs: [{ question: "Aynı kamera modeli her alanda kullanılabilir mi?", answer: "Görüş mesafesi, lens açısı, ışık ve çalışma ortamı değiştikçe uygun kamera modeli de değişebilir." }],
  },
  "hikvision-kamera-sistemleri-nedir": {
    description: "Hikvision IP ve analog kamera sistemleri arasındaki kurulum farklarını ve kayıt cihazı seçerken kontrol edilecek özellikleri öğrenin.",
    body: [
      "Hikvision kamera sistemi, bir veya daha fazla kamera, kayıt cihazı ya da kayıt yazılımı ve bağlantı altyapısından oluşabilir. IP kameralar ağ üzerinden görüntü aktarır. Analog HD kurulumlarda görüntü çoğunlukla koaksiyel kablo üzerinden uyumlu bir kayıt cihazına gider.",
      "İlk kontrol mevcut altyapıdır. Ethernet kablosu olan yeni projelerde PoE üzerinden tek kabloyla güç ve veri taşınabilen modeller değerlendirilebilir. Koaksiyel hattın hazır olduğu projelerde uyumlu analog HD seçenekler kablo yenileme işini azaltabilir.",
      "Model seçerken lens açısını, gece aydınlatmasını, kayıt cihazının desteklediği çözünürlük ve kanal sayısını birlikte kontrol edin. Kurulum tesliminde yerel kaydı, uzaktan izlemeyi ve farklı kullanıcı izinlerini ayrı ayrı deneyin.",
    ],
    faqs: [{ question: "Her Hikvision kamera aynı kayıt cihazına bağlanabilir mi?", answer: "Hayır. Kamera ve kayıt cihazının bağlantı tipi, desteklediği çözünürlük ve kanal kapasitesi model bazında kontrol edilmelidir." }],
  },
  "is-yeri-alarm-sistemi-nasil-secilir": {
    description: "Mağaza, ofis ve depolarda alarm bölgesi, kullanıcı kodu, yedek haberleşme ve izleme hizmeti seçimlerini karşılaştırın.",
    body: [
      "İş yeri alarmını kapanış düzenine göre seçin. Mağazada giriş ve kasa bölümü, depoda yükleme kapısı ve ofiste ortak giriş farklı riskler taşır. Çalışanların mesai sonrasında yalnızca kullandıkları alanı açıp kapatabilmesi için bağımsız alarm bölgeleri gerekebilir.",
      "Teklifleri karşılaştırırken sensörlerin yerleşim planını, elektrik kesintisinde panelin nasıl besleneceğini ve internet kesintisinde varsa yedek haberleşme yöntemini sorun. İzleme merkezi hizmeti dahilse alarm geldiğinde kimin aranacağı ve hangi adımların izleneceği yazılı olmalıdır.",
      "Teslimde çalışanlar için ayrı kullanıcı kodları tanımlayın ve her bölge için bir alarm testi yapın. İş yerinde hareketli tabela, havalandırma veya evcil hayvan gibi yanlış alarma yol açabilecek koşullar varsa bunu keşifte belirtin.",
    ],
    faqs: [{ question: "Bir iş yerinde farklı alanları ayrı yönetebilir miyim?", answer: "Bölümleme destekleyen alarm panellerinde, yapı ve model elverdiğinde ayrı alanlar ve kullanıcı yetkileri tanımlanabilir." }],
  },
  "kablosuz-alarm-sistemi-avantajlari": {
    description: "Kablosuz alarmın bitmiş binalardaki avantajlarını, kapsama, pil bakımı ve hibrit sistem seçimiyle birlikte değerlendirin.",
    body: [
      "Kablosuz alarm, sensörlere yeni kablo çekmenin zor olduğu bitmiş ev ve iş yerlerinde kurulum işini basitleştirebilir. Ancak panel ile sensör arasındaki bağlantı duvarlar, metal yüzeyler ve mesafeden etkilenir. Keşifte son montaj yerlerinde sinyal kontrolü yapılmalıdır.",
      "Bakım planı ürünün pil ömrüne, düşük pil uyarısına ve pilin ne kadar kolay değiştirilebildiğine göre oluşturulur. Kurulum tesliminde sensör bağlantısı kesildiğinde veya pil azaldığında panelin bunu nasıl bildirdiğini sorun.",
      "Tadilat süren veya mevcut alarm kablosu bulunan yerlerde kablolu seçenek de karşılaştırılmalıdır. Hibrit panel, uygun cihazlarla mevcut kablolu hatları korurken kablo çekilemeyen alanlara kablosuz sensör eklemeye yarayabilir.",
    ],
    faqs: [{ question: "Kablosuz sensörler internet üzerinden mi çalışır?", answer: "Çoğu kablosuz alarm sensörü panelle yerel radyo bağlantısı kurar. Telefon bildirimi veya uzaktan kontrol için panel ayrıca internet ya da hücresel bağlantı kullanabilir." }],
  },
  "kapi-gecis-sistemleri-nerelerde-kullanilir": {
    description: "Ofis, depo ve ortak alanlar için kapı geçiş sistemi seçerken yetki, okuyucu, kilit ve elektrik kesintisi senaryolarını planlayın.",
    body: [
      "Kapı geçiş sistemi, belirli kişilerin belirli kapılara hangi saatlerde erişebileceğini yönetir. Ofislerde çalışan ve ziyaretçi ayrımı, depolarda farklı çalışma alanlarına erişim, ortak alanlarda ise geçici kart gibi seçenekler kullanılabilir.",
      "Okuyucudan önce kapının mekanik yapısını değerlendirin. Kapı tipi, kilit, kapı kapatıcı ve çıkış düğmesi birlikte çalışmalıdır. Proje ekibiyle elektrik kesintisindeki davranışı ve acil çıkış gerekliliklerini her kapı için ayrı netleştirin.",
      "Teslim sırasında bir kart ekleme, kayıp kartı iptal etme ve saat kuralı tanımlama işlemlerini deneyin. Geçiş kayıtlarını yalnızca görevli kişilerin görebilmesi için yönetici hesaplarını ve kayıt saklama süresini belirleyin.",
    ],
    faqs: [{ question: "Mevcut kapıya kart okuyucu eklenebilir mi?", answer: "Birçok kapıda mümkündür. Uygun donanım seçimi kapının malzemesine, mevcut kilide, kablo güzergâhına ve çıkış kurallarına bağlıdır." }],
  },
  "pdks-personel-takip-sistemi-nedir": {
    description: "Personel devam kontrol sisteminde vardiya, giriş-çıkış kayıtları, puantaj ve yazılım entegrasyonu için teklif gerekliliklerini belirleyin.",
    body: [
      "Personel devam kontrol sistemi (PDKS), çalışanların giriş ve çıkış kayıtlarını toplar ve vardiya ya da puantaj raporları için kullanılabilir. Sistemin değeri cihazın tek başına kayıt almasından sonra başlar. İzin, hafta tatili ve gece vardiyası gibi kuralların işletmedeki uygulamaya uygun tanımlanması gerekir.",
      "Teklif öncesi çalışan sayısını, giriş noktalarını, vardiya örneklerini ve varsa mevcut bordro yazılımını paylaşın. Dışa aktarma biçimleri ve entegrasyon kapsamı teslimde kontrol edilmelidir. Kişisel veri ihtiyacınızı, erişim rollerini ve saklama süresini kurulumdan önce belirleyin.",
      "Pilot çalışmada tek bir vardiya çizelgesini sisteme tanımlayın. Geç gelen, bakım nedeniyle girişte kayıt alamayan ve geceden sabaha süren vardiyada çalışan personel için kayıtların nasıl düzeltildiğini deneyin.",
    ],
    faqs: [{ question: "PDKS için yalnızca okuyucu yeterli mi?", answer: "Okuyucu giriş ve çıkış kaydı alır. Vardiya ve puantaj hesapları için işletmenin kurallarını destekleyen bir yazılım ve uygun raporlama da gerekir." }],
  },
  "su-baskini-alarmi-ne-ise-yarar": {
    description: "Su baskını sensörünün nereye konduğunu, alarm ve otomatik vana kapatma arasındaki farkı ve kurulum testlerini öğrenin.",
    body: [
      "Su baskını sensörü, su temas ettiğinde uyarı vermek için lavabo dolabı, çamaşır makinesi arkası veya su depolama alanı gibi noktalara yerleştirilebilir. Yer seçiminde suyun nereden geleceğinden önce zeminde hangi noktada toplanacağını düşünün.",
      "Bir sensörün alarm vermesi ile su vanasını otomatik kapatması ayrı işlevlerdir. Otomatik kapatma isteniyorsa uygun vana, kontrol birimi ve doğru senaryo gerekir. Kurulumda vana kapandığında suyun hangi hatlarda kesileceğini belirleyin.",
      "Teslimde kontrollü bir su temasıyla sensörü deneyin ve bildirim, siren veya vana komutunun gerçekleştiğini doğrulayın. Sensör pilinin ve kablosuz bağlantının durumunun nereden takip edildiğini kullanıcıya gösterin.",
    ],
    faqs: [{ question: "Tek sensör bütün evi korur mu?", answer: "Sensör yalnızca yerleştirildiği noktayı izler. Birden fazla riskli alan varsa her noktanın ayrı değerlendirilmesi gerekir." }],
  },
  "yangin-alarmi-neden-onemlidir": {
    description: "Yangın ihbar sisteminde erken uyarı, dedektör seçimi, bina bölümleri ve teslim testlerinin ne işe yaradığını öğrenin.",
    body: [
      "Yangın ihbar sisteminin görevi, yangın belirtileri algılandığında binadaki kişilere erken uyarı vermektir. Duman, ısı veya başka algılama biçimleri mekânın kullanımına göre seçilir. Buhar, toz ve ortam sıcaklığı yanlış alarm ihtimalini etkilediği için her bölümü ayrı değerlendirmek gerekir.",
      "Proje teklifinde panel tipi, algılama bölümleri, uyarı cihazları ve devreye alma testleri açıkça listelenmelidir. Binada mevcut sistem varsa, yeni cihazların panelle uyumu ve mevcut kablolamanın durumu yerinde incelenmelidir.",
      "Kurulum tesliminde ilgili ekip uyarının algılayıcıdan panele ve uyarı cihazlarına ulaştığını test eder. Arıza ve bakım kayıtlarının kim tarafından tutulacağını belirlemek, sistemin kurulumdan sonra da çalışır durumda kalmasına yardımcı olur.",
    ],
    faqs: [{ question: "Yangın ihbar sistemi yangını söndürür mü?", answer: "Yangın ihbarı algılama ve uyarı sağlar. Söndürme sistemi ayrı bir işlevdir ve gerekiyorsa bina için ayrıca projelendirilir." }],
  },
};
