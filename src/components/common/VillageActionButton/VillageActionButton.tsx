import { useMessages } from '@/i18n';
import { useId, useState } from 'react';
import type { LucideIcon } from 'lucide-react';

interface VillageActionButtonProps {
    onClick: () => void;
    disabled?: boolean;
    label: string;
    subLabel: string;
    benefit?: string;
    tooltip?: React.ReactNode;
    children?: React.ReactNode;
    icon: LucideIcon;
    variant: 'berries' | 'wood' | 'field' | 'lodge';
}

export function VillageActionButton({
    onClick,
    disabled = false,
    label,
    subLabel,
    benefit,
    tooltip,
    children,
    icon: Icon,
    variant,
}: VillageActionButtonProps) {
    const t = useMessages();
    const tooltipId = useId();
    const [showTooltip, setShowTooltip] = useState(false);
    const button = (
        <button type="button" onClick={onClick} disabled={disabled} aria-describedby={tooltip ? tooltipId : undefined} className="action" data-variant={variant}>
            <span className="action-icon" aria-hidden="true"><Icon size={20} /></span>
            <span className="action-label text-ink">
                <span className="block font-bold">{label}</span>
                <span className="action-detail block text-xs text-muted tabular-nums">{subLabel}</span>
                {benefit && <span className="mt-1 block text-xs text-[color:var(--action-color)] tabular-nums">{benefit}</span>}
                {children}
            </span>
        </button>
    );
    if (!tooltip) return button;
    return (
        <div className="relative" role="group" aria-label={t.details(label)}
            tabIndex={disabled ? 0 : undefined} aria-describedby={disabled ? tooltipId : undefined}
            onMouseEnter={() => setShowTooltip(true)} onMouseLeave={() => setShowTooltip(false)}
            onFocus={() => setShowTooltip(true)}
            onBlur={event => {
                if (!event.currentTarget.contains(event.relatedTarget)) setShowTooltip(false);
            }}
            onKeyDown={event => {
                if (event.key === 'Escape') setShowTooltip(false);
            }}>
            {button}
            <div id={tooltipId} role="tooltip" hidden={!showTooltip}
                className="absolute left-0 top-full z-20 mt-2 w-full rounded-lg border border-line bg-inset p-3 text-left text-xs leading-relaxed text-ink shadow-xl">
                {tooltip}
            </div>
        </div>
    );
}
