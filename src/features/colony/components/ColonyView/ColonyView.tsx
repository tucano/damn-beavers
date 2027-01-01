import type { PropsWithChildren } from 'react';
import { useMessages } from '@/i18n';
import riverbank from './riverbank.webp';

export function ColonyView({ children }: PropsWithChildren) {
  const landscape = useMessages(state => state.colonyLandscape);

  return (
    <figure className="relative w-full overflow-hidden rounded-xl border border-line bg-panel">
      <img src={riverbank} alt={landscape} width={2160} height={720} className="block h-auto w-full" />
      {children && <div className="absolute inset-0">{children}</div>}
    </figure>
  );
}
