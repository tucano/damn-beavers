import { useId, useRef, useState, type FormEvent } from 'react';
import { useMessages } from '@/i18n';
import { exportGameSave, importGameSave, SaveImportError } from '@/saves/saveTransfer';

const button = 'rounded-md border border-line bg-raised px-2 py-1 text-xs font-semibold enabled:hover:bg-line disabled:opacity-50';

function downloadSave() {
  const url = URL.createObjectURL(new Blob([exportGameSave()], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'damn-beavers-save.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function SaveTransfer({ actionClassName }: { actionClassName: string }) {
  const t = useMessages();
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const hintId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<'invalid' | 'version' | 'file' | 'storage'>();

  function openImport() {
    form.current?.reset();
    setError(undefined);
    dialog.current?.showModal();
  }

  async function submitImport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const file = fileInput.current?.files?.item(0);
    if (!file) return;
    setError(undefined);
    setBusy(true);
    try {
      const json = await file.text().catch(() => undefined);
      if (json === undefined) {
        setError('file');
        return;
      }
      importGameSave(json);
      dialog.current?.close();
    } catch (error) {
      setError(error instanceof SaveImportError ? error.reason : 'storage');
    } finally {
      setBusy(false);
    }
  }

  const errors = {
    invalid: t.importInvalid,
    version: t.importVersion,
    file: t.importFileError,
    storage: t.importStorageError,
  };

  return (
    <>
      <button type="button" className={actionClassName} onClick={downloadSave}>{t.exportSave}</button>
      <button type="button" className={actionClassName} aria-haspopup="dialog" onClick={openImport}>
        {t.importSave}
      </button>
      <dialog ref={dialog} aria-labelledby={titleId} aria-describedby={hintId}
        onCancel={event => { if (busy) event.preventDefault(); }}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-line bg-panel p-4 text-ink shadow-xl backdrop:bg-black/60">
        <h3 id={titleId} className="text-base font-semibold">{t.importSave}</h3>
        <p id={hintId} className="mt-2 text-sm text-muted">{t.importHint}</p>
        <form ref={form} onSubmit={submitImport} className="mt-4 space-y-3">
          <label className="block text-xs font-semibold">
            {t.importFile}
            <input ref={fileInput} type="file" accept=".json,application/json" required disabled={busy}
              onChange={() => setError(undefined)}
              className="mt-1 block w-full rounded-md border border-line bg-inset p-1 text-sm file:mr-2 file:rounded file:border-0 file:bg-raised file:px-2 file:py-1 file:text-ink" />
          </label>
          {error && <p role="alert" className="text-sm text-danger">{errors[error]}</p>}
          <div className="flex flex-wrap justify-end gap-1.5">
            <button type="button" className={button} disabled={busy} onClick={() => dialog.current?.close()}>
              {t.resetCancel}
            </button>
            <button type="submit" className={button} disabled={busy}>{t.importConfirm}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
