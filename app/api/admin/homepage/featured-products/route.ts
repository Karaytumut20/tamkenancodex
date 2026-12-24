import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";

export async function POST(req: Request) {
  try {
    await requireAdmin(["super_admin", "editor"]);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { featured } = await req.json();
    const supabase = createSupabaseServiceClient();

    if (!Array.isArray(featured) || featured.some(item => !item ||
        !["local","oksid"].includes(item.source_type) || typeof item.source_id !== "string" || !item.source_id.trim() ||
        !Number.isInteger(item.sort_order)) || new Set(featured.map(item => item.source_id)).size !== featured.length) {
      return NextResponse.json({error:"Geçersiz veya tekrarlanan ürün."}, {status:400});
    }
    const { error } = await supabase.rpc("replace_featured", { items: featured });
    if (error) throw error;

    // Revalidate paths to purge Next.js Full Route Cache and Data Cache
    revalidatePath("/admin/homepage/featured-products");
    revalidatePath("/");

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Save featured error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
