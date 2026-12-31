import type { LucideIcon } from 'lucide-react';

interface VillageActionButtonProps {
    onClick: () => void;
    disabled?: boolean;
    label: string;
    subLabel: string;
    benefit?: string;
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
    children,
    icon: Icon,
    variant,
}: VillageActionButtonProps) {
    return (
        <button type="button" onClick={onClick} disabled={disabled} className="action" data-variant={variant}>
            <span className="action-icon" aria-hidden="true"><Icon size={20} /></span>
            <span className="action-label text-ink">
                <span className="block font-bold">{label}</span>
                <span className="action-detail block text-xs text-muted tabular-nums">{subLabel}</span>
                {benefit && <span className="mt-1 block text-xs text-[color:var(--action-color)] tabular-nums">{benefit}</span>}
                {children}
            </span>
        </button>
    );
}
