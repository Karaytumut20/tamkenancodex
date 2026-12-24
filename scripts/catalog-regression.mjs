// Offline regression checks using the real form renderer and server actions.
// No production credentials, writes or outbound requests.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {readFileSync} from "node:fs";
import ts from "typescript";
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {load} from "cheerio";

const require = createRequire(import.meta.url);
function compile(file, imports={}) {
  const m = {};
  const js=ts.transpile(readFileSync(file,"utf8"),{
    target:ts.ScriptTarget.ES2022, jsx:ts.JsxEmit.ReactJSX,
    module:ts.ModuleKind.CommonJS,esModuleInterop:true
  },file);
  new Function("exports","require",js)(m,id=>imports[id]||require(id));
  return m;
}
const resources=compile("lib/admin/resources.ts");
const slug=compile("lib/slug.ts");
const pages=compile("lib/read-pages.ts");
const copy=compile("lib/content-assistant.ts");
const snippets=compile("data/search-copy.ts");
const summaries=compile("data/search-summaries.ts");
const path="/blog/guvenlik-kamerasi-kayit-suresi-nasil-hesaplanir";
assert.match(snippets.searchCopy(path,"Kamera Kayıt Süresi Nasıl Hesaplanır? | PrimeSec","").title,/1 TB/);
assert.deepEqual(snippets.searchCopy(path,"Özel başlık","Özel açıklama"),{title:"Özel başlık",description:"Özel açıklama"});
const {ContentAssistant}=compile("components/admin/ContentAssistant.tsx",{
  "@/data/search-copy":snippets,"@/data/search-summaries":summaries,
  "@/lib/slug":slug,"@/app/admin/products/actions":{},"@/lib/content-assistant":copy
});
const {ResourceFormClient}=compile("components/admin/ResourceFormClient.tsx",{
  "@/lib/admin/actions":{saveResource(){}}, "./ContentAssistant":{ContentAssistant}
});
const render=(key,row=null)=>load(renderToStaticMarkup(React.createElement(ResourceFormClient,{
  resource:resources.adminResources[key],row,menuParentOptions:[]
})));
const product=render("products");
assert.equal(product("[name=is_active]").is(":checked"),false);
assert.equal(product("[hidden] [required]").length,0);
assert.equal(render("blog")("[name=status]").val(),"draft");
const json={"@type":"Thing","name":"Ürün"};
assert.deepEqual(JSON.parse(render("products",{id:"1",title:"Ürün",json_ld:json})("[name=json_ld]").val()),json);
assert.equal(slug.slugify("TEKNİM"),slug.slugify("Teknim"));
assert.deepEqual(slug.catalogBrands(["ttec","TTEC",""]),["ttec"]);
const catalog=Array.from({length:1207},(_,i)=>i);
assert.deepEqual(await pages.readPages((a,b)=>({data:catalog.slice(a,b+1),error:null})),catalog);
assert.deepEqual(await pages.readPages((a,b)=>({data:catalog.slice(a,Math.min(b+1,a+200)),count:catalog.length,error:null}),500),catalog);
const tables={products:[],categories:[],blog_posts:[],references:[],brands:[],oksid_urunler:[
  {id:"xml",slug:"orijinal-adres",stok_kodu:"XML1",urun_adi:"Önceki",is_active:false}
],materials:[]};
const cache=[];
const db={
  auth:{getUser:async()=>({data:{user:{id:"fixture"}}})},
  rpc:async()=>({data:true}),
  from(table){
    const filters=[];
    let payload,insert=false;
    return {
      select(){return this}, order(){return this}, limit(){return this},
      eq(key,val){filters.push(row=>row[key]===val);return this},
      neq(key,val){filters.push(row=>row[key]!==val);return this},
      range(a,b){return {data:tables[table].slice(a,b+1),error:null}},
      insert(row){payload=row;insert=true;return this},
      update(row){payload=row;return this},
      upsert(batch,{onConflict}){
        for(const row of batch){
          const old=tables[table].find(r=>r[onConflict]===row[onConflict]);
          if(old)Object.assign(old,row);else tables[table].push({...row});
        }
        return {error:null};
      },
      single(){return this},
      then(resolve){
        const data=tables[table].filter(row=>filters.every(fn=>fn(row)));
        if(insert)tables[table].push({...payload,id:"fixture"});
        else if(payload)data.forEach(row=>Object.assign(row,payload));
        resolve({data,error:null});
      }
    };
  }
};
const deps={
  "next/cache":{revalidatePath:path=>cache.push(path),revalidateTag(){}},
  "next/navigation":{redirect(){}},
  "@/lib/admin/auth":{requireAdmin:async()=>{}},
  "@/lib/admin/resources":resources,"@/lib/read-pages":pages,"@/lib/slug":slug,
  "@/lib/supabase/server":{createSupabaseServerClient:async()=>db,createSupabaseServiceClient:()=>db}
};
deps["./catalog"]=deps["@/lib/admin/catalog"]=compile("lib/admin/catalog.ts",deps);
const actions=deps["@/app/admin/products/actions"]=compile("app/admin/products/actions.ts",deps);
const {saveResource}=compile("lib/admin/actions.ts",deps);
const form=new FormData();
form.set("title","Test Ürün");form.set("sku"," ABC ");form.set("json_ld",JSON.stringify(json));
await saveResource("products",null,form);
const record=tables.products[0];
assert.equal(record.is_active,false);
assert.equal(record.sku,"ABC");
assert.equal(record.warranty_months,0);
form.set("warranty_months","-1");
await assert.rejects(saveResource("products",record.id,form),/Garanti/);
form.set("warranty_months","24");
assert.equal(record.slug,"test-urun");
form.set("title","Yeni başlık");form.set("slug",record.slug);form.delete("json_ld");
await saveResource("products",record.id,form);
assert.equal(record.warranty_months,24);
assert.deepEqual(record.json_ld,json);
assert.equal(tables.products.length,1);
assert.equal(record.slug,"test-urun");
form.set("slug","katalog");
await assert.rejects(saveResource("products",null,form),/adres/);
form.delete("slug");
form.set("is_active","on");
await assert.rejects(saveResource("products",null,form),/görsel/);
form.delete("is_active");
for(const key of ["brands","references"]) {
  form.set("name","Test");
  await saveResource(key,null,form);
  assert.equal(tables[key][0].is_active,false);
}
await actions.archiveProduct(record.id,"product");
assert.ok(record.archived_at);
await actions.archiveProduct(record.id,"product",true);
assert.equal(record.archived_at,null);
assert.equal(record.is_active,false);
assert.ok(cache.includes("/sitemap.xml") && cache.includes("/urunler/[slug]"));
process.env.NEXT_PUBLIC_SUPABASE_URL="http://localhost";
process.env.SUPABASE_SERVICE_ROLE_KEY="test";
const {POST}=compile("app/api/oksid-cek/route.ts",{...deps,"@supabase/supabase-js":{createClient:()=>db}});
const xml=code=>'<Stok Kod="'+code+'" Ad="Yeni" AnaGrup_Ad="Güvenlik Ürünleri" Barkod="123456"/>';
let source=xml("XML1");
globalThis.fetch=async()=>new Response("<root>"+source+"</root>");
for(let i=0;i<2;i++){
  const result=await (await POST()).json();
  assert.equal(result.success,true);
  assert.equal(result.islenen,1);
  assert.equal(tables.oksid_urunler[0].is_active,false);
  assert.equal(tables.oksid_urunler[0].slug,"orijinal-adres");
}
source=xml("RENAMED")+xml("ABC");
const result=await (await POST()).json();
assert.equal(result.success,false);
assert.equal(result.failed,2);
assert.equal(tables.oksid_urunler.length,1);
assert.equal(tables.materials.length,1);
console.log("Admin forms, actions, pagination and XML regression checks passed.");
