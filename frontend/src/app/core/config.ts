export const API_URL = '/api';

export const APP_CONFIG = {
  cafeName: 'Le Jasmin — Café & Salon de Thé',
  tagline: "L'art du café, le calme du salon de thé",
  phone: '+216 71 234 567',
  email: 'contact@lejasmin.tn',
  address: '12 Rue des Jasmins, La Marsa, 2070 Tunis, Tunisie',
  whatsappNumber: '21671234567', // format international sans +
  whatsappMessage: 'Bonjour, je souhaite réserver une table ou avoir des informations sur Le Jasmin.',
  instagram: 'https://instagram.com',
  facebook: 'https://facebook.com',
  currency: 'DT',
  mapsQuery: 'La+Marsa+Tunisie'
};

export function whatsappUrl(message = APP_CONFIG.whatsappMessage): string {
  return `https://wa.me/${APP_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function formatPrice(value: number | string | null | undefined): string {
  const n = Number(value ?? 0);
  return `${Number.isInteger(n) ? n : n.toFixed(2)} DT`;
}
