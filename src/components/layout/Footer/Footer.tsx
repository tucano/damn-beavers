import { useId, useRef } from 'react';
import { debugEnabled } from '@/config/environment';
import { LanguageSelect } from '@/components/common/LanguageSelect/LanguageSelect';
import { useMessages } from '@/i18n';
import { version } from '../../../../package.json';
import license from '../../../../LICENSE?raw';

export function Footer() {
  const t = useMessages();
  const licenseDialog = useRef<HTMLDialogElement>(null);
  const licenseTitleId = useId();
  const commit = debugEnabled && import.meta.env.VITE_GIT_COMMIT;
  const link = 'underline decoration-line underline-offset-4 hover:text-gold hover:decoration-gold';
  return (
    <footer className="mt-auto border-t border-line px-4 py-5 text-sm text-muted">
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
        <a className={link} href="https://github.com/tucano" target="_blank" rel="noopener noreferrer">
          © 2026 tucano
        </a>
        <LanguageSelect />
        <button type="button" className={link} aria-haspopup="dialog"
          onClick={() => licenseDialog.current?.showModal()}>{t.license}</button>
        <span className="whitespace-nowrap">
          <a className={link} href="https://github.com/tucano/damn-beavers/blob/HEAD/docs/CHANGELOG.md"
            target="_blank" rel="noopener noreferrer">v{version}</a>
          {commit && <span> ({commit})</span>}
        </span>
      </div>
      <dialog ref={licenseDialog} aria-labelledby={licenseTitleId}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-xl border border-line bg-panel p-5 text-ink shadow-xl backdrop:bg-black/60">
        <h2 id={licenseTitleId} className="mb-3 text-lg font-semibold">{t.license}</h2>
        <p lang="en" className="whitespace-pre-line leading-relaxed text-ink">{license}</p>
        <form method="dialog" className="mt-4 flex justify-end">
          <button type="submit" className={link}>{t.closeLicense}</button>
        </form>
      </dialog>
    </footer>
  );
}
