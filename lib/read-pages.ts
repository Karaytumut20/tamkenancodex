// Supabase caps each REST result. Always supply a deterministic order ending in id.
export async function readPages<T>(fetchPage: (from: number, to: number) =>
  PromiseLike<{ data: T[] | null; error: { message: string } | null }>) {
  const rows: T[] = [];
  for (;;) {
    const { data, error } = await fetchPage(rows.length, rows.length + 199);
    if (error || !data) throw new Error(error?.message || "Liste okunamadı.");
    rows.push(...data);
    if (data.length < 200) return rows;
  }
}
