import { languages, setLanguage, useMessages } from '@/i18n';

export function LanguageSelect() {
  const t = useMessages();
  return (
    <label className="inline-flex items-center gap-2 text-sm text-muted">
      {t.language}
      <select className="rounded-lg border border-line bg-panel px-2 py-1 text-ink"
        value={t.locale} onChange={event => setLanguage(event.target.value)}>
        {languages.map(({ locale, nativeName }) => (
          <option key={locale} lang={locale} value={locale}>{nativeName}</option>
        ))}
      </select>
    </label>
  );
}
