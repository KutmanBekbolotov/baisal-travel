import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Body, Controller, Get, Headers, Inject, Module, Param, Patch, Post, Req, ValidationPipe } from '@nestjs/common';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { TravelService, REPOSITORY } from './domain.js';
import type { InquiryRepository } from './domain.js';
import { SqlInquiryRepository } from './sql-repository.js';
import type { SqlDatabase } from './sql-repository.js';
const filename=resolve(process.env.DATABASE_PATH??'./data/baisal.sqlite');
mkdirSync(dirname(filename),{recursive:true});
const database=new DatabaseSync(filename);
database.exec('PRAGMA journal_mode=WAL');
database.exec('CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY)');
if(!database.prepare('SELECT name FROM schema_migrations WHERE name=?').get('0000_inquiries')){
 database.exec('BEGIN');
 try{database.exec(readFileSync(resolve('drizzle/0000_inquiries.sql'),'utf8'));database.prepare('INSERT INTO schema_migrations VALUES (?)').run('0000_inquiries');database.exec('COMMIT');}catch(error){database.exec('ROLLBACK');throw error;}
}
const db:SqlDatabase={prepare(sql){let args:unknown[]=[];return {bind(...values){args=values;return this;},async run(){const r=database.prepare(sql).run(...args as never[]);return {meta:{changes:Number(r.changes)}};},async first<T>(){return (database.prepare(sql).get(...args as never[])??null) as T|null;},async all<T>(){return {results:database.prepare(sql).all(...args as never[]) as T[]};}};}};
@Controller('api')
class TravelController {
 constructor(@Inject(TravelService) private service:TravelService){}
 @Get('health') health(){return {ok:true};}
 @Get('catalog') catalog(){return this.service.catalog();}
 @Post('inquiries') create(@Body() body:unknown,@Req() request:{ip?:string}){return this.service.create(body,request.ip??'local');}
 @Get('admin/inquiries') list(@Headers('authorization') auth:string){this.service.authorize(auth,process.env.ADMIN_TOKEN);return this.service.list();}
 @Patch('admin/inquiries/:id') update(@Headers('authorization') auth:string,@Param('id') id:string,@Body() body:{status:unknown}){this.service.authorize(auth,process.env.ADMIN_TOKEN);return this.service.update(id,body.status);}
}
@Module({controllers:[TravelController],providers:[{provide:REPOSITORY,useValue:new SqlInquiryRepository(db)},{provide:TravelService,useFactory:(repo:InquiryRepository)=>new TravelService(repo),inject:[REPOSITORY]}]})
class AppModule {}
const app=await NestFactory.create<NestExpressApplication>(AppModule,{logger:['error','warn','log']});
app.enableCors({origin:process.env.CORS_ORIGIN??'http://localhost:5173'});
app.useGlobalPipes(new ValidationPipe({whitelist:true}));
const client=existsSync(resolve('dist/client/index.html'))?resolve('dist/client'):resolve('public');
if(existsSync(resolve(client,'index.html'))){
 app.useStaticAssets(client);
 app.getHttpAdapter().getInstance().get(/^\/(?!api(?:\/|$)).*/,(_request:unknown,response:{sendFile:(path:string)=>void})=>response.sendFile(resolve(client,'index.html')));
}
await app.listen(Number(process.env.PORT??3001),'0.0.0.0');
