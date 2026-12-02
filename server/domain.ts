import 'reflect-metadata';
import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { IsBoolean, IsIn, IsOptional, IsString, Length, Matches, MaxLength, validate } from 'class-validator';
import { destinations, services } from '../shared/catalog.js';
export class CreateInquiry {
 @IsString() @Length(2,80) name!:string;
 @IsString() @Matches(/^\+?[\d\s()\-]{7,25}$/) phone!:string;
 @IsString() @IsIn(['tours','flights','visa','hotels','insurance','transfers']) service!:string;
 @IsOptional() @IsString() @MaxLength(100) destination?:string;
 @IsOptional() @IsString() @MaxLength(100) dates?:string;
 @IsOptional() @IsString() @MaxLength(100) travelers?:string;
 @IsOptional() @IsString() @MaxLength(2000) message?:string;
 @IsBoolean() consent!:boolean;
 @IsOptional() @IsString() @MaxLength(100) website?:string;
}
export type Inquiry = Omit<CreateInquiry,'website'> & {id:string;createdAt:string;status:'new'|'contacted'|'closed'};
export interface InquiryRepository { insert(inquiry:Inquiry):Promise<void>; list():Promise<Inquiry[]>; update(id:string,status:Inquiry['status']):Promise<boolean>; rateLimit(key:string):Promise<boolean>; }
export const REPOSITORY = 'INQUIRY_REPOSITORY';
export async function parseInquiry(raw:unknown):Promise<CreateInquiry>{
 if(!raw || typeof raw!=='object' || Array.isArray(raw)) throw new BadRequestException('Ожидается объект заявки.');
 const data=plainToInstance(CreateInquiry,raw);
 const errors=await validate(data,{whitelist:true,forbidNonWhitelisted:true,forbidUnknownValues:true});
 if(errors.length || data.consent!==true) throw new BadRequestException('Проверьте имя, телефон и согласие на обработку данных.');
 if(data.website) throw new BadRequestException('Не удалось отправить заявку.');
 data.name=data.name.trim();
 if(data.name.length<2) throw new BadRequestException('Укажите ваше имя.');
 if(data.phone.replace(/\D/g,'').length<7) throw new BadRequestException('Укажите корректный номер телефона.');
 return data;
}
@Injectable()
export class TravelService {
 constructor(private readonly repository:InquiryRepository){}
 catalog(){return {destinations,services};}
 async create(raw:unknown,ip:string){
  const dto=await parseInquiry(raw);
  if(!await this.repository.rateLimit(ip)) throw new BadRequestException('Слишком много заявок. Попробуйте через 15 минут или позвоните нам.');
  const {website:_website,...values}=dto;
  const inquiry:Inquiry={...values,id:crypto.randomUUID(),createdAt:new Date().toISOString(),status:'new'};
  await this.repository.insert(inquiry);
  return {id:inquiry.id,message:'Заявка получена. Мы свяжемся с вами по указанному номеру.'};
 }
 authorize(token:string|null|undefined,expected:string|undefined){
  if(!expected || expected.length<32 || !token || token!==`Bearer ${expected}`) throw new UnauthorizedException('Доступ запрещён.');
 }
 list(){return this.repository.list();}
 async update(id:string,status:unknown){
  if(!['new','contacted','closed'].includes(String(status))) throw new BadRequestException('Некорректный статус.');
  if(!await this.repository.update(id,status as Inquiry['status'])) throw new BadRequestException('Заявка не найдена.');
  return {ok:true};
 }
}
