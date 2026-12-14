import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface NativeDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  variant?: 'modal' | 'drawer';
  maxWidthClass?: string;
  children: ReactNode;
}

/**
 * Accessible native <dialog> implementing Modern Web Guidance:
 * - showModal() for built-in inert background, top layer, Esc handling & focus restoration
 * - closedby="any" + pointerdown/pointerup fallback for Safari light-dismiss
 * - overscroll-behavior: contain on dialog:modal & dialog::backdrop
 */
export function NativeDialog({
  open,
  onClose,
  title,
  subtitle,
  variant = 'modal',
  maxWidthClass = '',
  children,
}: NativeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = `dialog-title-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    dialog.addEventListener('close', handleClose);

    // Safari fallback for closedby="any" (pointer bounds check on press + release)
    const needsFallback = !('closedBy' in HTMLDialogElement.prototype);
    let pressedOutside = false;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    if (needsFallback) {
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      if (needsFallback) {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      }
    };
  }, [onClose]);

  const dialogClass =
    variant === 'drawer'
      ? `kazan-dialog drawer-right ${maxWidthClass}`
      : `kazan-dialog w-[min(94vw,1060px)] ${maxWidthClass}`;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className={dialogClass}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <header className="flex items-start justify-between gap-3 border-b border-[#E3D8C7] bg-white px-4 py-3.5 sm:px-6 sm:py-5 shrink-0">
        <div className="min-w-0">
          <h1
            id={titleId}
            className="font-serif text-xl sm:text-3xl font-bold tracking-tight text-[#1C1714]"
          >
            {title}
          </h1>
          {subtitle && (
            <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-[#574C43]">{subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label={`Close ${title}`}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E3D8C7] bg-[#FDFBF7] text-[#1C1714] transition-colors hover:border-[#8E2430] hover:text-[#8E2430] cursor-pointer shrink-0"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>
      <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
    </dialog>
  );
}
