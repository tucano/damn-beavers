import type { BerryFieldCounts } from './berryField.ts';

export interface ProjectProgress extends Pick<BerryFieldCounts, 'protectedFields'> {
  workshop: boolean;
  survey: number | null;
  sawmill: number;
  science: number;
  irrigation: boolean;
  storage: boolean;
  stored: number;
}
