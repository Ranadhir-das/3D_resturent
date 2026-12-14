import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  GraphicsTier,
  ReservationConfirmation,
  ReservationDraft,
  TableItem,
} from '../types/restaurant';
import { DISHES } from '../data/dishes';
import { MAX_VISUAL_PLATES } from '../three/utils/tableSlots';

export interface DishFlight {
  flightId: number;
  dishId: string;
  instanceKey: string;
  source: 'hero' | 'menu';
  originX: number;
  originY: number;
  originSize: number;
  durationMs: number;
}

export interface AddDishOptions {
  source?: 'hero' | 'menu';
  originEl?: HTMLElement | null;
}

let nextFlightId = 1;

function getTodayISO(): string {
  const now = new Date();
  return now.toISOString().split('T')[0];
}

function findNextFreeSlot(items: TableItem[]): number {
  const used = new Set(items.map((i) => i.slotIndex));
  for (let i = 0; i < MAX_VISUAL_PLATES; i++) {
    if (!used.has(i)) return i;
  }
  return items.length % MAX_VISUAL_PLATES;
}

export type PreloaderPhase = 'ignite' | 'flying' | 'done';

interface RestaurantStore {
  /* Preloader & Motion */
  preloaderDone: boolean;
  preloaderPhase: PreloaderPhase;
  setPreloaderDone: (done: boolean) => void;
  setPreloaderPhase: (phase: PreloaderPhase) => void;
  motionPaused: boolean;
  toggleMotionPaused: () => void;
  setMotionPaused: (paused: boolean) => void;
  graphicsTier: GraphicsTier;
  setGraphicsTier: (tier: GraphicsTier) => void;

  /* Hero Turntable */
  activeHeroIndex: number;
  setActiveHeroIndex: (index: number) => void;

  /* Interactive 3D Table Builder */
  tableItems: TableItem[];
  lastAddedDishId: string | null;
  selectedPlateDishId: string | null;
  activeFlights: DishFlight[];
  pendingFlightKeys: Record<string, true>;
  recentlyLandedKeys: Record<string, number>;
  setSelectedPlateDishId: (id: string | null) => void;
  addDishToTable: (dishId: string, options?: AddDishOptions) => void;
  completeDishFlight: (flightId: number, instanceKey: string) => void;
  decrementDishFromTable: (dishId: string) => void;
  removeDishFromTable: (dishId: string) => void;
  loadFeastOntoTable: (dishIds: string[]) => void;
  clearTable: () => void;

  /* UI Drawers / Modals */
  tableDrawerOpen: boolean;
  setTableDrawerOpen: (open: boolean) => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  quickMenuOpen: boolean;
  setQuickMenuOpen: (open: boolean) => void;
  floorplanModalOpen: boolean;
  setFloorplanModalOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;

  /* Reservation Studio */
  reservationDraft: ReservationDraft;
  updateReservationDraft: (partial: Partial<ReservationDraft>) => void;
  latestConfirmation: ReservationConfirmation | null;
  setLatestConfirmation: (conf: ReservationConfirmation | null) => void;
}

const DEFAULT_RESERVATION: ReservationDraft = {
  dateISO: getTodayISO(),
  timeSlot: '8:00 PM',
  guests: 4,
  zoneId: 'main-hearth',
  selectedTableCode: 'M2',
  occasion: 'Dinner',
  guestName: '',
  guestEmail: '',
  guestPhone: '',
  dietaryNotes: '',
  attachTableSelection: true,
};

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useRestaurantStore = create<RestaurantStore>()(
  persist(
    (set, get) => ({
      preloaderDone: false,
      preloaderPhase: 'ignite',
      setPreloaderDone: (done) =>
        set({ preloaderDone: done, preloaderPhase: done ? 'done' : 'ignite' }),
      setPreloaderPhase: (phase) =>
        set({ preloaderPhase: phase, preloaderDone: phase === 'done' }),
      motionPaused: false,
      toggleMotionPaused: () => set((s) => ({ motionPaused: !s.motionPaused })),
      setMotionPaused: (paused) => set({ motionPaused: paused }),
      graphicsTier: 'high',
      setGraphicsTier: (tier) => set({ graphicsTier: tier }),

      activeHeroIndex: 0,
      setActiveHeroIndex: (index) => set({ activeHeroIndex: index }),

      /* Seed 2 signature dishes initially so the 3D table looks immediately inviting! */
      tableItems: [
        { dishId: 'truffle-xlb', quantity: 1, slotIndex: 0 },
        { dishId: 'kung-pao-prawns', quantity: 1, slotIndex: 1 },
      ],
      lastAddedDishId: null,
      selectedPlateDishId: null,
      activeFlights: [],
      pendingFlightKeys: {},
      recentlyLandedKeys: {},
      setSelectedPlateDishId: (id) => set({ selectedPlateDishId: id }),

      addDishToTable: (dishId, options) => {
        const dish = DISHES.find((d) => d.id === dishId);
        const state = get();
        const existing = state.tableItems.find((item) => item.dishId === dishId);
        const newCopyIndex = existing ? existing.quantity : 0;
        const instanceKey = `${dishId}::${newCopyIndex}`;

        const nextTableItems = existing
          ? state.tableItems.map((item) =>
              item.dishId === dishId ? { ...item, quantity: item.quantity + 1 } : item
            )
          : [
              ...state.tableItems,
              { dishId, quantity: 1, slotIndex: findNextFreeSlot(state.tableItems) },
            ];

        // Compute total visual plate index so we only launch a 3D flight if this copy fits on the table
        const totalPlatesAfter = nextTableItems.reduce((sum, it) => sum + it.quantity, 0);
        const prefersReduced =
          typeof window !== 'undefined' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const shouldAnimateFlight =
          Boolean(options?.source) &&
          !state.motionPaused &&
          !prefersReduced &&
          totalPlatesAfter <= MAX_VISUAL_PLATES;

        let nextFlights = state.activeFlights;
        let nextPending = state.pendingFlightKeys;

        if (shouldAnimateFlight && options?.source) {
          const isHero = options.source === 'hero';
          let originX = typeof window !== 'undefined' ? window.innerWidth * 0.5 : 640;
          let originY = typeof window !== 'undefined' ? window.innerHeight * 0.5 : 360;
          let originSize = isHero ? 250 : 58;

          if (!isHero && options.originEl) {
            const rect = options.originEl.getBoundingClientRect();
            originX = rect.left + rect.width * 0.5;
            originY = rect.top + rect.height * 0.5;
            originSize = Math.max(48, Math.min(rect.width, 72));
          } else if (isHero && typeof window !== 'undefined') {
            // Launch directly from the center-stage 3D Spotlight dish on desktop
            const isDesktop = window.innerWidth >= 1024;
            originX = isDesktop ? window.innerWidth * 0.5 : window.innerWidth * 0.5;
            originY = isDesktop ? window.innerHeight * 0.5 : window.innerHeight * 0.44;
            originSize = isDesktop ? 270 : 180;
          }

          const flight: DishFlight = {
            flightId: nextFlightId++,
            dishId,
            instanceKey,
            source: options.source,
            originX,
            originY,
            originSize,
            durationMs: isHero ? 1050 : 540,
          };

          nextFlights = [...state.activeFlights, flight];
          nextPending = { ...state.pendingFlightKeys, [instanceKey]: true };
        }

        set({
          tableItems: nextTableItems,
          lastAddedDishId: dishId,
          activeFlights: nextFlights,
          pendingFlightKeys: nextPending,
        });

        if (dish) {
          get().showToast(`Plated ${dish.shortName} onto your table`);
        }
      },

      completeDishFlight: (flightId, instanceKey) =>
        set((state) => {
          const nextPending = { ...state.pendingFlightKeys };
          delete nextPending[instanceKey];
          return {
            activeFlights: state.activeFlights.filter((f) => f.flightId !== flightId),
            pendingFlightKeys: nextPending,
            recentlyLandedKeys: {
              ...state.recentlyLandedKeys,
              [instanceKey]: performance.now(),
            },
          };
        }),

      decrementDishFromTable: (dishId) =>
        set((state) => {
          const existing = state.tableItems.find((i) => i.dishId === dishId);
          if (!existing) return state;
          if (existing.quantity <= 1) {
            return {
              tableItems: state.tableItems.filter((i) => i.dishId !== dishId),
              selectedPlateDishId:
                state.selectedPlateDishId === dishId ? null : state.selectedPlateDishId,
            };
          }
          return {
            tableItems: state.tableItems.map((i) =>
              i.dishId === dishId ? { ...i, quantity: i.quantity - 1 } : i
            ),
          };
        }),

      removeDishFromTable: (dishId) =>
        set((state) => ({
          tableItems: state.tableItems.filter((i) => i.dishId !== dishId),
          selectedPlateDishId:
            state.selectedPlateDishId === dishId ? null : state.selectedPlateDishId,
        })),

      loadFeastOntoTable: (dishIds) => {
        const unique = Array.from(new Set(dishIds)).slice(0, MAX_VISUAL_PLATES);
        const mapped: TableItem[] = unique.map((dishId, idx) => ({
          dishId,
          quantity: 1,
          slotIndex: idx,
        }));
        set({
          tableItems: mapped,
          lastAddedDishId: unique[0] ?? null,
          activeFlights: [],
          pendingFlightKeys: {},
        });
        get().showToast(`Feast curated — ${unique.length} signature dishes plated on your table`);
      },

      clearTable: () => {
        set({
          tableItems: [],
          selectedPlateDishId: null,
          activeFlights: [],
          pendingFlightKeys: {},
        });
        get().showToast('Table cleared');
      },

      tableDrawerOpen: false,
      setTableDrawerOpen: (open) => set({ tableDrawerOpen: open }),
      mobileNavOpen: false,
      setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
      quickMenuOpen: false,
      setQuickMenuOpen: (open) => set({ quickMenuOpen: open }),
      floorplanModalOpen: false,
      setFloorplanModalOpen: (open) => set({ floorplanModalOpen: open }),

      toastMessage: null,
      showToast: (msg) => {
        if (toastTimer) clearTimeout(toastTimer);
        set({ toastMessage: msg });
        toastTimer = setTimeout(() => {
          set({ toastMessage: null });
        }, 2800);
      },

      reservationDraft: DEFAULT_RESERVATION,
      updateReservationDraft: (partial) =>
        set((state) => ({
          reservationDraft: { ...state.reservationDraft, ...partial },
        })),
      latestConfirmation: null,
      setLatestConfirmation: (conf) => set({ latestConfirmation: conf }),
    }),
    {
      name: 'kazan-restaurant-state-v1',
      partialize: (state) => ({
        tableItems: state.tableItems,
        reservationDraft: state.reservationDraft,
      }),
    }
  )
);

export function computeTableTotals(items: TableItem[]): {
  totalDishes: number;
  subtotal: number;
  recommendedGuests: string;
} {
  let totalDishes = 0;
  let subtotal = 0;
  for (const item of items) {
    const dish = DISHES.find((d) => d.id === item.dishId);
    if (dish) {
      totalDishes += item.quantity;
      subtotal += dish.price * item.quantity;
    }
  }
  const recommendedGuests =
    totalDishes === 0
      ? 'Start plating dishes'
      : totalDishes <= 2
        ? 'Ideal for 1–2 Guests'
        : totalDishes <= 4
          ? 'Ideal for 2–3 Guests'
          : totalDishes <= 6
            ? 'Ideal for 3–5 Guests'
            : 'Feast for 5–8 Guests';

  return { totalDishes, subtotal, recommendedGuests };
}
