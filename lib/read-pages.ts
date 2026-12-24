// Supabase caps each REST result. Always supply a deterministic order ending in id.
export async function readPages<T>(fetchPage: (from: number, to: number) =>
  PromiseLike<{ data: T[] | null; error: { message: string } | null; count?: number | null }>, size = 200) {
  const rows: T[] = [];
  for (;;) {
    const { data, error, count } = await fetchPage(rows.length, rows.length + size - 1);
    if (error || !data) throw new Error(error?.message || "Liste okunamadı.");
    rows.push(...data);
    if (!data.length || (count != null ? rows.length >= count : data.length < size)) return rows;
  }
}
