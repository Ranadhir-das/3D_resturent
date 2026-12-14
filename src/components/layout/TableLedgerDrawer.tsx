import { ArrowRight, Minus, Plus, Trash2 } from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { DISHES } from '../../data/dishes';
import {
  computeTableTotals,
  useRestaurantStore,
} from '../../store/useRestaurantStore';
import { scrollToAnchor } from '../../hooks/useLenisGsap';
import { NativeDialog } from '../ui/NativeDialog';

export function TableLedgerDrawer() {
  const open = useRestaurantStore((s) => s.tableDrawerOpen);
  const setOpen = useRestaurantStore((s) => s.setTableDrawerOpen);
  const tableItems = useRestaurantStore((s) => s.tableItems);
  const addDishToTable = useRestaurantStore((s) => s.addDishToTable);
  const decrementDishFromTable = useRestaurantStore((s) => s.decrementDishFromTable);
  const removeDishFromTable = useRestaurantStore((s) => s.removeDishFromTable);
  const clearTable = useRestaurantStore((s) => s.clearTable);
  const updateReservationDraft = useRestaurantStore((s) => s.updateReservationDraft);

  const { totalDishes, subtotal, recommendedGuests } = computeTableTotals(tableItems);

  return (
    <NativeDialog
      open={open}
      onClose={() => setOpen(false)}
      title="Your Curated Table"
      subtitle={recommendedGuests}
      variant="drawer"
    >
      <div className="flex h-full flex-col justify-between p-6 bg-[#FDFBF7]">
        {tableItems.length === 0 ? (
          <div className="my-auto text-center py-12 space-y-4">
            <p className="font-serif text-2xl font-semibold text-[#1C1714]">
              Your table is bare.
            </p>
            <p className="text-sm text-[#574C43] max-w-xs mx-auto">
              Plate dishes from the 3D Hero Turntable, Table Builder, or Menu Book to preview your tasting spread.
            </p>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setTimeout(() => scrollToAnchor('#set-your-table'), 140);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#8E2430] px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-white cursor-pointer"
            >
              Go to Table Builder
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <>
            <ul className="space-y-3">
              {tableItems.map((item) => {
                const dish = DISHES.find((d) => d.id === item.dishId);
                if (!dish) return null;
                return (
                  <li
                    key={item.dishId}
                    className="flex items-center gap-3 rounded-2xl border border-[#E3D8C7] bg-white p-3 shadow-xs"
                  >
                    <div className="h-13 w-13 overflow-hidden rounded-full border-2 border-[#D9C7AB] bg-[#241B16] shrink-0">
                      <img
                        src={dish.imageTop}
                        alt={dish.name}
                        width={52}
                        height={52}
                        className="h-full w-full object-cover scale-[1.34] brightness-110 contrast-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-serif text-lg font-semibold text-[#1C1714]">
                        {dish.shortName}
                      </p>
                      <p className="tabular-nums-mono text-xs font-semibold text-[#8E2430]">
                        {formatPrice(dish.price * item.quantity)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => decrementDishFromTable(dish.id)}
                        aria-label={`Decrease quantity of ${dish.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E3D8C7] text-[#1C1714] hover:border-[#8E2430] cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="tabular-nums-mono w-5 text-center text-xs font-semibold text-[#1C1714]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => addDishToTable(dish.id)}
                        aria-label={`Increase quantity of ${dish.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-[#8E2430] text-white hover:bg-[#1B5E4B] transition-colors cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeDishFromTable(dish.id)}
                        aria-label={`Remove ${dish.name} from table`}
                        className="ml-1 flex h-8 w-8 items-center justify-center rounded-full text-[#786C61] hover:text-[#8E2430] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-6 space-y-4 border-t border-[#E3D8C7] pt-5">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#574C43]">
                  Estimated Tasting ({totalDishes} {totalDishes === 1 ? 'plate' : 'plates'})
                </span>
                <span className="tabular-nums-mono text-2xl font-extrabold text-[#8E2430]">
                  {formatPrice(subtotal)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  updateReservationDraft({ attachTableSelection: true });
                  setOpen(false);
                  setTimeout(() => scrollToAnchor('#reserve-table'), 140);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#8E2430] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#6B1823] cursor-pointer"
              >
                Attach Selection to Reservation
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={clearTable}
                className="w-full py-2 text-center text-xs font-medium text-[#574C43] underline-offset-4 hover:text-[#8E2430] hover:underline cursor-pointer"
              >
                Clear all plates
              </button>
            </div>
          </>
        )}
      </div>
    </NativeDialog>
  );
}
