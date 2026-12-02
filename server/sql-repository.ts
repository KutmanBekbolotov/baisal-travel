import type { Inquiry, InquiryRepository } from './domain.js';
export interface Statement {bind(...values:unknown[]):Statement;run():Promise<{meta?:{changes?:number}}>;all<T>():Promise<{results:T[]}>;first<T>():Promise<T|null>;}
export interface SqlDatabase {prepare(sql:string):Statement;}
export class SqlInquiryRepository implements InquiryRepository {
 constructor(private db:SqlDatabase){}
 async insert(item:Inquiry){await this.db.prepare('INSERT INTO inquiries (id,created_at,status,payload) VALUES (?,?,?,?)').bind(item.id,item.createdAt,item.status,JSON.stringify(item)).run();}
 async list(){const {results}=await this.db.prepare('SELECT payload,status FROM inquiries ORDER BY created_at DESC LIMIT 200').all<{payload:string;status:Inquiry['status']}>();return results.map(r=>({...JSON.parse(r.payload),status:r.status}));}
 async update(id:string,status:Inquiry['status']){const r=await this.db.prepare('UPDATE inquiries SET status=? WHERE id=?').bind(status,id).run();return (r.meta?.changes??0)>0;}
 async rateLimit(key:string){
  const window=Math.floor(Date.now()/900000);
  // Hash addresses before storage; no raw IP addresses are retained.
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key+':'+window));
  const hash=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
  await this.db.prepare('DELETE FROM rate_limits WHERE window < ?').bind(window-1).run();
  const row=await this.db.prepare('INSERT INTO rate_limits (key,window,count) VALUES (?,?,1) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count').bind(hash,window).first<{count:number}>();
  return (row?.count??99)<=5;
 }
}
