export const BRAND = {
  name: 'KAZAN',
  monogram: 'KZ',
  tagline: 'Fire, Steam & Contemporary Asian Hearth',
  subTagline: 'Wood-Fire Wok Atelier & The Jade Cocktail Bar',
  currency: '₹',
  locale: 'en-IN',
  location: {
    street: '14 Hearthstone Promenade, Seaface Pavilion',
    city: 'Mumbai 400018',
    phone: '+91 22 4890 7720',
    email: 'concierge@kazanhearth.in',
  },
  hours: {
    lunch: '12:00 PM – 3:30 PM',
    dinner: '6:30 PM – 11:45 PM',
    bar: '5:30 PM – 1:30 AM (Fri–Sat)',
  },
  tickerItems: [
    'OPEN TODAY 12:00 – 23:45',
    'LIVE WOOD-FIRE WOK STATION EVERY EVENING',
    'HAND-FOLDED DIM SUM TO ORDER',
    'THE JADE BAR — LATE-NIGHT POURINGS UNTIL 1:30 AM',
    'PRIVATE CELLAR TABLES AVAILABLE FOR 8–14 GUESTS',
  ],
  heroRimScript: 'FIRE • STEAM • CRAFT • KAZAN • CONTEMPORARY HEARTH • ',
} as const;

export function formatPrice(amount: number): string {
  return `${BRAND.currency}${amount.toLocaleString(BRAND.locale)}`;
}
