import { useId, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { togglePanel, usePanelPreferences } from '@/store/panelPreferences';

interface PanelProps {
  panelId: string;
  title: string;
  icon: LucideIcon;
  heading?: 'h1' | 'h2';
  children: ReactNode;
}

export function Panel({ panelId, title, icon: Icon, heading: Heading = 'h2', children }: PanelProps) {
  const defaultExpanded = panelId === 'village-actions';
  const overridden = usePanelPreferences(state => state.overrides.includes(panelId));
  const expanded = overridden ? !defaultExpanded : defaultExpanded;
  const contentId = useId();
  const action = expanded ? 'Collapse' : 'Expand';

  return (
    <section className="game-panel">
      <div className="flex items-center gap-2.5 text-river">
        <Icon size={19} aria-hidden="true" />
        <Heading className="flex-1 font-display text-xl font-semibold leading-tight text-ink">{title}</Heading>
        <button type="button" aria-label={`${action} ${title}`} title={`${action} ${title}`}
          aria-expanded={expanded} aria-controls={contentId} onClick={() => togglePanel(panelId)}
          className="grid size-9 shrink-0 place-items-center rounded-lg hover:bg-raised">
          <span aria-hidden="true" className={`size-2.5 border-b-2 border-r-2 ${expanded ? 'translate-y-0.5 rotate-[225deg]' : '-translate-y-0.5 rotate-45'}`} />
        </button>
      </div>
      <div id={contentId} hidden={!expanded} className="mt-4">{children}</div>
    </section>
  );
}
