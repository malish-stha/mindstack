import {X} from 'lucide-react';
import {useEffect, useId, useRef, type ReactNode} from 'react';

/** A drawer from the bottom edge. The native dialog handles the focus trap, Escape and focus return. */
export function Sheet({title, onClose, children}: {title: string; onClose: () => void; children: ReactNode}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="sheet mx-auto mt-auto mb-0 max-h-[85dvh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-t-xl border border-b-0 border-line bg-surface text-foreground backdrop:bg-black/50 lg:mb-auto lg:rounded-xl lg:border-b"
    >
      <div className="px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        <div className="flex items-start justify-between gap-3">
          <h2 id={titleId} className="pt-2 text-2xl leading-tight font-semibold">
            {title}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="press -mr-3 grid size-11 shrink-0 place-items-center">
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
