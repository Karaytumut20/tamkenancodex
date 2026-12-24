// Illustrative planning questions, not customer projects or local branch claims.
export const areaPlans: Partial<Record<string, [string, string]>> = {
  "pendik-alarm-sistemleri": [
    "Pendik’te bir daire için pencere sensörü gerekir mi?",
    "Dışarıdan erişilebilen balkon kapılarını ve pencereleri planda işaretleyin. Evdeyken gece alarmı kurmak istiyorsanız içeride yürüdüğünüz güzergâhı da belirtin. Bu iki bilgi, hangi açıklıkların ayrı izleneceğini ve gece hangi bölgelerin etkin kalacağını belirlemeye yardımcı olur.",
  ],
  "tuzla-kamera-sistemleri": [
    "Tuzla’da bir depoda yükleme rampası nasıl izlenir?",
    "Rampa için iki ayrı görüntü hedefi belirleyin. Biri aracın yanaşmasını, diğeri ürünün teslim edildiği noktayı göstermeli. Açık kasa kapağının görüşü kapatıp kapatmadığını yüklü bir araçla kontrol edin. Teslim anını kayıttan bulmak için cihaz saatini sevk kayıtlarıyla karşılaştırın.",
  ],
  "kartal-guvenlik-sistemleri": [
    "Kartal’da çok katlı bir ofiste kartlı geçiş ve alarm birlikte nasıl planlanır?",
    "Önce katlara göre erişim tablosu çıkarın. Ortak giriş, arşiv ve teknik oda için yetkiler farklı olabilir. Akşam bir katta çalışma devam ederken diğer katların alarmının kurulup kurulamayacağını teklif aşamasında sorun.",
  ],
  "kocaeli-alarm-sistemleri": [
    "Vardiyalı bir tesiste alarmı kim yönetecek?",
    "Kocaeli’de üretim ve idari ofis aynı tesisteyse iki bölümün kapanış saatlerini ayrı yazın. Gece açık kalan yükleme alanını da plana ekleyin. Her bölüm için alarmı kuracak kişiyi ve bildirim ulaşmadığında aranacak yedek sorumluyu belirleyin.",
  ],
  "kocaeli-kamera-sistemleri": [
    "Kocaeli’de ayrı binaları olan bir tesis için keşifte ne ölçülür?",
    "Binalar arasındaki kuş uçuşu mesafe yerine kablonun gerçekten geçeceği yolu ölçün. Her binadaki enerji ve ağ noktalarını plana ekleyin. Teklifte binalar arasındaki bağlantı kesilirse hangi kameraların kayıt almaya devam edeceğini açıklatın.",
  ],
  "kocaeli-guvenlik-sistemleri": [
    "Kocaeli’de bir işletme güvenlik yatırımını nasıl aşamalara ayırabilir?",
    "İlk aşamada mal kabul, personel girişi ve depo gibi noktalar için hangi olayın kayda alınması gerektiğini yazın. Sonraki aşamada açılacak bölümleri ayrıca belirtin. Böylece ağ bağlantı noktaları, kayıt kanalları ve kablo yolları için ayrılan kapasiteyi tekliflerde karşılaştırabilirsiniz.",
  ],
  "istanbul-alarm-sistemleri": [
    "İstanbul’da kiralık bir mağazada kablolu mu kablosuz mu alarm seçilmeli?",
    "Mevcut kablo kanalları kullanılabiliyorsa kablolu seçeneğin montaj bedelini isteyin. Tadilat kısıtlıysa kablosuz seçeneği, kepenk kapalıyken yapılan sinyal testi ve pil değişim planıyla değerlendirin. Taşınma olasılığı varsa söküm ve yeniden kurulum bedelini de sorun.",
  ],
  "istanbul-kamera-sistemleri": [
    "İstanbul’da caddeye bakan bir mağazada kaç kamera gerekir?",
    "Metrekare tek başına yeterli bilgi vermez. Kapıda yüzü, kasada işlemi ve reyonda genel hareketi görmek üç farklı hedeftir. Her hedef için örnek bir kayıt isteyin. Özellikle kapıdaki görüntüyü hem güneşli bir saatte hem de vitrin ışıkları açıkken inceleyin.",
  ],
  "istanbul-guvenlik-sistemleri": [
    "İstanbul’da bir apartman için kamera ve diafon teklifi nasıl karşılaştırılır?",
    "Daire sayısını, bina girişlerini ve mevcut diafonun modelini listeleyin. Teklifte ortak girişteki görüntülü arama, kapı açma ve sürekli kayıt işlevlerinin hangi cihazlarla sağlandığını ayrı ayrı kontrol edin. Daire içi ekranların değişmesi gerekip gerekmediğini netleştirin.",
  ],
  "gebze-alarm-sistemleri": [
    "Gebze’de bir depoda mesai sonrası sevkiyat varsa alarm nasıl kurulur?",
    "Gece sevkiyatında kullanılan kapıdan yükleme noktasına kadar izlenen yolu işaretleyin. Bu güzergâhın stok bölümünden bağımsız yönetilmesini isteyin. Teslim testinde sevkiyat yapılırken kapalı kalması gereken alanların durumunu panelden kontrol edin.",
  ],
  "gebze-kamera-sistemleri": [
    "Gebze’de yüksek raflı bir depoda kör noktalar nasıl kontrol edilir?",
    "Kamera yerleşimini boş depo görüntüsüne göre kesinleştirmeyin. Rafların dolu yüksekliğini ve forkliftin dönüş alanını plana ekleyin. Koridor başı ile mal toplama noktasını ayrı ayrı kontrol edip örnek bir ürün hareketini kayıttan takip edin.",
  ],
  "izmit-alarm-sistemleri": [
    "İzmit’te farklı çalışanların açtığı bir dükkânda alarm nasıl yönetilir?",
    "Her çalışan için ayrı kullanıcı kodu tanımlanıp tanımlanamadığını sorun. Açılış ve kapanış bildirimlerinin kime ulaşacağını belirleyin. Yetkisi sona eren bir kişinin erişiminin diğer kullanıcıları etkilemeden kaldırılabildiğini teslim sırasında kontrol edin.",
  ],
  "izmit-kamera-sistemleri": [
    "İzmit’te bir ofisin mevcut kameraları yenilenirken neler korunabilir?",
    "Kayıt cihazının modelini, kullanılan girişleri ve mevcut kablo tipini not edin. Önce tek bir noktada yeni kamerayla deneme kaydı alın. Canlı görüntünün yanında kayıt çözünürlüğünü ve dışa aktarılan dosyanın okunabilirliğini de inceleyin.",
  ],
  "darica-guvenlik-sistemleri": [
    "Darıca’da bir sitenin yaya girişi ve otoparkı aynı sistemle izlenebilir mi?",
    "Yaya kapısında ziyaretçi görüşmesi, otoparkta araç hareketinin kaydı gibi ihtiyaçları ayrı tanımlayın. Güvenlik görevlisinin hangi ekranları göreceğini ve yönetimin geçmiş kayıtlara nasıl erişeceğini belirleyin. Bariyerle bağlantı isteniyorsa mevcut kontrol ünitesinin modelini paylaşın.",
  ],
  "cayirova-kamera-sistemleri": [
    "Çayırova’da üretim hattındaki bir olay kayıtta nasıl bulunur?",
    "İncelenecek işlemi ve olayın hangi makineye ait olduğunu önceden tanımlayın. Kamera açısını hareketli parçalar çalışırken deneyin. Hat üzerindeki saatle kayıt cihazının saatini karşılaştırıp örnek bir işlemi zaman bilgisinden bulmayı deneyin.",
  ],
  "maltepe-alarm-sistemleri": [
    "Maltepe’de evcil hayvan bulunan ev için alarm keşfinde ne sorulur?",
    "Hayvanın gün içinde girdiği odaları ve çıkabildiği yüksek mobilyaları belirtin. Sensör seçimini ve montaj yerini bu hareketlere göre değerlendirin. Kapı ve pencere kontaklarının hangi durumlarda kullanılacağını ve deneme sürecinde yanlış bildirimlerin nasıl inceleneceğini sorun.",
  ],
};
