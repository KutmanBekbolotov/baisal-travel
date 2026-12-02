import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
test('production Worker serves assets, runs Nest services and stores inquiries in D1',async()=>{
 const mf=new Miniflare(convertV4MiniflareOptions({modules:true,scriptPath:'dist/server/index.js',compatibilityDate:'2026-05-15',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],bindings:{ADMIN_TOKEN:'worker-test-secret-at-least-32-characters'}}));
 try{
  const db=await mf.getD1Database('DB');
  for(const sql of readFileSync('drizzle/0000_inquiries.sql','utf8').split('--> statement-breakpoint')) await db.prepare(sql.trim()).run();
  const home=await mf.dispatchFetch('http://local.test/');assert.equal(home.status,200);assert.match(await home.text(),/Baisal Travel/);
  assert.equal((await mf.dispatchFetch('http://local.test/images/hero.jpg')).headers.get('content-type'),'image/jpeg');
  const catalog=await mf.dispatchFetch('http://local.test/api/catalog');assert.equal(catalog.status,200);assert.equal((await catalog.json() as {destinations:unknown[]}).destinations.length,5);
  const inquiry=await mf.dispatchFetch('http://local.test/api/inquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Тест Worker',phone:'+996 555 123 456',service:'transfers',consent:true})});assert.equal(inquiry.status,201,await inquiry.clone().text());
  const results=await db.prepare('SELECT * FROM inquiries').all();assert.equal(results.results.length,1);
  assert.equal((await mf.dispatchFetch('http://local.test/api/admin/inquiries')).status,401);
  assert.equal((await mf.dispatchFetch('http://local.test/contacts')).status,200);
  const foreign=await mf.dispatchFetch('http://local.test/api/inquiries',{method:'POST',headers:{'Content-Type':'application/json','Origin':'https://foreign.test'},body:'{}'});assert.equal(foreign.status,403);
 }finally{await mf.dispose();}
});
