import { ResourceFormClient } from "@/components/admin/ResourceFormClient";
import type { AdminResource } from "@/lib/admin/resources";
import { getOksidCardIndex } from "@/lib/db";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function categoryKey(value: string) {
  return value
    .trim()
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/\s+/g, " ");
}

async function getMenuParentOptions() {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("menu_items")
      .select("id, label, menu_key")
      .is("parent_id", null)
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) return [];
    return (data ?? []).map((item) => ({
      label: `Alt menü olarak bağla: ${item.label}`,
      value: String(item.id),
    }));
  } catch {
    return [];
  }
}

async function getBrandOptions() {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("brands")
      .select("id, name")
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (error) return [];
    return (data ?? []).map((item) => ({
      label: String(item.name),
      value: String(item.id),
    }));
  } catch {
    return [];
  }
}

async function getProductCategoryOptions(catalogCategories?: string[]) {
  try {
    const supabase = await createSupabaseServerClient();
    const [{ data, error }, categories] = await Promise.all([
      supabase
        .from("categories")
        .select("id, name, description")
        .eq("type", "product")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true }),
      catalogCategories ?? getOksidCardIndex().then(items => items.map(p => p.categoryAlt || p.category || "")),
    ]);

    if (error) return [];
    const managedOptions = (data ?? []).map((item) => ({
      id: String(item.id),
      label: String(item.name),
      value: String(item.name),
      description: typeof item.description === "string" ? item.description : "",
    }));
    const seen = new Set(managedOptions.map((option) => categoryKey(option.value)));
    const oksidOptions = categories
      .map((value) => String(value).trim())
      .filter((name) => {
        if (!name || seen.has(categoryKey(name))) return false;
        seen.add(categoryKey(name));
        return true;
      })
      .map((name) => ({ label: name, value: name }));

    return [...managedOptions, ...oksidOptions]
      .sort((a, b) => a.label.localeCompare(b.label, "tr"));
  } catch {
    return [];
  }
}

export async function ResourceForm({
  resource,
  row,
  catalogCategories,
}: {
  resource: AdminResource;
  row: Record<string, unknown> | null;
  catalogCategories?: string[];
}) {
  const [menuParentOptions, brandOptions, productCategoryOptions] = await Promise.all([
    resource.key === "menuItems" ? getMenuParentOptions() : [],
    resource.key === "products" ? getBrandOptions() : [],
    resource.key === "products" ? getProductCategoryOptions(catalogCategories) : [],
  ]);

  return (
    <ResourceFormClient
      resource={resource}
      row={row}
      menuParentOptions={menuParentOptions}
      brandOptions={brandOptions}
      productCategoryOptions={productCategoryOptions}
    />
  );
}

