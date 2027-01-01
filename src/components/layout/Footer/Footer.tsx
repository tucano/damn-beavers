import { debugEnabled } from '@/config/environment';
import { LanguageSelect } from '@/components/common/LanguageSelect/LanguageSelect';
import { LicenseDialog } from '@/components/common/LicenseDialog/LicenseDialog';
import { version } from '../../../../package.json';

export function Footer() {
  const commit = debugEnabled && import.meta.env.VITE_GIT_COMMIT;
  const link = 'underline decoration-line underline-offset-4 hover:text-gold hover:decoration-gold';
  return (
    <footer className="mt-auto border-t border-line px-4 py-5 text-sm text-muted">
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
        <a className={link} href="https://github.com/tucano" target="_blank" rel="noopener noreferrer">
          © 2026 tucano
        </a>
        <LanguageSelect />
        <LicenseDialog className={link} />
        <span className="whitespace-nowrap">
          <a className={link} href="https://github.com/tucano/damn-beavers/blob/HEAD/docs/CHANGELOG.md"
            target="_blank" rel="noopener noreferrer">v{version}</a>
          {commit && <span> ({commit})</span>}
        </span>
      </div>
    </footer>
  );
}
