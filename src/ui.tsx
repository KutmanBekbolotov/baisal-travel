import { useEffect } from 'react'
import { company } from '../shared/catalog'
import { phoneHref, whatsappPhoneHref } from './contact'
import { useLocation, Link } from 'react-router-dom'
import { FiGlobe, FiNavigation, FiMapPin, FiCalendar, FiUsers, FiCheck, FiPhone, FiMail, FiMenu, FiX, FiChevronDown, FiCompass, FiShield, FiMap, FiHeart, FiPlus, FiMinus, FiSun, FiCoffee, FiLock, FiSearch } from 'react-icons/fi'
import { LuPlane, LuHotel, LuCarFront, LuBookOpen, LuMountain, LuTreePalm, LuBuilding2, LuSend, LuLuggage } from 'react-icons/lu'
export const icons = {globe:FiGlobe,plane:LuPlane,hotel:LuHotel,car:LuCarFront,passport:LuBookOpen,shield:FiShield,map:FiMapPin,calendar:FiCalendar,users:FiUsers,check:FiCheck,phone:FiPhone,mail:FiMail,menu:FiMenu,close:FiX,chevron:FiChevronDown,compass:FiCompass,route:FiMap,heart:FiHeart,plus:FiPlus,minus:FiMinus,sun:FiSun,coffee:FiCoffee,lock:FiLock,search:FiSearch,mountain:LuMountain,palm:LuTreePalm,city:LuBuilding2,send:LuSend,luggage:LuLuggage,navigation:FiNavigation}
export function Icon({name,className=''}:{name:keyof typeof icons;className?:string}){const Component=icons[name];return <Component aria-hidden="true" className={className}/>}
export function Logo(){return <Link to="/" className="logo" aria-label="Baisal Travel — главная"><img src="/images/baisal-travel-logo.jpg" width="1080" height="507" alt="Baisal Travel"/></Link>}
export function PageEffects(){const {pathname}=useLocation();useEffect(()=>{window.scrollTo({top:0,behavior:'instant'});const titles:Record<string,string>={'/':company.slogan,'/destinations':'Направления','/services':'Услуги','/transfers':'Трансферы по Кыргызстану','/about':'О компании','/contacts':'Контакты','/privacy':'Обработка персональных данных','/admin':'Заявки'};document.title=`${titles[pathname]??'Ваше путешествие'} — Baisal Travel`;const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));return ()=>observer.disconnect();},[pathname]);return null}
export function FlightPath(){return <svg className="flight-path" viewBox="0 0 520 270" fill="none" aria-hidden="true"><path d="M10 240C100 235 107 82 241 118c122 33 60 119-7 80C172 162 297 3 499 35" stroke="currentColor" strokeWidth="1.2" strokeDasharray="5 7"/><circle cx="10" cy="240" r="4" fill="currentColor"/><g className="flying-plane"><path d="m493 32-16-9 2-4 21 6 12-8 4 2-8 13 6 20-4 2-10-15-8 4-3-3 4-8Z" fill="currentColor"/></g></svg>}
export function Breadcrumb({current}:{current:string}){return <div className="breadcrumb"><Link to="/">Главная</Link><span>/</span><span>{current}</span></div>}

export function CompanyPhones(){
 return <ul className="company-phones">{company.phones.map(phone=><li key={phone}><a href={phoneHref(phone)}>{phone}</a><a className="whatsapp-link" href={whatsappPhoneHref(phone)} target="_blank" rel="noreferrer" aria-label={`WhatsApp: ${phone}`}>WhatsApp</a></li>)}</ul>
}
