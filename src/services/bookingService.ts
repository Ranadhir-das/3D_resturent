import { BRAND } from '../config/brand';
import type { ReservationConfirmation, ReservationDraft } from '../types/restaurant';

export interface TimeSlotAvailability {
  time: string;
  status: 'available' | 'limited' | 'waitlist';
  remainingTables: number;
}

export function getUpcomingDates(days = 7): {
  iso: string;
  dayName: string;
  dayNum: string;
  monthShort: string;
  label: string;
}[] {
  const result = [];
  const base = new Date();
  for (let i = 0; i < days; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const iso = d.toISOString().split('T')[0];
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayNum = String(d.getDate()).padStart(2, '0');
    const monthShort = d.toLocaleDateString('en-US', { month: 'short' });
    const label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : dayName;
    result.push({ iso, dayName, dayNum, monthShort, label });
  }
  return result;
}

export function getMockTimeSlots(
  dateISO: string,
  zoneId: ReservationDraft['zoneId']
): TimeSlotAvailability[] {
  const seed = dateISO.charCodeAt(dateISO.length - 1) + zoneId.length;
  const times = [
    '12:30 PM',
    '1:30 PM',
    '6:30 PM',
    '7:15 PM',
    '8:00 PM',
    '8:45 PM',
    '9:30 PM',
    '10:15 PM',
  ];

  return times.map((time, idx) => {
    const hash = (seed + idx * 7) % 10;
    if (hash === 0) return { time, status: 'waitlist', remainingTables: 0 };
    if (hash <= 3) return { time, status: 'limited', remainingTables: 1 };
    return { time, status: 'available', remainingTables: 3 + (hash % 3) };
  });
}

export async function submitMockReservation(
  draft: ReservationDraft,
  attachedDishCount: number,
  attachedTotal: number
): Promise<ReservationConfirmation> {
  await new Promise((resolve) => setTimeout(resolve, 420));
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return {
    code: `KZN-${randomDigits}`,
    draft: { ...draft },
    createdAtISO: new Date().toISOString(),
    attachedDishCount: draft.attachTableSelection ? attachedDishCount : 0,
    attachedTotal: draft.attachTableSelection ? attachedTotal : 0,
  };
}

export function downloadReservationICS(confirmation: ReservationConfirmation): void {
  const { draft, code } = confirmation;
  const [year, month, day] = draft.dateISO.split('-').map(Number);

  // Parse time string like "8:00 PM"
  const match = draft.timeSlot.match(/(\d+):(\d+)\s*(AM|PM)/i);
  let hours = 20;
  let minutes = 0;
  if (match) {
    hours = Number(match[1]);
    minutes = Number(match[2]);
    const meridiem = match[3].toUpperCase();
    if (meridiem === 'PM' && hours < 12) hours += 12;
    if (meridiem === 'AM' && hours === 12) hours = 0;
  }

  const start = new Date(year, month - 1, day, hours, minutes);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);

  const fmt = (dt: Date) =>
    dt.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const summary = `${BRAND.name} Dinner Reservation (${code})`;
  const description = [
    `Confirmation Code: ${code}`,
    `Guests: ${draft.guests}`,
    `Zone: ${draft.zoneId.replace('-', ' ').toUpperCase()}`,
    draft.selectedTableCode ? `Selected Table: ${draft.selectedTableCode}` : '',
    draft.occasion ? `Occasion: ${draft.occasion}` : '',
    confirmation.attachedDishCount > 0
      ? `Pre-curated Table Selection: ${confirmation.attachedDishCount} dishes`
      : '',
  ]
    .filter(Boolean)
    .join('\\n');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//KAZAN Hearth//Reservation//EN',
    'BEGIN:VEVENT',
    `UID:${code}@kazanhearth.in`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${summary}`,
    `LOCATION:${BRAND.location.street}, ${BRAND.location.city}`,
    `DESCRIPTION:${description}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `KAZAN-${code}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
