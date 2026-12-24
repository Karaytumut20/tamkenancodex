begin;
alter table public.products add column if not exists archived_at timestamptz;
alter table public.oksid_urunler add column if not exists archived_at timestamptz;

create policy xml_staff_view on public.oksid_urunler for select to authenticated using (public.admin_can_manage_content());
create policy xml_staff_edit on public.oksid_urunler for update to authenticated
  using (public.admin_can_manage_content()) with check (public.admin_can_manage_content());

-- Reserve each path and nonempty SKU across both sources, including archived rows.
-- Existing collisions stop the transaction for review instead of discarding data.
create table public.catalog_identity (
  source text not null,
  product_id uuid not null,
  path_key text not null unique check (path_key not in ('', 'katalog')),
  sku_key text unique,
  primary key(source,product_id)
);
alter table public.catalog_identity enable row level security;
insert into public.catalog_identity
select 'products',id,lower(trim(slug)),nullif(lower(trim(sku)),'') from public.products
union all
select 'oksid_urunler',id,lower(trim(slug)),nullif(lower(trim(stok_kodu)),'') from public.oksid_urunler;

create table public.catalog_history (
  id bigint generated always as identity primary key,
  source text not null, product_id uuid not null, actor uuid,
  action text not null, slug text, changed_at timestamptz not null default now()
);
alter table public.catalog_history enable row level security;
create policy catalog_history_read on public.catalog_history for select to authenticated using (public.admin_can_manage_content());
grant select on public.catalog_history to authenticated;
create function public.track_catalog_item() returns trigger language plpgsql security definer set search_path = '' as $$
declare
  code text;
  event text := tg_op;
begin
  if tg_op = 'DELETE' then
    delete from public.catalog_identity where source=tg_table_name and product_id=old.id;
    insert into public.catalog_history(source,product_id,actor,action,slug) values(tg_table_name,old.id,auth.uid(),event,old.slug);
    return old;
  end if;
  if new.archived_at is not null and new.is_active then
    raise exception 'Arşivdeki ürün önce geri yüklenmeli';
  end if;
  code := coalesce(to_jsonb(new)->>'stok_kodu',to_jsonb(new)->>'sku');
  if tg_op='INSERT' or old.slug is distinct from new.slug or
      coalesce(to_jsonb(old)->>'stok_kodu',to_jsonb(old)->>'sku') is distinct from code then
    insert into public.catalog_identity values (tg_table_name,new.id,lower(trim(new.slug)),nullif(lower(trim(code)),''))
    on conflict(source,product_id) do update set path_key=excluded.path_key,sku_key=excluded.sku_key;
  end if;
  if tg_op='UPDATE' then
    if new.archived_at is distinct from old.archived_at then
      event := case when new.archived_at is null then 'RESTORE' else 'ARCHIVE' end;
    elsif old.is_active is distinct from new.is_active then
      event := case when new.is_active then 'PUBLISH' else 'UNPUBLISH' end;
    elsif (to_jsonb(new)-'updated_at') = (to_jsonb(old)-'updated_at') then
      return new;
    end if;
  end if;
  insert into public.catalog_history(source,product_id,actor,action,slug) values(tg_table_name,new.id,auth.uid(),event,new.slug);
  return new;
end $$;
create trigger track_product after insert or update or delete on public.products for each row execute function public.track_catalog_item();
create trigger track_xml after insert or update or delete on public.oksid_urunler for each row execute function public.track_catalog_item();

create function public.replace_featured(items jsonb) returns void language plpgsql set search_path = '' as $$
begin
  if items is null or jsonb_typeof(items) <> 'array' then raise exception 'Geçersiz ürün listesi'; end if;
  lock table public.homepage_featured_products in exclusive mode;
  delete from public.homepage_featured_products;
  insert into public.homepage_featured_products(source_id,source_type,sort_order)
  select source_id,source_type,sort_order from jsonb_to_recordset(items) as x(source_id text,source_type text,sort_order int);
end $$;
revoke all on function public.replace_featured(jsonb) from public, anon, authenticated;
grant execute on function public.replace_featured(jsonb) to service_role;
revoke insert,update,delete on public.homepage_featured_products from anon,authenticated;
notify pgrst, 'reload schema';
commit;
