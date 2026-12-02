import 'reflect-metadata';
import { Module, HttpException } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { TravelService, REPOSITORY } from './domain.js';
import { SqlInquiryRepository } from './sql-repository.js';
import type { SqlDatabase } from './sql-repository.js';
// Generated from the Vite build; assets are served by this Worker without an external image dependency.
// @ts-expect-error Build-generated module.
import assets from '../build/assets.mjs';
interface Env { DB:SqlDatabase; ADMIN_TOKEN?:string; }
const contexts=new WeakMap<object,Promise<TravelService>>();
function serviceFor(env:Env){
 let pending=contexts.get(env.DB);
 if(!pending){
  class EdgeModule {}
  Module({providers:[{provide:REPOSITORY,useValue:new SqlInquiryRepository(env.DB)},{provide:TravelService,useFactory:(repo:SqlInquiryRepository)=>new TravelService(repo),inject:[REPOSITORY]}]})(EdgeModule);
  pending=NestFactory.createApplicationContext(EdgeModule,{logger:false,abortOnError:false}).then(app=>app.get(TravelService));
  contexts.set(env.DB,pending);
 }
 return pending;
}
const headers={'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"};
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{...headers,'Cache-Control':'no-store'}});
export default {async fetch(request:Request,env:Env):Promise<Response>{
 const path=new URL(request.url).pathname;
 try{
  if(path.startsWith('/api/')){
   if(request.method==='OPTIONS') return new Response(null,{status:204,headers});
   if(request.method==='GET'&&path==='/api/health') return json({ok:true});
   const service=await serviceFor(env);
   if(request.method==='GET'&&path==='/api/catalog') return json(service.catalog());
   if(request.method==='POST'&&path==='/api/inquiries'){
    const origin=request.headers.get('origin');
    if(origin&&origin!==new URL(request.url).origin) return json({message:'Недопустимый источник запроса.'},403);
    if(!request.headers.get('content-type')?.includes('application/json')) return json({message:'Ожидается JSON.'},415);
    const text=await request.text();
    if(text.length>10000) return json({message:'Слишком большой запрос.'},413);
    let body:unknown;try{body=JSON.parse(text);}catch{return json({message:'Некорректный JSON.'},400);}
    return json(await service.create(body,request.headers.get('cf-connecting-ip')??'unknown'),201);
   }
   if(path.startsWith('/api/admin/')){
    service.authorize(request.headers.get('authorization'),env.ADMIN_TOKEN);
    if(request.method==='GET'&&path==='/api/admin/inquiries') return json(await service.list());
    const match=path.match(/^\/api\/admin\/inquiries\/([a-f\d-]+)$/);
    if(match&&request.method==='PATCH'){const body=await request.json() as {status:unknown};return json(await service.update(match[1],body.status));}
   }
   return json({message:'Не найдено.'},404);
  }
  if(!['GET','HEAD'].includes(request.method)) return json({message:'Метод не поддерживается.'},405);
  const asset=assets[path]??(!path.split('/').pop()?.includes('.')?assets['/index.html']:null);
  if(!asset) return new Response('Not found',{status:404,headers});
  const bytes=Uint8Array.from(atob(asset.data),c=>c.charCodeAt(0));
  return new Response(request.method==='HEAD'?null:bytes,{headers:{...headers,'Content-Type':asset.type,'Cache-Control':path.startsWith('/assets/')?'public,max-age=31536000,immutable':'public,max-age=3600'}});
 }catch(error){
  if(error instanceof HttpException) return json({message:error.message},error.getStatus());
  console.error('Request failed',error instanceof Error?error.message:'unknown error');
  return json({message:'Не удалось обработать запрос. Попробуйте позже или свяжитесь с нами по телефону.'},500);
 }
}};
