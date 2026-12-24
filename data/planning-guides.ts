import type { BlogPost } from "./blog";

const common = {
  date: "2026-12-23",
  updatedAt: "2026-12-23",
  readTime: "2 dk",
  category: "Kamera Sistemleri",
  image: "/images/kamera-sistemi.svg",
};

export const planningGuides: BlogPost[] = [
  {
    ...common,
    slug: "kamera-sistemi-kurulum-maliyeti",
    title: "Kamera sistemi kurulum maliyeti nasıl hesaplanır?",
    description: "4 ve 8 kameralı teklifler için cihaz, disk, kablo, işçilik ve bakım kalemlerini ayırın. Kendi birim fiyatlarınızla toplam maliyeti hesaplayın.",
    body: [
      "Kurulum bedelini karşılaştırmak için önce iki teklifin aynı işi kapsadığından emin olun. Kamera adedi kadar hangi noktada hangi ayrıntının görüleceği ve kaydın kaç gün tutulacağı da önemlidir. Kasa üstünü gören dört kameralı bir mağaza ile dört ayrı girişe sahip bir bina aynı kablo uzunluğunu gerektirmeyebilir.",
      "Örnek bir mağazada giriş, kasa, satış alanı ve mal kabul için dört nokta düşünün. Kayıt cihazına kadar ölçülen güzergâhlar sırasıyla 12, 18, 22 ve 28 metre ise toplam 80 metre kablo çıkar. Kanal, dönüş ve bağlantı payları bu örneğe dahil değildir. Kabloyu işçilik içinde fiyatlandıran bir teklif aldıysanız aynı tutarı ikinci kez eklemeyin.",
      "Dört kameradan sekiz kameraya geçerken ilk teklifin tamamını ikiyle çarpmayın. Mevcut kayıt cihazının kanal ve giriş kapasitesini, ağ anahtarındaki boş portları ve hedef kayıt süresini yeniden kontrol edin. Her biri ortalama 2 Mbit/sn üreten kameralar için 30 günlük kesintisiz ham video hacmi yaklaşık 2,59 TB’tan 5,18 TB’a çıkar.",
      "Teklifin sonuna teslim testini ekleyin. Örnek bir olayı tarih ve saatle bulmayı, dışa aktarmayı ve yetkili telefondan izlemeyi deneyin. Taahhüt edilen bakım kapsamı, servis çağrısı ücreti ve varsa düzenli lisans bedelini ilk yatırım tutarından ayrı karşılaştırın.",
    ],
    faqs: [
      { question: "İki teklifi nasıl aynı kapsama getiririm?", answer: "Her satırda model, adet, birim fiyat ve montaj dahil olup olmadığını belirtin. Tüm fiyatların aynı vergi esasına göre verildiğini kontrol edin." },
      { question: "Disk dahil mi nasıl öğrenebilirim?", answer: "Kayıt cihazının desteklediği disk kapasitesi ile teklife eklenen diski ayrı satırlarda isteyin. Model, adet ve kapasite bilgilerini karşılaştırın." },
    ],
  },
  {
    ...common,
    slug: "nvr-dvr-karsilastirma-mevcut-kameralar",
    title: "NVR mı DVR mı? Mevcut kameralarla kayıt cihazı seçimi",
    description: "Mevcut kameraları koruyarak kayıt cihazı yenilemek için bağlantı türü, kanal sayısı, kayıt çözünürlüğü ve disk desteğini karşılaştırın.",
    body: [
      "İlk adım, mevcut kamera ve kayıt cihazının etiketindeki tam modeli kaydetmektir. IP kameralar ağ üzerinden bir NVR’a bağlanabilir. Koaksiyel kablo kullanan analog kameralar için kamera sinyalini destekleyen bir DVR veya hibrit cihaz gerekir. Hibrit modellerde analog ve IP girişlerinin aynı anda hangi düzende çalışabildiği modele göre değişir.",
      "Altı analog kamerası olan bir mağazaya iki IP kamera eklemek istediğinizi düşünün. Kutuda sekiz kanal yazması bu düzeni tek başına doğrulamaz. Üretici tablosunda altı analog ve iki IP kanalın aynı anda etkin olup olmadığına bakın. Ardından her girişin hangi çözünürlükte ve saniyede kaç kare kaydettiğini kontrol edin.",
      "IP kameraları ayrı bir ağ anahtarından besliyorsanız kayıt cihazına fiziksel olarak kaç PoE portu gerektiğini ayrıca belirleyin. Kamera sayısı, PoE portu sayısı ve kayıt cihazının toplam giriş bant genişliği farklı sınırlardır. Kamera başına ortalama 4 Mbit/sn olan sekiz akış yaklaşık 32 Mbit/sn eder. Değişken veri hızındaki tepe değerleri için üretici sınırlarını ayrıca karşılaştırın.",
      "Mümkünse bir kamerayla deneme yapın. Önce canlı görüntüyü açın, ardından gece kaydını oynatın ve kısa bir kesiti dışa aktarın. Ses, hareket bildirimi veya başka bir işlev gerekiyorsa onu ayrıca deneyin. Satın almadan önce çalışan ayarları ve cihaz sürümlerini kaydedin.",
    ],
    faqs: [
      { question: "Eski kabloyu kullanabilir miyim?", answer: "Kablonun tipi, güzergâhı, uçları ve yeni cihazların arayüzü kontrol edilmelidir. Tek bir noktada deneme yapıp görüntüyü kayıttan doğrulayın." },
      { question: "Kanal sayısı kayıt süresini gösterir mi?", answer: "Kanal sayısı bağlanabilen kaynaklarla ilgilidir. Süre için aktif kameraların veri hızları, kayıt takvimi ve kullanılabilir disk alanı gerekir." },
    ],
  },
  {
    ...common,
    category: "Alarm Sistemleri",
    image: "/images/alarm-sistemi.svg",
    slug: "kablolu-kablosuz-alarm-maliyet-karsilastirmasi",
    title: "Kablolu ve kablosuz alarmın üç yıllık maliyeti",
    description: "Kiralık mağaza ve tadilattaki iş yeri için iki alarm teklifini montaj, pil, abonelik, bakım ve taşınma maliyetleriyle karşılaştırın.",
    body: [
      "Teklifleri karşılaştırırken aynı kapı ve pencereleri, aynı sayıda kullanıcıyı ve aynı bildirim kapsamını esas alın. Bir teklif yalnızca mobil bildirim, diğeri profesyonel izleme içeriyorsa önce bu hizmetleri ayrı satırlara taşıyın.",
      "Kiralık bir mağazada görünen kabloya veya duvar delmeye izin verilmiyorsa kablosuz seçenek için kepenk kapalıyken sinyal denemesi isteyin. Pil değişimi için cihaz başına malzeme ve servis ücretini sorun. Tadilattaki bir ofiste kablo kanalları henüz açıksa kablolu seçeneğin işçilik bedelini duvarlar kapanmadan alın.",
      "Üç yıllık toplamı hesaplamak için ilk kurulum bedeline 36 aylık aboneliği, üç yıllık planlı servisleri ve beklenen sarf giderlerini ekleyin. Örneğin iki paket arasında aylık 100 TL fark varsa, fiyatlar değişmediği varsayımında bu fark 36 ayda 3.600 TL eder. Bu tutar bir piyasa fiyatı veya PrimeSec teklifi değildir.",
      "Taşınma ihtimali varsa söküm, yeniden montaj ve yeni yerde yapılacak kapsama testini ayrı değerlendirin. Abonelik süresi, cihaz mülkiyeti ve sözleşme sonundaki hizmet kapsamını teklif üzerinde yazılı olarak netleştirin.",
    ],
    faqs: [{ question: "Kablosuz sistem her zaman daha mı ucuzdur?", answer: "Sonuç mevcut tesisata, işçilik maliyetine, cihaz adedine ve bakım ihtiyacına bağlıdır. Aynı koruma alanı için toplam kullanım giderlerini karşılaştırın." }],
  },
  {
    ...common,
    slug: "guvenlik-kamerasi-kayit-suresi-nasil-hesaplanir",
    title: "Güvenlik kamerası kayıt süresi nasıl hesaplanır?",
    description: "Kamera sayısı, ortalama veri hızı ve disk kapasitesiyle tahmini kayıt süresini hesaplayın. Hedef gün sayısı için gereken disk alanını görün.",
    body: [
      "Sürekli kayıtta bir kameranın ortalama 1 Mbit/sn veri hızı günde 10,8 GB ham video üretir. Tüm kameraların ortalama hızlarını toplayıp bu katsayıyla çarpın. Kullanılabilir disk alanını günlük hacme böldüğünüzde yaklaşık gün sayısı çıkar.",
      "Örneğin dört kamera ortalama 2 Mbit/sn hızla kayıt yaparsa bir günde 86,4 GB video oluşur. Tamamı kullanılabilir 2 TB alan yaklaşık 23,1 güne yeter. Ses, sistem dosyaları ve hareket yoğunluğu sonucu değiştirir.",
      "Farklı çözünürlüklerde kameralar kullanıyorsanız cihazın gerçek veri hızlarını kontrol edin. Birkaç günlük kayıt sonrasında tüketilen alanı gün sayısına bölün. Hareketle kayıt yapılan bir yerde hem yoğun hem de sakin bir günü hesaba katın.",
    ],
    faqs: [{ question: "Yalnızca megapiksel değerinden süre hesaplanabilir mi?", answer: "Hayır. Kamera başına ortalama veri hızını, günlük kayıt süresini ve kayıt için ayrılan kapasiteyi bilmek gerekir." }],
  },
];
