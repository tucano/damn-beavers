import { flushSaves, useSaveError } from '@/store/saveStorage';

export function SaveWarning() {
  const error = useSaveError();
  if (!error || error === 'read') return null;
  const message = error === 'quota'
    ? 'Browser storage is full. Free up space without clearing this site’s data.'
    : error === 'denied'
      ? 'Storage access was denied. Allow site storage in your browser.'
      : 'The browser could not save your colony.';
  return (
    <div role="alert" className="bg-amber-100 text-gray-900 p-3 text-center text-sm">
      <strong>Unsaved changes.</strong> {message} Keep this tab open until saving succeeds.{' '}
      <button className="font-bold underline" onClick={flushSaves}>Retry save</button>
    </div>
  );
}
