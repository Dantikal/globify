import { contacts } from '../config/site'

export const waLink = (text) => `https://wa.me/${contacts.whatsapp}?text=${encodeURIComponent(text)}`
