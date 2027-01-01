import { useMessages } from '@/i18n';
import { flushSaves, useSaveError } from '@/store/saveStorage';

export function SaveWarning() {
  const t = useMessages();
  const error = useSaveError();
  if (!error || error === 'read') return null;
  const message = error === 'quota'
    ? t.quota
    : error === 'denied'
      ? t.denied
      : t.failed;
  return (
    <div role="alert" className="bg-gold text-gold-ink p-3 text-center text-sm">
      <strong>{t.unsaved}</strong> {message} {t.keepOpen}{' '}
      <button className="font-bold underline" onClick={flushSaves}>{t.retrySave}</button>
    </div>
  );
}
