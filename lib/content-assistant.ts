export function searchTitle(title: string) {
  const name = title.trim().replace(/\s+/g, " ");
  return name.length > 48 || /primesec/i.test(name) ? name : name + " | PrimeSec Teknoloji";
}

export function excerpt(value: string, limit = 155) {
  const clean = value.replace(/<[^>]*>/g, " ").replace(/(^|\s)#{1,4}\s/g, " ").replace(/\s+/g, " ").trim();
  if (clean.length <= limit) return clean;
  const part = clean.slice(0, limit - 1);
  const stop = Math.max(part.lastIndexOf(". "), part.lastIndexOf("? "), part.lastIndexOf("! "));
  if (stop >= 90) return part.slice(0, stop + 1);
  return part.replace(/\s+\S*$/, "").replace(/[,;:.]$/, "") + "…";
}

export function readingTime(body: string) {
  return Math.max(1, Math.ceil(body.trim().split(/\s+/).length / 200)) + " dk";
}

type Attribute = { title?: string; description?: string; active?: boolean };
type Facts = {
  name: string;
  category?: string;
  categoryAlt?: string;
  code?: string;
  technicalAttributes?: Attribute[];
  sideAttributes?: Attribute[];
  ozellikler?: Record<string, string>;
  showSpecs?: boolean;
};

// Only use explicitly supplied values. Do not infer compatibility, included disks or price.
export function productCopy(product: Facts) {
  const name = product.name.trim().replace(/\s+/g, " ");
  const category = product.categoryAlt || product.category || "";
  const group = category.replace(/İ/g, "i").toLowerCase();
  const allowed = /^(Çözünürlük|Kamera Tipi|Lens Boyutu|Lens Tipi|Kullanım Tipi|Ses \/ Mikrofon|Port Sayısı|Kapasite|Bağlantı Tipi|Arabirim|Kanal Sayısı|Kablo Tipi|Okuma Hızı|Yazma Hızı|PoE)$/i;
  const imported = !product.technicalAttributes?.length && product.showSpecs !== false
    ? Object.entries(product.ozellikler ?? {}).filter(([key]) => allowed.test(key.trim()))
      .map(([title, description]) => ({ title, description, active: true }))
    : [];
  const attributes = [product.showSpecs === false ? [] : product.technicalAttributes, product.sideAttributes, imported]
    .flatMap(list => Array.isArray(list) ? list : [])
    .filter(a => a?.active !== false && typeof a?.title === "string" && typeof a.description === "string" &&
      a.title.trim() && a.description.trim() && !/fiyat|maliyet|stok|döviz|kdv|₺|\$|€|\b(?:TL|USD|EUR)\b/i.test(a.title + " " + a.description))
    .slice(0, 2).map(a => a.title!.trim() + " " + a.description!.trim());
  let advice = "";
  const lens = name.match(/(?:^|\s)(\d+(?:[.,]\d+)?(?:\s*[-~]\s*\d+(?:[.,]\d+)?)?)\s*mm\b/i)?.[1];
  const channels = name.match(/\b(\d+)\s*kanal/i)?.[1];
  const capacity = name.match(/^(\d+(?:[.,]\d+)?)\s*(TB|GB)\b/i);
  if (/kayıt cihaz/.test(group)) {
    const ports = channels ? "Örnek kapasite hesabında " + channels + " kameranın her biri ortalama 2 Mbit/sn ile sürekli kayıt yaparsa 30 günlük ham video yaklaşık " +
      (Number(channels) * 0.648).toLocaleString("tr-TR", { maximumFractionDigits: 2 }) + " TB tutar." :
      "Mevcut kameraların bağlantı türünü ve toplam kanal ihtiyacını kontrol edin.";
    advice = ports + (/\bPOE/i.test(name) ? " PoE port sayısını ve toplam güç bütçesini ayrıca doğrulayın." :
      " Diskin pakete dahil olup olmadığını ve desteklenen kapasiteyi ayrıca kontrol edin.");
  } else if (/kamera/.test(group)) {
    if (/solar/i.test(name)) advice = "Montaj noktasının gün içinde ne kadar güneş aldığını ve kullanılacak bağlantının sahadaki kapsamasını kontrol edin.";
    else if (/araç/.test(group)) advice = "Montaj öncesinde araçtaki besleme bağlantısını ve ön camdan görülecek alanı kontrol edin.";
    else if (lens) advice = lens + " mm lensle hedeflenen noktadan örnek görüntü isteyin. " +
      (/\bPOE/i.test(name) ? "Mevcut ağ anahtarının PoE desteğini ve güç bütçesini kontrol edin." :
      /sesl/i.test(name) ? "Kayıt cihazının ses kanalını destekleyip desteklemediğini doğrulayın." :
      /dome/i.test(name) ? "Tavan yüksekliğini ve görüşü kapatabilecek engelleri keşif öncesinde not edin." :
      "Gece aydınlatması ve hedefe uzaklık, yerleşim kararında birlikte değerlendirilmelidir.");
    else advice = "Mevcut kayıt cihazının modelini ve izlenecek alana uzaklığı paylaşarak bağlantı ve görüş açısı seçeneklerini karşılaştırın.";
  } else if (/disk|ssd/.test(group)) {
    if (/7\/24/.test(group) && capacity) {
      const days = Number(capacity[1].replace(",", ".")) * (capacity[2].toUpperCase() === "TB" ? 1000 : 1) / 86.4;
      advice = "Dört kameranın her biri ortalama 2 Mbit/sn ile kesintisiz kayıt yaparsa nominal kapasite yaklaşık " +
        days.toLocaleString("tr-TR", { maximumFractionDigits: 1 }) + " günlük ham videoya karşılık gelir. Ses ve sistemin kullandığı alan bu süreyi azaltabilir.";
    } else if (/nas/.test(group)) advice = "NAS cihazınızın uyumluluk listesinde model kodunu kontrol edin. Disk dizisinde kullanacağınız düzen, kullanılabilir kapasiteyi değiştirir.";
    else if (/taşınabilir/.test(group)) advice = "Bilgisayarınızdaki bağlantı noktasını ve kablonun desteklediği aktarım hızını kontrol edin.";
    else if (/NVMe/i.test(name)) advice = "Anakartın NVMe desteğini ve yuvanın kabul ettiği fiziksel ölçüyü kontrol edin. Mevcut diski taşıyacaksanız kullanılan alanı yeni kapasiteyle karşılaştırın.";
    else if (/SATA/i.test(name)) advice = "SATA bağlantısına ek olarak disk yuvasının ölçüsünü kontrol edin. Mevcut diskteki veriler için yeterli boş alan planlayın.";
    else advice = "Cihaz modelinizle birlikte disk yuvasının boyutunu, bağlantı türünü ve kapasite sınırını doğrulayın.";
  } else if (/alarm/.test(group)) advice = "Sisteme ekleme yapmadan önce kontrol panelinin modelini ve desteklediği cihaz serisini belirtin.";
  else if (/kablo/.test(group)) advice = "Güzergâhı dönüşler ve bağlantı paylarıyla birlikte ölçün. Kamera ve kayıt cihazının bağlantı uçlarını kontrol edin.";
  else if (/interkom|üniteler/.test(group)) advice = "Mevcut iç ve dış ünitelerin model numaralarını, daire sayısını ve kablo yapısını belirtin.";
  else if (/monitör/.test(group)) advice = "Kayıt cihazının görüntü çıkışı ile ekranın girişlerini karşılaştırın. Aynı anda kaç kameranın ekranda açık kalacağını belirleyin.";
  else if (/switch|kabinet/.test(group)) advice = "Kurulacak cihazların sayısını, bağlantı noktalarını ve enerji ihtiyacını keşif öncesinde listeleyin.";
  else advice = "Birlikte kullanacağınız cihazın modelini ve montaj yerini paylaşarak uyumluluğu teyit edin.";
  if (/ssd/.test(group) && capacity) {
    const gb = Number(capacity[1].replace(",", ".")) * (capacity[2].toUpperCase() === "TB" ? 1000 : 1);
    advice += " Örneğin 100 GB veri, nominal kapasitenin yaklaşık %" + (10000 / gb).toLocaleString("tr-TR", {maximumFractionDigits: 1}) + " kadarını kullanır.";
  }
  const lead = attributes.length ? attributes.join(" · ") : "";
  const detail = name.match(/(?:^|\s)(?:\d+(?:[.,]\d+)?\s*(?:MP|TB|GB|kanal|mm)\b|NVMe|SATA|PoE|4G|AHD|HDCVI|IP\b|DVR|NVR|SSD|SOLAR|DOME|BULLET)/gi)
    ?.map(part => part.trim()).slice(0, 4).join(" · ");
  const identity = name || product.code || category;
  const model = name.split(/\s+/).find(token =>
    token.length >= 6 && /[A-Za-z]/.test(token) && /\d/.test(token) && !/MB\/s|Gb\/s|KANAL|HDD|[\d.]+MM$/i.test(token));
  const label = /kablo|kabinet|alarm/.test(group) ? identity : model || identity;
  const summary = lead || detail;
  const intro = summary ? label + " için öne çıkan bilgiler — " + summary + "." : label + " için seçim önerisi.";

  return {
    title: searchTitle(identity),
    description: excerpt([identity, lead || category, advice].filter(Boolean).join(" · ")),
    body: intro + " " + advice,
  };
}

export function productSearchDescription(product: Facts & {metaDescription?: string; description?: string}) {
  const description = product.metaDescription?.trim().replace(/\s+/g, " ") || excerpt(product.description || "");
  if (description && description.length < 45 && (description === product.name || description === "PET PIR")) {
    return productCopy(product).description;
  }
  return description || productCopy(product).description;
}
