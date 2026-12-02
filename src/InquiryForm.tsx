import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { services } from '../shared/catalog'
import { Icon } from './ui'
export type InquiryPreset={destination?:string;dates?:string;travelers?:string;service?:string}
export function InquiryForm({preset={},onSuccess}:{preset?:InquiryPreset;onSuccess?:()=>void}){
 const [pending,setPending]=useState(false),[done,setDone]=useState(''),[error,setError]=useState('');
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget;if(!form.reportValidity())return;const fields=new FormData(form);setPending(true);setError('');try{const response=await fetch('/api/inquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(fields),consent:fields.get('consent')==='on'})});const data=await response.json();if(!response.ok)throw new Error(data.message??'Не удалось отправить заявку.');setDone(data.id);onSuccess?.();}catch(err){setError(err instanceof Error?err.message:'Не удалось отправить заявку. Позвоните нам.');}finally{setPending(false)}}
 if(done)return <div className="form-success" role="status"><span className="success-icon"><Icon name="check"/></span><h3>Путешествие начинается!</h3><p>Заявка получена. Мы свяжемся с вами по указанному номеру, чтобы обсудить детали.</p><small>Номер заявки: {done.slice(0,8).toUpperCase()}</small><button className="button secondary" onClick={()=>setDone('')}>Отправить ещё одну</button></div>;
 return <form className="inquiry-form" onSubmit={submit}>
 <div className="form-row"><label>Ваше имя<input name="name" placeholder="Как к вам обращаться?" required minLength={2} maxLength={80} autoComplete="given-name"/></label><label>Номер телефона<input name="phone" type="tel" placeholder="+996 ___ ___ ___" required minLength={7} maxLength={25} pattern="\+?[0-9 \(\)\-]{7,25}" autoComplete="tel"/></label></div>
 <div className="form-row"><label>Что вас интересует?<span className="select-wrap"><select name="service" defaultValue={preset.service??'tours'}>{services.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select><Icon name="chevron"/></span></label><label>Направление<input name="destination" placeholder="Страна или маршрут" defaultValue={preset.destination} maxLength={100}/></label></div>
 <div className="form-row"><label>Когда планируете поездку?<input name="dates" placeholder="Даты или примерный месяц" defaultValue={preset.dates} maxLength={100}/></label><label>Кто едет?<input name="travelers" placeholder="Например, 2 взрослых и ребёнок" defaultValue={preset.travelers} maxLength={100}/></label></div>
 <label>Пожелания <span className="muted">(необязательно)</span><textarea name="message" placeholder="Расскажите, о каком путешествии мечтаете…" rows={3} maxLength={2000}/></label>
 <label className="honeypot" aria-hidden="true">Ваш сайт<input name="website" tabIndex={-1} autoComplete="off"/></label>
 <label className="consent"><input name="consent" type="checkbox" required/><span>Согласен на <Link to="/privacy" target="_blank">обработку персональных данных</Link> для связи по моей заявке.</span></label>
 {error&&<p className="form-error" role="alert">{error}</p>}
 <button className="button primary" disabled={pending} type="submit">{pending?'Отправляем…':'Получить предложение'}{!pending&&<Icon name="send"/>}</button><p className="form-note"><Icon name="lock"/> Никаких обязательств. Только ваше будущее путешествие.</p>
 </form>
}
