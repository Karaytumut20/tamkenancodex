// Match the published defaults exactly so later CMS edits take precedence.
type Copy = { original: string; title: string; originalDescription?: string; description?: string };
const copy: Partial<Record<string, Copy>> = {
  "/tuzla-kamera-sistemleri": {
    "original": "Tuzla Kamera Sistemleri | PrimeSec Teknoloji",
    "title": "Tuzla Kamera Sistemleri | Depo, Fabrika ve Ev Montajı",
    "originalDescription": "Tuzla bölgesindeki fabrikalar, endüstriyel tesisler, depolar ve konut projeleri için profesyonel IP/CCTV kamera sistemleri projelendirme ve montaj hizmetleri.",
    "description": "Tuzla’da depo rampası, fabrika girişi veya eviniz için IP kamera montajını planlayın. Kamera sayısı, gece görüşü ve kayıt süresi için keşif talep edin."
  },
  "/kocaeli-kamera-sistemleri": {
    "original": "Kocaeli Kamera Sistemleri",
    "title": "Kocaeli Kamera Sistemleri | IP Kamera Keşif ve Montajı",
    "originalDescription": "Kocaeli kamera sistemleri kurulumu için CCTV, IP kamera ve uzaktan izleme çözümlerini PrimeSec ile planlayın.",
    "description": "Kocaeli’de işletmeniz için güvenlik kamerası kurulumu planlayın. Binalar arası bağlantı, kablo güzergâhı ve kayıt kapasitesini içeren teklif isteyin."
  },
  "/istanbul-kamera-sistemleri": {
    "original": "İstanbul Kamera Sistemleri",
    "title": "İstanbul Kamera Sistemleri | CCTV Montajı ve IP Kamera",
    "originalDescription": "İstanbul kamera sistemleri kurulumunda IP kamera, CCTV ve kayıt altyapısı için profesyonel keşif.",
    "description": "İstanbul’da ev, mağaza ve ofis için güvenlik kamerası kurulumu. Mevcut kabloların kullanımını, montaj noktalarını ve disk ihtiyacını keşifle belirleyin."
  },
  "/istanbul-alarm-sistemleri": {
    "original": "İstanbul Alarm Sistemleri",
    "title": "İstanbul Alarm Sistemleri | Ev ve İş Yeri İçin Kurulum"
  },
  "/gebze-kamera-sistemleri": {
    "original": "Gebze Kamera Sistemleri",
    "title": "Gebze Kamera Sistemleri | Fabrika ve Depo İçin Kurulum"
  },
  "/darica-guvenlik-sistemleri": {
    "original": "Darıca Güvenlik Sistemleri | PrimeSec Teknoloji",
    "title": "Darıca Güvenlik Sistemleri | Kamera ve Alarm Kurulumu"
  },
  "/kamera-sistemleri/is-yeri-kamera-kurulumu": {
    "original": "İstanbul İş Yeri Kamera Kurulumu | PrimeSec Teknoloji",
    "title": "İstanbul İş Yeri Güvenlik Kamerası Kurulumu | PrimeSec"
  },
  "/alarm-sistemleri": {
    "original": "Alarm Sistemleri | PrimeSec Teknoloji",
    "title": "Hırsız Alarm Sistemleri | Ev ve İş Yeri İçin Kurulum"
  },
  "/akilli-ev-sistemleri": {
    "original": "Akıllı Ev Sistemleri | PrimeSec Teknoloji",
    "title": "Akıllı Ev ve İş Yeri Güvenlik Sistemleri | PrimeSec"
  },
  "/kamera-sistemleri": {
    "original": "Kamera Sistemleri | PrimeSec Teknoloji",
    "title": "Güvenlik Kamera Sistemleri | CCTV ve IP Kamera Kurulumu"
  },
  "/blog/nvr-kayit-cihazi-secerken-nelere-dikkat-edilmeli": {
    "original": "NVR Kayıt Cihazı Seçim Rehberi | PrimeSec",
    "title": "NVR Nedir? IP Kamera İçin Kayıt Cihazı Seçimi",
    "originalDescription": "NVR kayıt cihazı seçerken kanal, bant genişliği, disk kapasitesi ve kamera çözünürlüğünü doğru planlayın. Uzman seçim rehberini okuyun.",
    "description": "NVR ne işe yarar? IP kameralarınız için kanal sayısını, ağ kapasitesini, PoE desteğini ve kaç günlük kayıt için ne kadar disk gerektiğini inceleyin."
  },
  "/blog/magaza-hirsiz-alarm-sistemi-nasil-secilir": {
    "original": "Mağaza Hırsız Alarm Sistemi Seçim Rehberi",
    "title": "Market ve Mağaza Alarm Sistemleri | Sensör Seçimi",
    "originalDescription": "Mağaza hırsız alarm sistemi için manyetik kontak, hareket ve cam kırılma sensörü seçimini; mobil bildirim ve kurulum detaylarını öğrenin.",
    "description": "Market ve mağazalarda giriş, vitrin ve depo için hangi alarm sensörü gerekir? Kepenk, manyetik kontak ve hareket sensörü seçeneklerini karşılaştırın."
  },
  "/blog/sultanbeyli-guvenlik-kamerasi-sistemleri-evinizi-ve-isletmenizi-7-24-koruma-altina-alin": {
    "original": "Sultanbeyli Güvenlik Kamerası Sistemleri: Evinizi ve İşletmenizi 7/24 Koruma Altına Alın",
    "title": "Sultanbeyli Kamera Sistemleri | Ev ve İş Yeri Rehberi",
    "originalDescription": "Sultanbeyli güvenlik kamerası sistemleri, hırsızlık, izinsiz giriş, vandalizm ve diğer güvenlik risklerine karşı etkili çözümler sunarak yaşam alanlarını ve iş yerlerini koruma altına alır.",
    "description": "Sultanbeyli’de ev veya iş yeri için güvenlik kamerası seçerken giriş açısını, gece görüntüsünü ve kayıt süresini nasıl kontrol edeceğinizi öğrenin."
  },
  "/blog/guvenlik-kamerasi-kayit-suresi-nasil-hesaplanir": {
    "original": "Kamera Kayıt Süresi Nasıl Hesaplanır? | PrimeSec",
    "title": "Kamera Kayıt Süresi Hesaplama | 1 TB Kaç Gün Kaydeder?",
    "originalDescription": "Güvenlik kamerası kayıt süresini kamera sayısı",
    "description": "Kamera sayısını, veri hızını ve disk kapasitesini girin. 1 TB, 2 TB veya kendi diskiniz için kayıt süresini saat ve gün olarak hesaplayın."
  }
};

export function searchCopy(path: string, title: string, description: string) {
  const entry = copy[path];
  return {
    title: entry && title === entry.original ? entry.title : title,
    description: entry?.description && (description.trim() === entry.originalDescription ||
      (path === "/blog/guvenlik-kamerasi-kayit-suresi-nasil-hesaplanir" && description.startsWith(entry.originalDescription!))) ? entry.description : description,
  };
}
