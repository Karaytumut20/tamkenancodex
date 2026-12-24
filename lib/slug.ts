const trMap: Record<string, string> = {
  ç: "c",
  ğ: "g",
  ı: "i",
  ö: "o",
  ş: "s",
  ü: "u",
  Ç: "c",
  Ğ: "g",
  İ: "i",
  Ö: "o",
  Ş: "s",
  Ü: "u",
};

export function slugify(value: string) {
  return value
    .trim()
    .replace(/[çğıöşüÇĞİÖŞÜ]/g, (letter) => trMap[letter] ?? letter)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function catalogBrands(names: string[]) {
  const brands = new Map<string,string>();
  for (const name of names) {
    const key = slugify(name || "");
    if (key && !brands.has(key)) brands.set(key,name.trim());
  }
  return [...brands.values()].sort((a,b)=>a.localeCompare(b,"tr"));
}
