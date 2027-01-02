import type { BerryBushCounts } from './berryBush.ts';

export interface ProjectProgress extends Pick<BerryBushCounts, 'protectedBushes'> {
  workshop: boolean;
  survey: number | null;
  surveyFailed: boolean;
  sawmill: number;
  science: number;
  irrigation: boolean;
  irrigatedBushes: number;
}
