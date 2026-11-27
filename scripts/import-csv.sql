\set ON_ERROR_STOP on
begin;
create temp table sp (id text,title text,handle text,vendor text,product_type text,body_text text,body_html text,product_url text,image_url text,secondary_image_url text,images_json text,colors text,categories text,collection_handles text,tags text,in_collections_all text,featured_position text,has_rental text,has_buy text,rental_price_inr text,rental_max_price_inr text,buy_price_inr text,buy_max_price_inr text,min_price_inr text,max_price_inr text,variants_count text,available text,published_at text,updated_at_source text,synced_at text);
\copy sp from '__PRODUCTS_CSV__' csv header escape '\'
create temp table sv (id text,product_id text,title text,mode text,color text,size_label text,sku text,price_inr text,compare_at_price_inr text,available text,position text);
\copy sv from '__VARIANTS_CSV__' csv header escape '\'
create function pg_temp.arr(t text) returns jsonb language sql as $$
  select case when t is null or t='' then '[]'::jsonb
    when left(t,1)='[' then t::jsonb
    else (select coalesce(jsonb_agg(trim(x)),'[]') from unnest(string_to_array(t,',')) x where trim(x)<>'') end $$;
truncate products cascade;
insert into products select id::bigint,title,handle,nullif(vendor,''),nullif(product_type,''),nullif(body_text,''),nullif(body_html,''),product_url,nullif(image_url,''),nullif(secondary_image_url,''),
 pg_temp.arr(images_json),pg_temp.arr(colors),pg_temp.arr(categories),pg_temp.arr(collection_handles),pg_temp.arr(tags),
 in_collections_all::boolean,nullif(featured_position,'')::int,has_rental::boolean,has_buy::boolean,
 nullif(rental_price_inr,'')::int,nullif(rental_max_price_inr,'')::int,nullif(buy_price_inr,'')::int,nullif(buy_max_price_inr,'')::int,
 min_price_inr::int,max_price_inr::int,variants_count::int,available::boolean,nullif(published_at,'')::timestamptz,nullif(updated_at_source,'')::timestamptz,synced_at::timestamptz from sp;
insert into product_variants select id::bigint,product_id::bigint,title,mode,nullif(color,''),nullif(size_label,''),nullif(sku,''),price_inr::int,nullif(compare_at_price_inr,'')::int,available::boolean,position::int
 from sv where product_id::bigint in (select id from products);
select (select count(*) from products) products,(select count(*) from product_variants) variants,(select count(*) from sv) csv_variants;
commit;
