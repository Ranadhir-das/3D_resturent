import type {
  ChefSpecial,
  DiningSpace,
  FeastBundle,
  FloorTableNode,
  WeeklyMood,
} from '../types/restaurant';
import { assetUrl } from '../config/assets';

export const FEAST_BUNDLES: FeastBundle[] = [
  {
    id: 'dim-sum-atelier',
    name: 'Dim Sum Atelier Box',
    subtitle: 'Hand-pleated baskets & silky chili broths made for sharing',
    serves: 'Serves 2–3',
    price: 2290,
    savingsLabel: 'Save ₹210',
    image: assetUrl('assets/spaces/steam-craft.jpg'),
    dishIds: ['truffle-xlb', 'red-oil-wontons', 'jade-lobster-hargow', 'charred-edamame'],
    badge: 'Most Ordered',
  },
  {
    id: 'wok-night-for-two',
    name: 'Wok Night For Two',
    subtitle: 'High-flame tiger prawns, hand-pulled noodles & sesame tart',
    serves: 'Serves 2',
    price: 1890,
    savingsLabel: 'Save ₹180',
    image: assetUrl('assets/dishes/kung-pao-prawns.jpg'),
    dishIds: ['kung-pao-prawns', 'dan-dan-noodles', 'crispy-lotus-stem', 'yuzu-sesame-tart'],
    badge: 'Date Night',
  },
  {
    id: 'imperial-roast-feast',
    name: 'Imperial Roast Feast',
    subtitle: 'Tableside Peking Duck paired with blazing wok icons',
    serves: 'Serves 3–4',
    price: 3490,
    savingsLabel: 'Save ₹370',
    image: assetUrl('assets/spaces/fire-hearth.jpg'),
    dishIds: ['peking-duck', 'kung-pao-prawns', 'dan-dan-noodles', 'yuzu-sesame-tart'],
    badge: "Chef's Signature",
  },
  {
    id: 'kazan-grand-tasting',
    name: 'KAZAN Grand Tasting',
    subtitle: 'The complete 6-course fire-and-steam journey across our kitchen',
    serves: 'Serves 4–5',
    price: 5250,
    savingsLabel: 'Save ₹660',
    image: assetUrl('assets/spaces/space-counter.jpg'),
    dishIds: [
      'truffle-xlb',
      'jade-lobster-hargow',
      'kung-pao-prawns',
      'black-pepper-wagyu',
      'truffle-claypot-rice',
      'yuzu-sesame-tart',
    ],
    badge: 'Full Experience',
  },
];

export const DINING_SPACES: DiningSpace[] = [
  {
    id: 'roast-duck',
    indexLabel: '01',
    name: 'Roast Duck',
    subtitle: 'Lychee-Wood Carved Tableside',
    capacity: 'Carved Live',
    vibe: 'Crisp • Aromatic • Theatrical',
    description:
      'Air-dried for 48 hours and roasted over glowing lychee-wood embers until mahogany crisp, sliced tableside with warm lotus pancakes and plum lacquer.',
    image: assetUrl('assets/dishes/peking-duck.jpg'),
    reservableZoneId: 'main-hearth',
  },
  {
    id: 'chefs-counter',
    indexLabel: '02',
    name: 'Open Hearth',
    subtitle: 'Front-Row to the 450°C Wok',
    capacity: '1–4 Guests',
    vibe: 'High Flame • Sensory • Electric',
    description:
      'Eight coveted obsidian stone seats directly facing our roaring carbon-steel wok battery—feel the heat, smell charred yuzu, and watch every toss.',
    image: assetUrl('assets/spaces/fire-hearth.jpg'),
    reservableZoneId: 'chefs-counter',
  },
  {
    id: 'dim-sum-lab',
    indexLabel: '03',
    name: 'Dim Sum Lab',
    subtitle: 'Cedar Steam & 0.7mm Precision',
    capacity: '2–6 Guests',
    vibe: 'Artisanal • Delicate • Fresh',
    description:
      'Glass-walled atelier where our dim sum masters hand-pleat translucent truffle dumplings and stack fragrant bamboo steamers throughout service.',
    image: assetUrl('assets/spaces/steam-craft.jpg'),
    reservableZoneId: 'main-hearth',
  },
  {
    id: 'wok-classics',
    indexLabel: '04',
    name: 'Wok Classics',
    subtitle: 'Blazing Wok Hei & Coastal Spice',
    capacity: 'Shared Plates',
    vibe: 'Smoky • Citrus • Bold',
    description:
      'Wild tiger prawns, blistered chilies, and Kampot black pepper wagyu flash-seared over roaring flames for unmistakable smokiness.',
    image: assetUrl('assets/dishes/kung-pao-prawns.jpg'),
    reservableZoneId: 'chefs-counter',
  },
  {
    id: 'jade-bar',
    indexLabel: '05',
    name: 'The Jade Bar',
    subtitle: 'Backlit Onyx & Botanical Spirits',
    capacity: '2–4 Guests',
    vibe: 'Nocturnal • Vinyl • Cocktail Craft',
    description:
      'An architectural monolith of glowing smoked-jade onyx pouring tea-infused negronis, clarified yuzu sours, and rare Japanese whiskies until late.',
    image: assetUrl('assets/cocktails/jade-sour.jpg'),
    reservableZoneId: 'jade-bar',
  },
  {
    id: 'main-hearth',
    indexLabel: '06',
    name: 'Main Dining',
    subtitle: 'Warm Walnut & Brass Pendants',
    capacity: '2–6 Guests',
    vibe: 'Lively • Glowing • Intimate',
    description:
      'Circular charred-walnut dining tables bathed in pools of brushed brass candlelight, crafted around the convivial ritual of shared plates.',
    image: assetUrl('assets/spaces/space-dining.jpg'),
    reservableZoneId: 'main-hearth',
  },
  {
    id: 'golden-pours',
    indexLabel: '07',
    name: 'Golden Pours',
    subtitle: 'Champagne Coupes & Tea Infusions',
    capacity: 'Bar & Lounge',
    vibe: 'Effervescent • Floral • Late Night',
    description:
      'Clarified saffron-lychee flutes, roasted oolong old fashioneds, and sparkling sake flights curated to cut cleanly through wok fire.',
    image: assetUrl('assets/cocktails/golden-coupe.jpg'),
    reservableZoneId: 'jade-bar',
  },
  {
    id: 'private-vault',
    indexLabel: '08',
    name: 'Private Vault',
    subtitle: 'Monolithic Walnut & Wine Cellar',
    capacity: '8–14 Guests',
    vibe: 'Exclusive • Candlelit • Bespoke',
    description:
      'Enclosed behind floor-to-ceiling backlit rare wine and single-origin oolong shelves for celebrations, tastings, and bespoke private dinners.',
    image: assetUrl('assets/spaces/space-cellar.jpg'),
    reservableZoneId: 'private-vault',
  },
];

export const FLOORPLAN_TABLES: FloorTableNode[] = [
  /* Chef's Counter along north hearth wall */
  { code: 'C1', label: 'Counter 1', zoneId: 'chefs-counter', seats: 2, position: [-2.1, 0, -2.5], shape: 'stool', available: true, viewNote: 'Direct open-flame wok view' },
  { code: 'C2', label: 'Counter 2', zoneId: 'chefs-counter', seats: 2, position: [-0.7, 0, -2.5], shape: 'stool', available: true, viewNote: 'Center pass & plating theatre' },
  { code: 'C3', label: 'Counter 3', zoneId: 'chefs-counter', seats: 2, position: [0.7, 0, -2.5], shape: 'stool', available: false, viewNote: 'Reserved for 8:00 PM' },
  { code: 'C4', label: 'Counter 4', zoneId: 'chefs-counter', seats: 2, position: [2.1, 0, -2.5], shape: 'stool', available: true, viewNote: 'Facing bamboo steam station' },

  /* Main Hearth circular Lazy Susan tables */
  { code: 'M1', label: 'Hearth M1', zoneId: 'main-hearth', seats: 4, position: [-2.6, 0, -0.3], shape: 'round', available: true, viewNote: 'Warm brass pendant booth' },
  { code: 'M2', label: 'Hearth M2', zoneId: 'main-hearth', seats: 4, position: [-0.5, 0, -0.1], shape: 'round', available: true, viewNote: 'Prime central Lazy Susan' },
  { code: 'M3', label: 'Hearth M3', zoneId: 'main-hearth', seats: 6, position: [-2.4, 0, 1.9], shape: 'round', available: true, viewNote: 'Curved smoked-jade banquette' },
  { code: 'M4', label: 'Hearth M4', zoneId: 'main-hearth', seats: 4, position: [-0.2, 0, 2.0], shape: 'round', available: false, viewNote: 'Reserved' },

  /* Jade Bar lounge tables on east side */
  { code: 'J1', label: 'Jade J1', zoneId: 'jade-bar', seats: 2, position: [2.2, 0, -0.4], shape: 'round', available: true, viewNote: 'Beside backlit onyx bar' },
  { code: 'J2', label: 'Jade J2', zoneId: 'jade-bar', seats: 3, position: [2.5, 0, 1.4], shape: 'round', available: true, viewNote: 'Intimate vinyl-deck corner' },

  /* Private Cellar Vault on south-east */
  { code: 'V1', label: 'Cellar Vault', zoneId: 'private-vault', seats: 10, position: [1.4, 0, 3.3], shape: 'rect', available: true, viewNote: 'Private monolithic walnut table' },
];

export const CHEF_SPECIALS: ChefSpecial[] = [
  {
    id: 'sp-wagyu',
    eyebrow: "TONIGHT'S HEARTH SPECIAL",
    headline: 'Wok-Seared',
    highlight: 'BLACK PEPPER WAGYU',
    description:
      'Limited nightly allocation of A5 tenderloin kissed by lychee charcoal smoke and hand-cracked Kampot peppercorns.',
    price: 1850,
    dishId: 'black-pepper-wagyu',
    image: assetUrl('assets/dishes/black-pepper-wagyu.jpg'),
    availableCount: 'Only 7 portions tonight',
  },
  {
    id: 'sp-xlb',
    eyebrow: 'HAND-FOLDED TO ORDER',
    headline: 'Steamed Fresh',
    highlight: 'BLACK TRUFFLE XLB',
    description:
      'Pleated eighteen times by hand right before steaming, crowned with freshly shaved winter Périgord black truffle.',
    price: 680,
    dishId: 'truffle-xlb',
    image: assetUrl('assets/dishes/truffle-xlb.jpg'),
    availableCount: 'Steamed every 15 mins',
  },
  {
    id: 'sp-duck',
    eyebrow: 'CARVED TABLESIDE',
    headline: '48-Hour Air-Dried',
    highlight: 'LYCHEE ROAST DUCK',
    description:
      'Glass-crisp mahogany skin roasted over fragrant orchard wood, presented whole and carved alongside warm pancakes.',
    price: 1650,
    dishId: 'peking-duck',
    image: assetUrl('assets/dishes/peking-duck.jpg'),
    availableCount: 'Pre-reserve recommended',
  },
];

export const WEEKLY_MOODS: WeeklyMood[] = [
  {
    id: 'm1',
    day: 'TUE & FRI',
    title: "DJ's Choice",
    time: '9:00 PM – 1:30 AM',
    description: 'Vinyl lounge sets spun live while guests raise cocktails around the booth.',
    image: assetUrl('assets/moods/djs-choice.jpg'),
    tag: 'Vinyl Night',
  },
  {
    id: 'm2',
    day: 'THURSDAYS',
    title: 'Sunset Sessions',
    time: '5:30 PM – 8:30 PM',
    description: 'Golden-hour citrus cocktails & shared small plates with friends.',
    image: assetUrl('assets/moods/sunset-sessions.jpg'),
    tag: 'Golden Hour',
  },
  {
    id: 'm3',
    day: 'MON – WED',
    title: 'After Work',
    time: '5:00 PM – 7:30 PM',
    description: 'Relaxed bar-counter pours, laughs & crisp wok bites after office hours.',
    image: assetUrl('assets/moods/after-work.jpg'),
    tag: 'Aperitivo',
  },
  {
    id: 'm4',
    day: 'SUNDAYS',
    title: 'Slow Sundays',
    time: '12:00 PM – 4:00 PM',
    description: 'Sunlit weekend dim sum baskets, champagne flutes & unhurried conversation.',
    image: assetUrl('assets/moods/slow-sundays.jpg'),
    tag: 'Dim Sum Brunch',
  },
  {
    id: 'm5',
    day: 'NIGHTLY',
    title: 'Behind The Bar',
    time: '8:00 PM – 1:30 AM',
    description: 'Front-row cocktail craft, flamed citrus mist & bespoke tea infusions.',
    image: assetUrl('assets/moods/behind-the-bar.jpg'),
    tag: 'Mixology',
  },
  {
    id: 'm6',
    day: 'FRI – SAT',
    title: 'Late-Night Toast',
    time: '9:30 PM – 1:30 AM',
    description: 'Candlelit feasts, clinking glasses & sizzling late-night wok icons.',
    image: assetUrl('assets/moods/late-night-toast.jpg'),
    tag: 'Dinner Club',
  },
];
