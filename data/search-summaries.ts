// Only replace known short CMS labels. Future editorial descriptions take precedence.
const summaries: Record<string, string> = {
  "Akıllı ev sistemleri kurulumu.": "Aydınlatma, panjur, ısıtma ve su sızıntısı uyarılarını tek planda değerlendirin. Akıllı ev kurulumu için mevcut tesisatı ve bağlantı seçeneklerini inceleyin.",
  "CCTV ve IP kamera sistemleri.": "Ev, mağaza ve iş yerleri için CCTV ve IP kamera kurulumu. Görüş açısı, gece görüntüsü, kayıt süresi ve uzaktan izleme seçeneklerini karşılaştırın.",
  "IP kamera sistemleri kurulumu.": "IP kamera kurulumunda ağ altyapısı, güç beslemesi ve kayıt cihazı seçimini inceleyin. İstanbul ve Kocaeli’de keşif ve proje teklifi alın.",
  "ALARM HABER ALMA MERKEZİ (AHM)": "Alarm haber alma merkezi nedir? Ev veya iş yeri alarmının merkeze bağlanmasıyla bildirim ve olay takibinin nasıl değiştiğini öğrenin.",
  "AHD-IP KAMERA SİSTEMLERİ": "Apartman girişlerinde ve ortak alanlarda güvenlik kamerası ihtiyacını değerlendirin. Bina için AHD ve IP kamera seçeneklerini inceleyin.",
  "Güvenliğinizi Doğru Teknoloji ile Koruyun": "Çiftlik için kamera seçerken geniş arazide görüş mesafesini, gece görüntüsünü ve bağlantı ihtiyacını nasıl değerlendireceğinizi öğrenin.",
  "Gebze Güvenlik Kamera": "Gebze’de depo ve iş yeri için güvenlik kamerası seçimi. Raf araları, giriş ve mal kabul alanlarında görüntü ihtiyaçlarını planlayın.",
  "KURTKÖY GÜVENLİK KAMERA SİSTEMLERİ": "Kurtköy’de ev ve iş yerleri için güvenlik kamerası seçeneklerini, kurulum öncesi ihtiyaçları ve izleme çözümlerini inceleyin.",
  "Kuyumcu Kamera Sistemleri": "Kuyumcu mağazasında vitrin, giriş ve tezgâh için güvenlik kamerası seçerken görüntü ayrıntısı ve kayıt ihtiyacını değerlendirin.",
  "DASHCAM": "Araç kamerası ne işe yarar? Sürüş sırasında görüntü kaydının hangi durumlarda işe yaradığını ve araç kamerası seçiminin önemini öğrenin.",
  "TS EN 54 Standartlarına Uygun Bakım": "Yangın alarm sistemlerinde periyodik bakım neden önemlidir? İşletmeler için düzenli kontrol, cihaz takibi ve bakım planının rolünü inceleyin.",
  "CCTV ve IP kamera teknolojilerini karşılaştırın.": "CCTV ve IP kamera terimleri arasındaki farkı öğrenin. Mevcut kablo tesisatı ve kayıt cihazı üzerinden kamera seçeneklerini karşılaştırın.",
  "İstanbul kamera sistemleri kurulumu için rehber.": "İstanbul’da kamera kurulumu öncesi giriş, kasa ve ortak alanları planlayın. Keşif sırasında görüş açısını ve kayıt ihtiyaçlarını değerlendirin.",
  "Kocaeli alarm sistemleri için önerilen çözümler.": "Kocaeli’de ev, ofis ve üretim alanları için alarm seçeneklerini inceleyin. Kullanıcı yetkilerini ve çalışma saatlerini planlayın.",
};

export function editorialSummary(text: string) {
  return summaries[text.trim()] ?? text;
}
