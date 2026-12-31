import { version } from '../../../../package.json';
import license from '../../../../LICENSE?raw';

export function Footer() {
  const link = 'underline decoration-line underline-offset-4 hover:text-gold hover:decoration-gold';
  return (
    <footer className="mt-auto border-t border-line px-4 py-5 text-sm text-muted">
      <div id="credits" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
        <a className={link} href="https://github.com/tucano" target="_blank" rel="noopener noreferrer">
          © 2026 tucano
        </a>
        <a className={link} href="#license">MIT License</a>
        <a className={link} href="https://github.com/tucano/damn-beavers/blob/HEAD/docs/CHANGELOG.md"
          target="_blank" rel="noopener noreferrer">v{version}</a>
      </div>
      <section id="license" aria-label="License text" tabIndex={-1}
        className="mx-auto mt-5 hidden max-w-2xl scroll-mt-48 rounded-xl bg-panel p-4 target:block">
        <p className="whitespace-pre-line leading-relaxed text-ink">{license}</p>
        <a className={link} href="#credits">Close license</a>
      </section>
    </footer>
  );
}
