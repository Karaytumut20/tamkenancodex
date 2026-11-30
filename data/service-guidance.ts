import { businessCameraPath } from "@/data/site";

const businessCameraLink = { label: "İstanbul iş yeri kamera kurulumu", href: businessCameraPath };

type ServiceGuide = {
  title: string;
  text: string;
  link: { label: string; href: string };
  comparison?: { label: string; detail: string }[];
  related?: { label: string; href: string }[];
};

export const serviceGuidance: Partial<Record<string, ServiceGuide>> = {
  "kamera-sistemleri": {
    title: "İşletmenize uygun kamera kurulumunu planlayın",
    text: "İş yerinde kamera sayısını belirlemeden önce hangi noktalarda net görüntü gerektiğini, kayıt süresini ve görüntüye kimlerin erişeceğini belirleyin.",
    link: businessCameraLink,
    related: [{ label: "Hikvision kamera sistemleri rehberi", href: "/blog/hikvision-kamera-sistemleri-nedir" }],
  },
  [businessCameraPath.slice(1)]: {
    title: "Keşiften önce hazırlayabileceğiniz bilgiler",
    text: "İşletmenin ilçesi, yaklaşık alanı, giriş sayısı ve varsa mevcut kayıt cihazı modelini not edin. Teklifleri karşılaştırmak için kablolama, disk kapasitesi, montaj ve teslim testlerinin ayrı kalemler olarak yazılmasını isteyin.",
    link: { label: "Depo güvenlik kamerası planlama rehberi", href: "/blog/depo-guvenlik-kamera-sistemi-nasil-planlanir" },
    related: [
      { label: "İş yeri hırsız alarmı kurulumu", href: "/alarm-sistemleri/is-yeri-alarm-sistemleri" },
      { label: "Kurumsal referanslarımız", href: "/referanslarimiz" },
      { label: "Keşif ve teklif isteyin", href: "/iletisim" },
    ],
  },
  "akilli-ev-sistemleri": {
    title: "Akıllı ev keşfine nasıl hazırlanılır?",
    text: "Önce otomatikleştirmek istediğiniz işlevleri sıralayın. Aydınlatma, panjur, ısıtma ve su sızıntısı uyarısı farklı cihazlar gerektirebilir. Mevcut anahtarları, internet altyapısını ve internet kesildiğinde çalışması gereken işlevleri keşifte paylaşın. Tadilat aşamasındaki bir ev ile bitmiş bir ev için kablolu ve kablosuz seçenekler ayrı değerlendirilir.",
    link: { label: "Akıllı ev güvenliği rehberi", href: "/blog/akilli-ev-sistemleri-ile-guvenlik-nasil-artirilir" },
  },
  "alarm-sistemleri/ev-alarm-sistemleri": {
    title: "Ev alarmı teklifinde neleri karşılaştırmalısınız?",
    text: "Teklifte kapı ve pencere kontaklarının, hareket dedektörlerinin ve sirenin hangi alanları kapsadığını kontrol edin. Evcil hayvan varsa bunu keşifte belirtin. Elektrik veya internet kesintisinde sistemin nasıl çalıştığını, mobil bildirimlerin nasıl iletildiğini ve alarm izleme hizmetinin ayrı ücretlendirilip ücretlendirilmediğini sorun.",
    link: { label: "Ev alarmı seçim rehberi", href: "/blog/ev-alarm-sistemi-secerken-nelere-dikkat-edilmeli" },
  },
  "alarm-sistemleri/is-yeri-alarm-sistemleri": {
    title: "İş yeri alarmı keşfinde hangi bilgiler gerekir?",
    text: "Girişleri, kapanış saatlerini ve vardiyaların kullandığı alanları işaretleyin. Depoya mesai dışında giriliyorsa alarmın hangi bölgelerinin ayrı kurulup kapatılacağını belirleyin. Teklifte sensör listesi, yedek haberleşme, kullanıcı yetkilendirmesi ve varsa alarm izleme aboneliğinin kapsamını karşılaştırın.",
    link: { label: "İş yeri alarmı seçim rehberi", href: "/blog/is-yeri-alarm-sistemi-nasil-secilir" },
    related: [businessCameraLink],
  },
  "yangin-ihbar-sistemleri": {
    title: "Yangın ihbar sistemi teklifi nasıl değerlendirilir?",
    text: "Binanın kullanımını, kat planını ve varsa mevcut panelin modelini keşif ekibine iletin. Teklifte algılama bölgeleri, dedektör tipleri, sesli ve görsel uyarılar ile devreye alma testlerinin kapsamına bakın. Montaj sonrası bakım takviminin ve test kayıtlarının nasıl tutulacağını da planlayın.",
    link: { label: "Yangın alarmı ve erken uyarı rehberi", href: "/blog/yangin-alarmi-neden-onemlidir" },
  },
  "kamera-sistemleri/ip-kamera": {
    title: "IP kamera kurulumu için ağ kapasitesi nasıl planlanır?",
    text: "Kamera sayısını, izlenecek noktaları ve kayıt süresi beklentinizi belirleyin. Keşifte PoE anahtarının toplam güç bütçesi, ağ bağlantılarının kapasitesi ve kayıt cihazının kanal ile depolama sınırları birlikte değerlendirilir. Teklifte mevcut kabloların yeniden kullanılıp kullanılmayacağını sorun.",
    link: { label: "CCTV ile IP kamera arasındaki farklar", href: "/blog/cctv-kamera-ile-ip-kamera-arasindaki-farklar" },
    related: [businessCameraLink],
  },
  "arac-takip-sistemleri": {
    title: "Filo takip teklifi için hangi bilgiler gerekir?",
    text: "Araç sayısını, araç tiplerini ve görmek istediğiniz bilgileri belirleyin. Canlı konum, rota geçmişi ve bölge giriş-çıkış uyarıları için gereken özellikleri ayrı ayrı yazın. Teklifte montaj, SIM veya veri hattı ve yazılım aboneliğinin kapsamını karşılaştırın. Sürücü ve yönetici hesaplarının hangi verilere erişeceğini baştan planlayın.",
    link: { label: "İşletmeler için araç takip rehberi", href: "/blog/arac-takip-sistemi-isletmelere-ne-saglar" },
  },
  "istanbul-kamera-sistemleri": {
    title: "İstanbul’da kamera kurulumu keşfinde neler değerlendirilir?",
    text: "PrimeSec Teknoloji İstanbul’da ev, iş yeri, depo ve apartmanlar için IP ve CCTV kamera kurulumu yapar. Keşif için ilçenizi, bina tipini ve izlemek istediğiniz alanları paylaşın. Kamera sayısı ve kurulum bedeli, görüş ihtiyacı, mevcut kablolama ve kayıt süresi belirlendikten sonra netleşir.",
    link: { label: "İstanbul kamera kurulumu rehberi", href: "/blog/istanbul-kamera-sistemleri-kurulum-rehberi" },
    related: [businessCameraLink],
    comparison: [
      { label: "Kamera ve görüntü", detail: "Kamera modelini, lens açısını, montaj noktasını ve gece görüşünün hangi alanı kapsayacağını karşılaştırın." },
      { label: "Kayıt süresi", detail: "Kayıt cihazı kapasitesini, disk boyutunu ve hedef sürenin sürekli kayıt için mi hareket algılamalı kayıt için mi hesaplandığını sorun." },
      { label: "Montaj ve teslim", detail: "Kablolama, PoE altyapısı, mobil izleme kurulumu ve kullanıcı eğitiminin hangi kalemlere dahil olduğunu kontrol edin." },
      { label: "Servis ve garanti", detail: "Cihaz ve montaj için geçerli koşulları, arıza durumunda aranacak hattı ve yerinde servis kapsamını yazılı isteyin." },
    ],
  },
};
