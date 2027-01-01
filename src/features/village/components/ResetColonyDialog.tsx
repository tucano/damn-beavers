import { useId, type RefObject } from 'react';
import { useMessages } from '@/i18n';
import { resetColony } from '@/store/resetColony';

const button = 'rounded-md border px-2 py-1 text-xs font-semibold';
const neutral = 'border-line bg-raised text-ink hover:bg-line';
const danger = 'border-danger/60 bg-danger/10 text-danger hover:bg-danger/20';

export function ResetColonyDialog({ dialogRef }: { dialogRef: RefObject<HTMLDialogElement | null> }) {
    const t = useMessages();
    const titleId = useId();
    const descriptionId = useId();

    return (
        <dialog ref={dialogRef} aria-labelledby={titleId} aria-describedby={descriptionId}
            className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-line bg-panel p-4 text-ink shadow-xl backdrop:bg-black/60">
            <h3 id={titleId} className="text-base font-semibold">{t.resetAll}</h3>
            <p id={descriptionId} className="mt-2 text-sm text-muted">{t.confirmAll}</p>
            <div className="mt-4 flex flex-wrap justify-end gap-1.5">
                <button type="button" className={`${button} ${neutral}`} onClick={() => dialogRef.current?.close()}>
                    {t.resetCancel}
                </button>
                <button type="button" className={`${button} ${danger}`} onClick={() => {
                    dialogRef.current?.close();
                    resetColony();
                }}>
                    {t.resetConfirm}
                </button>
            </div>
        </dialog>
    );
}
