import type { Cocktail } from '../types/restaurant';
import { assetUrl } from '../config/assets';

export const COCKTAILS: Cocktail[] = [
  {
    id: 'sichuan-rita',
    indexLabel: '01',
    name: 'Sichuan Yuzu Rita',
    spirit: 'Blanco Tequila • Yuzu • Erjingtiao Salt',
    price: 820,
    zeroProofAvailable: true,
    tagline: 'Bright citrus collision with an electric peppercorn rim.',
    notes:
      'Reposado agave infused with toasted Sichuan buds, fresh Kochi yuzu juice, blood orange cordial, and smoked chili sea salt.',
    image: assetUrl('assets/cocktails/sichuan-rita.jpg'),
    flavorProfile: { smoky: 42, citrus: 92, botanical: 48, spice: 76 },
  },
  {
    id: 'jade-sour',
    indexLabel: '02',
    name: 'Smoked Jade Sour',
    spirit: 'Japanese Gin • Ceremonial Matcha • Hinoki',
    price: 860,
    zeroProofAvailable: true,
    tagline: 'Velvet emerald botanicals veiled in cedar incense.',
    notes:
      'Small-batch botanical gin shaken with stone-milled Uji matcha, yuzu acid, velvet aquafaba foam, and cold hinoki wood smoke.',
    image: assetUrl('assets/cocktails/jade-sour.jpg'),
    flavorProfile: { smoky: 58, citrus: 74, botanical: 96, spice: 18 },
  },
  {
    id: 'jasmine-negroni',
    indexLabel: '03',
    name: 'Jasmine Negroni',
    spirit: 'Jasmine-Infused Gin • Vermouth • Campari',
    price: 890,
    zeroProofAvailable: false,
    tagline: 'Ruby bittersweet elegance steeped in night-blooming petals.',
    notes:
      'Cold-steeped silver-needle jasmine tea gin stirred over hand-cut crystal ice with spiced sweet vermouth and bitter aperitivo.',
    image: assetUrl('assets/cocktails/jasmine-negroni.jpg'),
    flavorProfile: { smoky: 20, citrus: 62, botanical: 90, spice: 35 },
  },
  {
    id: 'oolong-fashioned',
    indexLabel: '04',
    name: 'Toasted Oolong Fashioned',
    spirit: 'Japanese Whisky • Roasted Oolong • Flame Peel',
    price: 980,
    zeroProofAvailable: false,
    tagline: 'Amber hearth fire distilled into slow-sipping warmth.',
    notes:
      'Single-malt whisky fat-washed with charcoal-roasted oolong tea, toasted sesame bitters, and flamed blood-orange oil over hand-carved crystal ice.',
    image: assetUrl('assets/cocktails/oolong-fashioned.jpg'),
    flavorProfile: { smoky: 88, citrus: 38, botanical: 54, spice: 44 },
  },
  {
    id: 'yuzu-sunset',
    indexLabel: '05',
    name: 'Yuzu Sunset Highball',
    spirit: 'Shochu • Blood Orange • Red Shiso',
    price: 790,
    zeroProofAvailable: true,
    tagline: 'Crisp, sparkling sunset refresher built for the hearth.',
    notes:
      'Sweet-potato shochu lengthened with artisanal blood-orange soda, fresh Kochi yuzu wheel, crushed red shiso leaf, and crystal ice spear.',
    image: assetUrl('assets/cocktails/yuzu-sunset.jpg'),
    flavorProfile: { smoky: 26, citrus: 90, botanical: 78, spice: 46 },
  },
  {
    id: 'lychee-spritz',
    indexLabel: '06',
    name: 'Lychee Saffron Spritz',
    spirit: 'Champagne • Kashmiri Saffron • Lychee',
    price: 920,
    zeroProofAvailable: true,
    tagline: 'Effervescent golden-hour luxury with delicate orchard florals.',
    notes:
      'Clarified fresh lychee nectar steeped with golden Kashmiri saffron threads, elderflower liqueur, and dry brut champagne.',
    image: assetUrl('assets/cocktails/lychee-spritz.jpg'),
    flavorProfile: { smoky: 10, citrus: 68, botanical: 84, spice: 26 },
  },
  {
    id: 'golden-coupe',
    indexLabel: '07',
    name: 'Champagne Ember Coupe',
    spirit: 'Cognac • Ginger Shrub • Brut Reserve',
    price: 1050,
    zeroProofAvailable: true,
    tagline: 'Shimmering late-night celebration in a chilled coupe.',
    notes:
      'VSOP Cognac balanced with caramelized young-ginger shrub, burnt honey, crisp champagne, and edible gold ember shimmer.',
    image: assetUrl('assets/cocktails/golden-coupe.jpg'),
    flavorProfile: { smoky: 36, citrus: 58, botanical: 45, spice: 66 },
  },
  {
    id: 'sesame-espresso',
    indexLabel: '08',
    name: 'Black Sesame Martini',
    spirit: 'Craft Vodka • Roasted Sesame • Cold Brew',
    price: 840,
    zeroProofAvailable: true,
    tagline: 'Velvety midnight digestif with golden crema and dark cocoa.',
    notes:
      'Stone-ground roasted black sesame cream shaken hard with single-origin cold brew espresso, craft vodka, and roasted coffee beans.',
    image: assetUrl('assets/cocktails/sesame-martini.jpg'),
    flavorProfile: { smoky: 70, citrus: 14, botanical: 32, spice: 22 },
  },
];
