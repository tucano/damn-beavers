import { useId, type RefObject } from 'react';
import { debugEnabled } from '@/config/environment';
import { useMessages } from '@/i18n';
import { version } from '../../../../package.json';

export function AboutDialog({ dialogRef }: { dialogRef: RefObject<HTMLDialogElement | null> }) {
  const t = useMessages();
  const titleId = useId();
  const descriptionId = useId();
  const commit = debugEnabled && import.meta.env.VITE_GIT_COMMIT;

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} aria-describedby={descriptionId}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-xl border border-line bg-panel p-5 text-ink shadow-xl backdrop:bg-black/60">
      <h2 id={titleId} className="text-lg font-semibold">{t.aboutTitle}</h2>
      <p className="mt-1 text-sm text-muted">{t.aboutVersion} {version}{commit && ` (${commit})`}</p>
      <p id={descriptionId} className="mt-4 text-sm leading-relaxed">{t.aboutDescription}</p>
      <form method="dialog" className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-sm">
        <a href="https://github.com/tucano/damn-beavers" target="_blank" rel="noopener noreferrer"
          className="text-gold underline decoration-line underline-offset-4 hover:decoration-gold">
          {t.aboutRepository}
        </a>
        <button type="submit" autoFocus className="rounded-md border border-line bg-raised px-3 py-1.5 font-semibold hover:bg-line">
          {t.aboutClose}
        </button>
      </form>
    </dialog>
  );
}
