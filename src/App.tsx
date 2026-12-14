import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { company } from '../shared/catalog'
import { Icon, Logo, PageEffects } from './ui'
import { InquiryForm } from './InquiryForm'
import type { InquiryPreset } from './InquiryForm'
import { Home, Destinations, DestinationPage, ServicesPage, ServicePage, Transfers, About, Contacts, Privacy, NotFound } from './pages'
import { Admin } from './Admin'
import { instagramUrl, phoneHref, whatsappHref, whatsappOnly } from './contact'
export type OpenInquiry=(preset?:InquiryPreset)=>void;
export default function App(){
 const [menu,setMenu]=useState(false),[preset,setPreset]=useState<InquiryPreset>({});const dialog=useRef<HTMLDialogElement>(null),lastFocus=useRef<HTMLElement|null>(null);const location=useLocation();
 function openInquiry(value:InquiryPreset={}){
  if(whatsappOnly){
   const transfer = value.service === 'transfers';
   const message = transfer && value.destination
    ? ['Здравствуйте! Хотелось бы узнать стоимость трансфера.', value.destination, value.travelers].filter(Boolean).join('\n')
    : undefined;
   window.location.assign(whatsappHref(transfer, message));
   return;
  }
  lastFocus.current=document.activeElement as HTMLElement;setPreset(value);dialog.current?.showModal();}
 function closeInquiry(){dialog.current?.close();lastFocus.current?.focus();}
 useEffect(()=>{setMenu(false);dialog.current?.close();},[location.pathname]);
 const links=[['/destinations','Направления'],['/services','Услуги'],['/transfers','Трансферы'],['/about','О нас'],['/contacts','Контакты']];
 return <><PageEffects/><a className="skip-link" href="#main">К содержимому</a>
 <header className="header"><div className="container nav-bar"><Logo/><nav aria-label="Основная навигация" className={menu?'navigation open':'navigation'}>{links.map(([url,label])=><NavLink key={url} to={url}>{label}</NavLink>)}</nav><div className="nav-actions"><a href={phoneHref(company.phone)} className="nav-phone"><Icon name="phone"/>{company.phone}</a><button className="button primary small" onClick={()=>openInquiry()}>Подобрать тур</button><button className="menu-toggle icon-button" aria-label={menu?'Закрыть меню':'Открыть меню'} aria-expanded={menu} onClick={()=>setMenu(!menu)}><Icon name={menu?'close':'menu'}/></button></div></div></header>
 <main id="main"><Routes><Route path="/" element={<Home openInquiry={openInquiry}/>}/><Route path="/destinations" element={<Destinations openInquiry={openInquiry}/>}/><Route path="/destinations/:id" element={<DestinationPage openInquiry={openInquiry}/>}/><Route path="/services" element={<ServicesPage openInquiry={openInquiry}/>}/><Route path="/services/:id" element={<ServicePage openInquiry={openInquiry}/>}/><Route path="/transfers" element={<Transfers openInquiry={openInquiry}/>}/><Route path="/about" element={<About openInquiry={openInquiry}/>}/><Route path="/contacts" element={<Contacts/>}/><Route path="/privacy" element={<Privacy/>}/><Route path="/admin" element={<Admin/>}/><Route path="*" element={<NotFound/>}/></Routes></main>
 <footer className="footer"><div className="container footer-grid"><div className="footer-brand"><Logo/><p>Путешествия, о которых<br/>хочется рассказывать.</p><span className="footer-location"><Icon name="map"/> Из Бишкека — в ваш мир</span></div><div><h3>Откройте мир</h3><Link to="/destinations">Все направления</Link><Link to="/destinations/kyrgyzstan">Кыргызстан</Link><Link to="/transfers">Трансферы</Link><Link to="/about">О компании</Link></div><div><h3>Всё для поездки</h3><Link to="/services/flights">Авиабилеты</Link><Link to="/services/visa">Визы и документы</Link><Link to="/services/hotels">Отели и виллы</Link><Link to="/services/insurance">Страхование</Link></div><div className="footer-contact"><h3>Давайте знакомиться</h3><a href={phoneHref(company.phone)}>{company.phone}</a><a href={'mailto:'+company.email}>{company.email}</a><p>{company.address}<br/>{company.location}</p><a href={whatsappHref()} target="_blank" rel="noreferrer" className="whatsapp-link">Написать в WhatsApp <Icon name="send"/></a><a href={instagramUrl} target="_blank" rel="noreferrer">Instagram · @baisal.travel.vip</a></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} Baisal Travel</span><span>С заботой о вашем путешествии</span><Link to="/privacy">Персональные данные</Link></div></footer>
 {!whatsappOnly&&<dialog ref={dialog} className="inquiry-dialog" onClick={e=>{if(e.target===dialog.current)closeInquiry()}} onClose={()=>lastFocus.current?.focus()}><button className="dialog-close icon-button" aria-label="Закрыть" onClick={closeInquiry}><Icon name="close"/></button><div className="dialog-intro"><span className="eyebrow">ВАШЕ ПУТЕШЕСТВИЕ</span><h2>Начнём с мечты</h2><p>Оставьте контакты — всё остальное обсудим вместе.</p></div><InquiryForm key={JSON.stringify(preset)} preset={preset}/></dialog>}
 </>
}
