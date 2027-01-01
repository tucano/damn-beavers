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

export function ColonyView({ children }: PropsWithChildren) {
  const season = useTimeStore(state => getSeason(state.days));
  const landscape = useMessages(state => `${state.seasons[season]}. ${state.colonyLandscape}`);
  const backdrop = useRef<HTMLImageElement>(null);

  return (
    <figure className="relative w-full overflow-hidden rounded-xl border border-line bg-panel">
      <img ref={backdrop} src={riverbanks[season]} alt={landscape} width={2160} height={720} className="block h-auto w-full" />
      <RiverEffects season={season} backdrop={backdrop} />
      <BeaverSprites />
      {children && <div className="absolute inset-0">{children}</div>}
    </figure>
  );
}
