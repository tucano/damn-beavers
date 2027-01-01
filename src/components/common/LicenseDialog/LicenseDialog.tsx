import { useId, useRef } from 'react';
import { useMessages } from '@/i18n';
import license from '../../../../LICENSE?raw';

export function LicenseDialog({ className }: { className: string }) {
  const t = useMessages();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <button type="button" className={className} aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}>{t.license}</button>
      <dialog ref={dialog} aria-labelledby={titleId}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-xl border border-line bg-panel p-5 text-ink shadow-xl backdrop:bg-black/60">
        <h2 id={titleId} className="mb-3 text-lg font-semibold">{t.license}</h2>
        <p lang="en" className="whitespace-pre-line leading-relaxed text-ink">{license}</p>
        <form method="dialog" className="mt-4 flex justify-end">
          <button type="submit" className="underline decoration-line underline-offset-4 hover:text-gold hover:decoration-gold">
            {t.closeLicense}
          </button>
        </form>
      </dialog>
    </>
  );
}
