import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const secret='test-administrator-secret-32-characters-long';
const base='http://127.0.0.1:3107';
const valid={name:'Тестовый путешественник',phone:'+996 555 123 456',service:'tours',destination:'Мальдивы',consent:true};
const directory=mkdtempSync(join(tmpdir(),'baisal-api-'));
let child:ReturnType<typeof spawn>;
async function start(){child=spawn(process.execPath,['build/server/main.js'],{env:{...process.env,PORT:'3107',DATABASE_PATH:join(directory,'test.sqlite'),ADMIN_TOKEN:secret},stdio:'pipe'});let logs='';child.stderr?.on('data',chunk=>logs+=chunk);for(let i=0;i<100;i++){try{const r=await fetch(base+'/api/health');if(r.ok)return;}catch{}if(child.exitCode!==null)throw new Error(logs);await new Promise(r=>setTimeout(r,50));}throw new Error('API did not start: '+logs);}
async function stop(){if(child.exitCode===null){const done=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await done;}}
async function post(data:unknown){return fetch(base+'/api/inquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});}
const auth={Authorization:'Bearer '+secret};
test('NestJS inquiry API validates, persists, protects and updates records',async()=>{try{await start();const catalog=await (await fetch(base+'/api/catalog')).json();assert.equal(catalog.destinations.length,5);assert.equal((await fetch(base+'/api/admin/inquiries')).status,401);
 for(const invalid of [{...valid,consent:false},{...valid,phone:'abc'},{...valid,service:'unknown'},{...valid,unexpected:'value'},{...valid,name:'  '},{...valid,website:'spam.example'}]){assert.equal((await post(invalid)).status,400);}
 const created=await post(valid);assert.equal(created.status,201);const {id}=await created.json();assert.match(id,/^[a-f\d-]{36}$/);
 const list=await (await fetch(base+'/api/admin/inquiries',{headers:auth})).json();assert.equal(list.length,1);assert.equal(list[0].name,valid.name);
 const changed=await fetch(base+'/api/admin/inquiries/'+id,{method:'PATCH',headers:{...auth,'Content-Type':'application/json'},body:JSON.stringify({status:'contacted'})});assert.equal(changed.status,200);
 await stop();await start();const persisted=await (await fetch(base+'/api/admin/inquiries',{headers:auth})).json();assert.equal(persisted[0].status,'contacted');assert.equal(persisted[0].id,id);
 for(let i=0;i<4;i++)assert.equal((await post(valid)).status,201);assert.equal((await post(valid)).status,400);
 }finally{await stop();rmSync(directory,{recursive:true,force:true});}});
