export type DietaryTag = 'veg' | 'non-veg' | 'vegan' | 'gluten-free' | 'chef-signature';

export type MenuCategory =
  | 'dim-sum'
  | 'small-plates'
  | 'wok'
  | 'roast'
  | 'noodles-rice'
  | 'desserts';

export interface IngredientCallout {
  id: string;
  name: string;
  note: string;
  angleDeg: number;
  distance: number;
}

export interface Dish {
  id: string;
  name: string;
  shortName: string;
  category: MenuCategory;
  price: number;
  description: string;
  tastingNotes: string[];
  spiceLevel: 0 | 1 | 2 | 3;
  dietary: DietaryTag[];
  imageTop: string;
  bowlGlaze: 'obsidian' | 'celadon' | 'sandstone' | 'terracotta';
  servingWeight?: string;
  atmosphereHex?: {
    bg: string;
    glow: string;
    accent: string;
  };
  ingredients?: IngredientCallout[];
  featuredInHero?: boolean;
  heroOrder?: number;
}

export interface Cocktail {
  id: string;
  indexLabel: string;
  name: string;
  spirit: string;
  price: number;
  zeroProofAvailable: boolean;
  tagline: string;
  notes: string;
  image: string;
  flavorProfile: {
    smoky: number;
    citrus: number;
    botanical: number;
    spice: number;
  };
}

export interface FeastBundle {
  id: string;
  name: string;
  subtitle: string;
  serves: string;
  price: number;
  savingsLabel: string;
  image: string;
  dishIds: string[];
  badge: string;
}

export interface DiningSpace {
  id: string;
  indexLabel: string;
  name: string;
  subtitle: string;
  capacity: string;
  vibe: string;
  description: string;
  image: string;
  reservableZoneId?: 'main-hearth' | 'chefs-counter' | 'jade-bar' | 'private-vault';
}

export interface FloorTableNode {
  code: string;
  label: string;
  zoneId: 'main-hearth' | 'chefs-counter' | 'jade-bar' | 'private-vault';
  seats: number;
  position: [number, number, number];
  shape: 'round' | 'rect' | 'stool';
  available: boolean;
  viewNote: string;
}

export interface WeeklyMood {
  id: string;
  day: string;
  title: string;
  time: string;
  description: string;
  image: string;
  tag: string;
}

export interface ChefSpecial {
  id: string;
  eyebrow: string;
  headline: string;
  highlight: string;
  description: string;
  price: number;
  dishId: string;
  image: string;
  availableCount: string;
}

export interface TableItem {
  dishId: string;
  quantity: number;
  slotIndex: number;
}

export interface ReservationDraft {
  dateISO: string;
  timeSlot: string;
  guests: number;
  zoneId: 'main-hearth' | 'chefs-counter' | 'jade-bar' | 'private-vault';
  selectedTableCode: string | null;
  occasion: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  dietaryNotes: string;
  attachTableSelection: boolean;
}

export interface ReservationConfirmation {
  code: string;
  draft: ReservationDraft;
  createdAtISO: string;
  attachedDishCount: number;
  attachedTotal: number;
}

export type GraphicsTier = 'high' | 'medium' | 'minimal';
