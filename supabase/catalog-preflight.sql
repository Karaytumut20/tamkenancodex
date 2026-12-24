-- Read-only. Review every returned record before applying catalog_integrity.
with entries as (
  select 'products' as source,id,lower(trim(slug)) as path_key,nullif(lower(trim(sku)),'') as sku_key from public.products
  union all
  select 'oksid_urunler',id,lower(trim(slug)),nullif(lower(trim(stok_kodu)),'') from public.oksid_urunler
), counted as (
  select *,count(*) over (partition by path_key) as paths,count(*) over (partition by sku_key) as codes from entries
)
select source,id,path_key,sku_key from counted
where path_key is null or path_key in ('','katalog') or paths>1 or (sku_key is not null and codes>1)
order by path_key,source;
