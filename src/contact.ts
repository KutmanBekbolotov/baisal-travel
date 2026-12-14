import { company } from '../shared/catalog'

export const tourPhone = '+996 997 282 823'
export const visaPhone = '+996 508 282 328'
export const transferPhone = '+996 551 484 820'
export const instagramUrl = 'https://www.instagram.com/baisal.travel.vip?cnvx=MXZidXRmMmY2a3hzZA=='
export const whatsappOnly = import.meta.env.VITE_WHATSAPP_ONLY === 'true'

export function phoneHref(phone: string) {
  return 'tel:' + phone.replace(/\s/g, '')
}

export function whatsappPhoneHref(phone: string, message?: string) {
  return 'https://wa.me/' + phone.replace(/\D/g, '') + (message ? '?text=' + encodeURIComponent(message) : '')
}

export function whatsappHref(transfer = false, message?: string) {
  return whatsappPhoneHref(transfer ? transferPhone : company.phone, message)
}

export const officeMapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${company.address}, БЦ Азимут`)

export function inquiryWhatsappHref(service?: string, message?: string) {
  if (!service || service === 'tours') return whatsappPhoneHref(tourPhone, message)
  if (service === 'visa') return whatsappPhoneHref(visaPhone, message)
  return whatsappHref(service === 'transfers', message)
}
