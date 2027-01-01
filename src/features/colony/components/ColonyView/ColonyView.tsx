import { useRef, type PropsWithChildren } from 'react';
import { useMessages } from '@/i18n';
import { useTimeStore } from '@/store/useTimeStore';
import { getSeason, type Season } from '@/utils/gameTimeHelper';
import { BeaverSprites } from './BeaverSprites';
import { RiverEffects } from './RiverEffects';
import winter from './riverbank-winter.webp';
import spring from './riverbank-spring.webp';
import summer from './riverbank-summer.webp';
import autumn from './riverbank-autumn.webp';

const riverbanks: Record<Season, string> = { Winter: winter, Spring: spring, Summer: summer, Autumn: autumn };

type ColonyViewProps = PropsWithChildren<{
  showBackdrop?: boolean;
  showRiver?: boolean;
  showBeavers?: boolean;
}>;

export function ColonyView({
  children, showBackdrop = true, showRiver = true, showBeavers = true,
}: ColonyViewProps) {
  const season = useTimeStore(state => getSeason(state.days));
  const landscape = useMessages(state => `${state.seasons[season]}. ${state.colonyLandscape}`);
  const backdrop = useRef<HTMLImageElement>(null);

  return (
    <figure className="relative w-full overflow-hidden rounded-xl border border-line bg-panel">
      {/* Keep the backdrop available for the river foam mask when the image is hidden. */}
      <img ref={backdrop} src={riverbanks[season]} alt={showBackdrop ? landscape : ''} width={2160} height={720}
        className={showBackdrop ? 'block h-auto w-full' : 'block h-auto w-full opacity-0'} />
      {showRiver && <RiverEffects season={season} backdrop={backdrop} />}
      {showBeavers && <BeaverSprites />}
      {children && <div className="absolute inset-0">{children}</div>}
    </figure>
  );
}
