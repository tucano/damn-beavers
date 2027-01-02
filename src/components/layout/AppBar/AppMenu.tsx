import { useEffect, useId, useRef, useState } from 'react';
import { Menu } from 'lucide-react';
import { LanguageSelect } from '@/components/common/LanguageSelect/LanguageSelect';
import { LicenseDialog } from '@/components/common/LicenseDialog/LicenseDialog';
import { SaveTransfer } from '@/features/saves/components/SaveTransfer';
import { ResetColonyDialog } from '@/features/village/components/ResetColonyDialog';
import { useMessages } from '@/i18n';
import { AboutDialog } from './AboutDialog';

const action = 'block w-full rounded-md px-2 py-1.5 text-left hover:bg-raised hover:text-gold';
const divider = 'mx-2 my-1.5 border-0 border-t border-line';

export function AppMenu() {
  const t = useMessages();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const aboutDialog = useRef<HTMLDialogElement>(null);
  const resetDialog = useRef<HTMLDialogElement>(null);
  const panelId = useId();

  function openDialog(dialog: HTMLDialogElement | null) {
    setOpen(false);
    // The menu item will be hidden when the dialog returns focus.
    button.current?.focus();
    dialog?.showModal();
  }

  useEffect(() => {
    if (!open) return;
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !menu.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', dismissOutside);
    return () => document.removeEventListener('pointerdown', dismissOutside);
  }, [open]);

  return (
    <div ref={menu} className="relative col-start-3 row-start-1 lg:col-start-4"
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={event => {
        if (!open || event.key !== 'Escape' || (event.target instanceof Element && event.target.closest('dialog'))) return;
        event.preventDefault();
        setOpen(false);
        button.current?.focus();
      }}>
      <button ref={button} type="button" aria-label={t.menu} aria-expanded={open} aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className="grid size-9 place-items-center rounded-lg border border-line bg-panel text-gold hover:bg-raised sm:size-10">
        <Menu size={19} aria-hidden="true" />
      </button>
      <div id={panelId} hidden={!open}
        className="absolute right-0 top-full z-10 mt-2 w-52 rounded-xl border border-line bg-panel p-2 text-sm text-ink shadow-xl">
        <div className="px-2 py-1.5">
          <LanguageSelect />
        </div>
        <hr className={divider} />
        <SaveTransfer actionClassName={action} />
        <hr className={divider} />
        <button type="button" aria-haspopup="dialog" onClick={() => openDialog(aboutDialog.current)} className={action}>
          {t.about}
        </button>
        <LicenseDialog className={action} />
        <hr className={divider} />
        <button type="button" aria-haspopup="dialog" onClick={() => openDialog(resetDialog.current)}
          className="block w-full rounded-md px-2 py-1.5 text-left text-danger hover:bg-danger/10">
          {t.resetAll}
        </button>
      </div>
      <AboutDialog dialogRef={aboutDialog} />
      <ResetColonyDialog dialogRef={resetDialog} />
    </div>
  );
}
