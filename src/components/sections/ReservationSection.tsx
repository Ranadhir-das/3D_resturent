import { lazy, Suspense, useMemo, useState } from 'react';
import {
  Box,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Minus,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react';
import { assetUrl } from '../../config/assets';
import { formatPrice } from '../../config/brand';
import { DINING_SPACES, FLOORPLAN_TABLES } from '../../data/spaces';
import {
  downloadReservationICS,
  getMockTimeSlots,
  getUpcomingDates,
  submitMockReservation,
} from '../../services/bookingService';
import {
  computeTableTotals,
  useRestaurantStore,
} from '../../store/useRestaurantStore';
import { NativeDialog } from '../ui/NativeDialog';
import type { FloorTableNode, ReservationDraft } from '../../types/restaurant';

const Floorplan3DScene = lazy(
  () => import('../../three/scenes/Floorplan3DScene')
);

const OCCASIONS = ['Dinner', 'Anniversary', 'Birthday', 'Business', 'Celebration'];

const ZONES: {
  id: ReservationDraft['zoneId'];
  label: string;
  note: string;
  image: string;
}[] = [
  {
    id: 'main-hearth',
    label: 'Main Hearth',
    note: 'Round walnut tables under warm brass pendants',
    image: assetUrl('assets/spaces/space-dining.jpg'),
  },
  {
    id: 'chefs-counter',
    label: "Chef's Counter",
    note: 'Front-row obsidian stone facing roaring woks',
    image: assetUrl('assets/spaces/space-counter.jpg'),
  },
  {
    id: 'jade-bar',
    label: 'The Jade Bar',
    note: 'Backlit smoked-jade onyx & nocturnal vinyl',
    image: assetUrl('assets/spaces/space-bar.jpg'),
  },
  {
    id: 'private-vault',
    label: 'Private Vault',
    note: 'Candlelit cellar table for 8–14 guests',
    image: assetUrl('assets/spaces/space-cellar.jpg'),
  },
];

export function ReservationSection() {
  const draft = useRestaurantStore((s) => s.reservationDraft);
  const updateDraft = useRestaurantStore((s) => s.updateReservationDraft);
  const tableItems = useRestaurantStore((s) => s.tableItems);
  const floorplanModalOpen = useRestaurantStore((s) => s.floorplanModalOpen);
  const setFloorplanModalOpen = useRestaurantStore((s) => s.setFloorplanModalOpen);
  const latestConfirmation = useRestaurantStore((s) => s.latestConfirmation);
  const setLatestConfirmation = useRestaurantStore((s) => s.setLatestConfirmation);
  const showToast = useRestaurantStore((s) => s.showToast);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const dates = useMemo(() => getUpcomingDates(7), []);
  const timeSlots = useMemo(
    () => getMockTimeSlots(draft.dateISO, draft.zoneId),
    [draft.dateISO, draft.zoneId]
  );

  const { totalDishes, subtotal } = computeTableTotals(tableItems);
  const activeZone = ZONES.find((z) => z.id === draft.zoneId) ?? ZONES[0];
  const activeSpaceInfo = DINING_SPACES.find((s) => s.reservableZoneId === draft.zoneId);
  const selectedFloorNode = FLOORPLAN_TABLES.find(
    (t) => t.code === draft.selectedTableCode
  );

  const handleSelect3DTable = (node: FloorTableNode) => {
    updateDraft({
      selectedTableCode: node.code,
      zoneId: node.zoneId,
      guests: Math.min(Math.max(draft.guests, 2), node.seats),
    });
    showToast(`Selected ${node.label} (${node.code}) in 3D Floorplan`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!draft.guestName.trim() || !draft.guestEmail.trim()) {
      setFormError('Please provide your name and email so we can issue your digital pass.');
      return;
    }

    setSubmitting(true);
    try {
      const confirmation = await submitMockReservation(draft, totalDishes, subtotal);
      setLatestConfirmation(confirmation);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="reserve-table"
      aria-labelledby="reserve-heading"
      className="surface-ivory relative pt-6 sm:pt-8 pb-6 sm:pb-8"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* LEFT: Vivid Atmospheric Zone Preview + 3D Floorplan Trigger */}
          <div className="lg:col-span-5 relative overflow-hidden rounded-[2rem] border border-[#E3D8C7] min-h-[380px] flex flex-col justify-between shadow-[0_20px_50px_rgba(28,23,20,0.12)]">
            <img
              src={activeZone.image}
              alt={activeZone.label}
              width={900}
              height={700}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-all duration-700"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(28,18,14,0.28) 0%, rgba(28,18,14,0.12) 45%, rgba(28,18,14,0.82) 100%)',
              }}
            />

            <div className="relative z-10 p-6 sm:p-8 flex items-center justify-between gap-2">
              <span className="rounded-full bg-white/95 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#8E2430] shadow-sm">
                {activeZone.label}
              </span>
              {activeSpaceInfo && (
                <span className="rounded-full bg-[#1B5E4B] px-3 py-1 text-[11px] font-semibold text-white shadow-sm">
                  {activeSpaceInfo.capacity}
                </span>
              )}
            </div>

            <div className="relative z-10 p-6 sm:p-8 space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#FFD180]">
                Interactive Spatial Booking
              </p>
              <h2
                id="reserve-heading"
                className="font-serif text-4xl sm:text-5xl font-semibold leading-[1.0] text-white"
              >
                Reserve Your <span className="italic text-[#FFD180]">Seat.</span>
              </h2>
              <p className="text-sm text-[#F5EFE4] leading-relaxed">
                {activeZone.note}. Choose your exact position in our dining room using the live 3D architectural floorplan.
              </p>

              <button
                type="button"
                onClick={() => setFloorplanModalOpen(true)}
                className="inline-flex items-center gap-2.5 rounded-full bg-white px-5 py-3 text-xs font-bold uppercase tracking-[0.15em] text-[#1C1714] shadow-lg transition-all hover:bg-[#D9821E] hover:text-white cursor-pointer"
              >
                <Box className="h-4 w-4 text-[#8E2430]" aria-hidden="true" />
                <span>
                  Explore Floorplan in 3D{' '}
                  {selectedFloorNode ? `(${selectedFloorNode.code})` : ''}
                </span>
              </button>
            </div>
          </div>

          {/* RIGHT: Crisp Pure-White High-Contrast Reservation Studio */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 rounded-[2rem] border border-[#E3D8C7] bg-white p-6 sm:p-8 lg:p-10 space-y-6 shadow-[0_20px_60px_rgba(28,23,20,0.08)]"
          >
            {/* Step 1: Dining Zone Selector */}
            <fieldset className="space-y-3">
              <legend className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#8E2430]">
                01 · Choose Sanctuary
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {ZONES.map((z) => {
                  const active = draft.zoneId === z.id;
                  return (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => updateDraft({ zoneId: z.id })}
                      aria-pressed={active}
                      className={`rounded-2xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#8E2430] bg-[#8E2430] text-white shadow-sm'
                          : 'border-[#E3D8C7] bg-[#FDFBF7] text-[#1C1714] hover:border-[#8E2430]/50'
                      }`}
                    >
                      <span className="block text-xs font-semibold">{z.label}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Step 2: Date Strip + Guest Stepper */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
              <div className="sm:col-span-8 space-y-2.5">
                <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-[#8E2430]">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  02 · Date
                </span>
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {dates.map((d) => {
                    const active = draft.dateISO === d.iso;
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        onClick={() => updateDraft({ dateISO: d.iso })}
                        aria-pressed={active}
                        className={`flex shrink-0 flex-col items-center rounded-2xl border px-3.5 py-2 transition-all cursor-pointer ${
                          active
                            ? 'border-[#1B5E4B] bg-[#1B5E4B] text-white shadow-sm'
                            : 'border-[#E3D8C7] bg-[#FDFBF7] text-[#1C1714] hover:border-[#1B5E4B]'
                        }`}
                      >
                        <span className="text-[10px] uppercase tracking-wider font-semibold">
                          {d.label}
                        </span>
                        <span className="tabular-nums-mono text-lg font-bold leading-tight">
                          {d.dayNum}
                        </span>
                        <span className="text-[10px] opacity-80">{d.monthShort}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="sm:col-span-4 space-y-2.5">
                <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-[#8E2430]">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  Guests
                </span>
                <div className="flex h-[68px] items-center justify-between rounded-2xl border border-[#E3D8C7] bg-[#FDFBF7] px-4">
                  <button
                    type="button"
                    onClick={() => updateDraft({ guests: Math.max(1, draft.guests - 1) })}
                    aria-label="Decrease guests"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D8CBB8] bg-white text-[#1C1714] hover:border-[#8E2430] hover:text-[#8E2430] cursor-pointer"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="tabular-nums-mono text-xl font-bold text-[#1C1714]">
                    {draft.guests}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateDraft({ guests: Math.min(14, draft.guests + 1) })}
                    aria-label="Increase guests"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D8CBB8] bg-white text-[#1C1714] hover:border-[#8E2430] hover:text-[#8E2430] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Step 3: Time Slots */}
            <fieldset className="space-y-2.5">
              <legend className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-[#8E2430]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                03 · Seating Time
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {timeSlots.map((slot) => {
                  const active = draft.timeSlot === slot.time;
                  const isWaitlist = slot.status === 'waitlist';
                  return (
                    <button
                      key={slot.time}
                      type="button"
                      disabled={isWaitlist}
                      onClick={() => updateDraft({ timeSlot: slot.time })}
                      aria-pressed={active}
                      className={`rounded-xl border px-3 py-2 text-center transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        active
                          ? 'border-[#8E2430] bg-[#8E2430] text-white font-semibold shadow-sm'
                          : 'border-[#E3D8C7] bg-[#FDFBF7] text-[#1C1714] hover:border-[#8E2430]/50'
                      }`}
                    >
                      <span className="block tabular-nums-mono text-xs font-semibold">
                        {slot.time}
                      </span>
                      <span
                        className={`block text-[9px] font-semibold uppercase tracking-wider mt-0.5 ${
                          active
                            ? 'text-[#FFD180]'
                            : isWaitlist
                              ? 'text-[#786C61]'
                              : slot.status === 'limited'
                                ? 'text-[#C04A2B]'
                                : 'text-[#1B5E4B]'
                        }`}
                      >
                        {isWaitlist
                          ? 'Waitlist'
                          : slot.status === 'limited'
                            ? 'Last Table'
                            : 'Open'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Step 4: Occasion + Crisp Light Guest Contact Inputs */}
            <div className="space-y-4 border-t border-[#EFE7DA] pt-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#574C43] mr-1">
                  Occasion:
                </span>
                {OCCASIONS.map((occ) => (
                  <button
                    key={occ}
                    type="button"
                    onClick={() => updateDraft({ occasion: occ })}
                    className={`rounded-full px-3.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                      draft.occasion === occ
                        ? 'bg-[#1B5E4B] text-white'
                        : 'border border-[#E3D8C7] bg-[#FDFBF7] text-[#574C43] hover:text-[#1C1714]'
                    }`}
                  >
                    {occ}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="res-name"
                    className="block text-[11px] font-semibold uppercase tracking-wider text-[#574C43] mb-1"
                  >
                    Full Name *
                  </label>
                  <input
                    id="res-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={draft.guestName}
                    onChange={(e) => updateDraft({ guestName: e.target.value })}
                    placeholder="Aarav Mehta"
                    className="w-full rounded-xl border border-[#D8CBB8] bg-[#FDFBF7] px-3.5 py-2.5 text-sm text-[#1C1714] placeholder:text-[#8C8074]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="res-email"
                    className="block text-[11px] font-semibold uppercase tracking-wider text-[#574C43] mb-1"
                  >
                    Email *
                  </label>
                  <input
                    id="res-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={draft.guestEmail}
                    onChange={(e) => updateDraft({ guestEmail: e.target.value })}
                    placeholder="aarav@example.com"
                    className="w-full rounded-xl border border-[#D8CBB8] bg-[#FDFBF7] px-3.5 py-2.5 text-sm text-[#1C1714] placeholder:text-[#8C8074]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="res-phone"
                    className="block text-[11px] font-semibold uppercase tracking-wider text-[#574C43] mb-1"
                  >
                    Phone
                  </label>
                  <input
                    id="res-phone"
                    type="tel"
                    autoComplete="tel"
                    value={draft.guestPhone}
                    onChange={(e) => updateDraft({ guestPhone: e.target.value })}
                    placeholder="+91 98200 12345"
                    className="w-full rounded-xl border border-[#D8CBB8] bg-[#FDFBF7] px-3.5 py-2.5 text-sm text-[#1C1714] placeholder:text-[#8C8074]"
                  />
                </div>
              </div>

              {totalDishes > 0 && (
                <label className="flex items-center justify-between gap-3 rounded-2xl border border-[#D9821E]/40 bg-[#FBF4E8] px-4 py-3 cursor-pointer">
                  <span className="flex items-center gap-2.5 text-xs font-medium text-[#1C1714]">
                    <input
                      type="checkbox"
                      checked={draft.attachTableSelection}
                      onChange={(e) =>
                        updateDraft({ attachTableSelection: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#8E2430]"
                    />
                    <span>
                      Attach my curated 3D table ({totalDishes} dishes ·{' '}
                      <strong className="tabular-nums-mono text-[#8E2430]">
                        {formatPrice(subtotal)}
                      </strong>
                      )
                    </span>
                  </span>
                  <Sparkles className="h-4 w-4 text-[#D9821E] shrink-0" aria-hidden="true" />
                </label>
              )}
            </div>

            {formError && (
              <p role="alert" className="text-xs font-semibold text-[#B83227]">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-[#8E2430] px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white shadow-[0_12px_32px_rgba(142,36,48,0.28)] transition-all hover:bg-[#1B5E4B] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Confirming with Hearth Concierge...' : 'Confirm Table Reservation'}
            </button>
          </form>
        </div>
      </div>

      {/* Lazy-Loaded Bright Architectural 3D Dining Room Floorplan Modal */}
      <NativeDialog
        open={floorplanModalOpen}
        onClose={() => setFloorplanModalOpen(false)}
        title="3D Dining Room Floorplan"
        subtitle="Orbit KAZAN's architectural sanctuaries, preview views, and select your exact table"
        maxWidthClass="w-[min(96vw,1160px)]"
      >
        <Suspense
          fallback={
            <div className="flex h-[520px] items-center justify-center bg-[#FDFBF7] text-sm font-medium text-[#574C43]">
              Preparing 3D architectural dining floor...
            </div>
          }
        >
          {floorplanModalOpen && (
            <Floorplan3DScene
              selectedTableCode={draft.selectedTableCode}
              onSelectTable={handleSelect3DTable}
              onConfirm={() => setFloorplanModalOpen(false)}
            />
          )}
        </Suspense>
      </NativeDialog>

      {/* Crisp Editorial Reservation Pass Confirmation Modal */}
      <NativeDialog
        open={!!latestConfirmation}
        onClose={() => setLatestConfirmation(null)}
        title="Reservation Confirmed"
        subtitle="Your table is held by the KAZAN Hearth Concierge"
        maxWidthClass="max-w-lg"
      >
        {latestConfirmation && (
          <div className="p-6 sm:p-8 space-y-6 bg-[#FDFBF7]">
            <div className="rounded-2xl border border-[#D9821E]/45 bg-white p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#1B5E4B]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Confirmed Pass
                </span>
                <span className="tabular-nums-mono rounded-full bg-[#8E2430] px-3 py-0.5 text-xs font-bold text-white">
                  #{latestConfirmation.code}
                </span>
              </div>

              <div>
                <p className="font-serif text-3xl font-semibold text-[#1C1714]">
                  {latestConfirmation.draft.guestName}
                </p>
                <p className="text-xs text-[#574C43]">
                  {latestConfirmation.draft.guestEmail}
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-3 border-t border-[#EFE7DA] pt-4 text-xs">
                <div>
                  <dt className="text-[#786C61] uppercase tracking-wider text-[10px] font-semibold">
                    Date &amp; Time
                  </dt>
                  <dd className="tabular-nums-mono mt-0.5 font-semibold text-[#1C1714]">
                    {latestConfirmation.draft.dateISO} · {latestConfirmation.draft.timeSlot}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#786C61] uppercase tracking-wider text-[10px] font-semibold">
                    Party &amp; Seat
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#1C1714]">
                    {latestConfirmation.draft.guests} Guests ·{' '}
                    {latestConfirmation.draft.selectedTableCode ?? 'Best Available'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#786C61] uppercase tracking-wider text-[10px] font-semibold">
                    Sanctuary
                  </dt>
                  <dd className="mt-0.5 capitalize font-semibold text-[#1C1714]">
                    {latestConfirmation.draft.zoneId.replace('-', ' ')}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#786C61] uppercase tracking-wider text-[10px] font-semibold">
                    Pre-Curated Table
                  </dt>
                  <dd className="tabular-nums-mono mt-0.5 font-bold text-[#8E2430]">
                    {latestConfirmation.attachedDishCount > 0
                      ? `${latestConfirmation.attachedDishCount} dishes (${formatPrice(
                          latestConfirmation.attachedTotal
                        )})`
                      : 'Ordering on arrival'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => downloadReservationICS(latestConfirmation)}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1B5E4B] px-5 py-3 text-xs font-bold uppercase tracking-[0.15em] text-white hover:bg-[#8E2430] cursor-pointer"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Add to Calendar (.ics)</span>
              </button>
              <button
                type="button"
                onClick={() => setLatestConfirmation(null)}
                className="rounded-full border border-[#D8CBB8] bg-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#1C1714] hover:border-[#8E2430] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </NativeDialog>
    </section>
  );
}
