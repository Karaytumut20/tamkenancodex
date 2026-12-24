-- Run against an isolated database with the catalog migration applied.
begin;
do $$
declare
  key_id uuid;
begin
  insert into public.products(title,slug,sku,is_active) values('Fixture','fixture-test','TEST-001',false);
  begin
    insert into public.products(title,slug,sku) values('Copy','fixture-copy',' test-001 ');
    raise exception 'Duplicate SKU accepted';
  exception when unique_violation then null; end;
  begin
    insert into public.products(title,slug,sku) values('Catalog','katalog','TEST-002');
    raise exception 'Reserved path accepted';
  exception when check_violation then null; end;
  begin
    insert into public.oksid_urunler(urun_adi,slug,stok_kodu) values('XML','fixture-test','TEST-003');
    raise exception 'Duplicate slug accepted';
  exception when unique_violation then null; end;
  begin
    insert into public.oksid_urunler(urun_adi,slug,stok_kodu) values('XML','fixture-xml','TEST-001');
    raise exception 'Duplicate cross-source SKU accepted';
  exception when unique_violation then null; end;
  insert into public.oksid_urunler(urun_adi,slug,stok_kodu,is_active) values('XML','fixture-xml','TEST-003',false) returning id into key_id;
  for i in 1..2 loop
    insert into public.oksid_urunler(urun_adi,slug,stok_kodu) values('New title','fixture-xml','TEST-003')
      on conflict(stok_kodu) do update set urun_adi=excluded.urun_adi,slug=excluded.slug;
    if (select is_active from public.oksid_urunler where id=key_id) then raise exception 'XML reactivated'; end if;
  end loop;
  update public.oksid_urunler set archived_at=now() where id=key_id;
  begin
    update public.oksid_urunler set is_active=true where id=key_id;
    raise exception 'Archived product published';
  exception when raise_exception then
    if sqlerrm='Archived product published' then raise; end if;
  end;
  update public.oksid_urunler set archived_at=null where id=key_id;
  if not exists(select 1 from public.catalog_history where product_id=key_id and action='RESTORE') then raise exception 'History missing'; end if;
  perform public.replace_featured('[{"source_id":"fixture-xml","source_type":"oksid","sort_order":0}]');
  begin
    perform public.replace_featured('[{"source_id":"fixture","source_type":"broken","sort_order":0}]');
    raise exception 'Invalid source accepted';
  exception when check_violation then null; end;
  if not exists(select 1 from public.homepage_featured_products where source_id='fixture-xml') then raise exception 'Carousel lost'; end if;
end $$;
rollback;
