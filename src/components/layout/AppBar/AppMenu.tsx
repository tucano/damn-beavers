import { useEffect, useId, useRef, useState } from 'react';
import { Menu } from 'lucide-react';
import { LanguageSelect } from '@/components/common/LanguageSelect/LanguageSelect';
import { LicenseDialog } from '@/components/common/LicenseDialog/LicenseDialog';
import { useMessages } from '@/i18n';

export function AppMenu() {
  const t = useMessages();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();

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
        <LicenseDialog className="block w-full rounded-md px-2 py-1.5 text-left underline decoration-line underline-offset-4 hover:bg-raised hover:text-gold" />
      </div>
    </div>
  );
}
