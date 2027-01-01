import { DAYS_IN_YEAR, MAX_BEAVER_HEALTH, SURVEY_WORK, TICKS_PER_DAY } from '@/config/game';
import { usePanelPreferences } from '@/store/panelPreferences';
import { recoveredSaves, useSaveError } from '@/store/saveStorage';
import { useBeaverStore } from '@/store/useBeaverStore';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { useBerryStore } from '@/store/useBerryStore';
import { getCapacity, useCapacityStore } from '@/store/useCapacityStore';
import { useLodgeStore } from '@/store/useLodgeStore';
import { useLogStore } from '@/store/useLogStore';
import { useMudStore } from '@/store/useMudStore';
import { useProgressionStore } from '@/store/useProgressionStore';
import { useProjectStore } from '@/store/useProjectStore';
import { useTimeStore } from '@/store/useTimeStore';
import { useWoodStore } from '@/store/useWoodStore';
import type { Beaver } from '@/types/beaver';

type Stage = 'firstLodge' | 'workshop' | 'surveying' | 'research' | 'secondWinter';

export interface PreviewOptions {
  stage?: Stage;
  offlineDays?: number;
  saveError?: ReturnType<typeof useSaveError.getState>;
  recovered?: boolean;
  collapsedPanels?: string[];
  allEmployed?: boolean;
  fullStorage?: boolean;
}

function resetWith<T>(store: { getInitialState: () => T; setState: (state: T, replace: true) => void }) {
  return () => store.setState(store.getInitialState(), true);
}

const resetStores = [
  resetWith(useBeaverStore), resetWith(useBerryFieldStore), resetWith(useBerryStore),
  resetWith(useCapacityStore), resetWith(useLodgeStore), resetWith(useLogStore),
  resetWith(useMudStore), resetWith(useProgressionStore), resetWith(useProjectStore),
  resetWith(useTimeStore), resetWith(useWoodStore), resetWith(usePanelPreferences), resetWith(useSaveError),
];

export function resetPreview() {
  for (const reset of resetStores) reset();
  for (const key of Object.keys(recoveredSaves)) delete recoveredSaves[key];
}

export function seedPreview({
  stage, offlineDays = 0, saveError = null, recovered = false, collapsedPanels = [],
  allEmployed = false, fullStorage = false,
}: PreviewOptions = {}) {
  resetPreview();
  const winter = stage === 'secondWinter';
  const days = winter ? DAYS_IN_YEAR + 12 : stage ? 36 : 0;
  // Offline advance is interactive. Home won't mount its clock until the decision.
  useTimeStore.setState({ days, ticks: days * TICKS_PER_DAY, isPaused: offlineDays === 0, offlineDays });
  usePanelPreferences.setState({ overrides: [...collapsedPanels] });
  useSaveError.setState(saveError);
  if (recovered) recoveredSaves['wood-storage'] = '{"state":{"wood":"damaged"}}';
  if (!stage) return;

  const workshop = stage !== 'firstLodge';
  const surveyed = stage === 'research' || winter;
  const survey = surveyed ? SURVEY_WORK : stage === 'surveying' ? SURVEY_WORK / 2 : null;
  const beavers: Beaver[] = [
    { name: 'Birch', age: 24, health: MAX_BEAVER_HEALTH, birthday: days - 24, job: 'woodGnawer' },
    { name: 'Willow', age: 16, health: winter ? 65 : MAX_BEAVER_HEALTH, birthday: days - 16,
      job: stage === 'surveying' ? 'surveyor' : allEmployed ? 'woodGnawer' : undefined },
  ];
  if (surveyed) {
    beavers.push(
      { name: 'Alder', age: 9, health: MAX_BEAVER_HEALTH, birthday: days - 9, job: 'researcher' },
      { name: 'Aspen', age: 6, health: MAX_BEAVER_HEALTH, birthday: days - 6, job: 'mudDigger' },
    );
  }
  useBeaverStore.setState({ beavers });
  useLodgeStore.setState({ lodges: surveyed ? 2 : 1 });
  useBerryFieldStore.setState({ berryFields: 6 });
  useBerryStore.setState({ berries: fullStorage ? getCapacity('berries') : winter ? 12 : 480 });
  useWoodStore.setState({ wood: fullStorage ? getCapacity('wood') : 70 });
  useMudStore.setState({ mud: fullStorage ? getCapacity('mud') : workshop ? 14 : 0 });
  useProjectStore.setState({
    workshop, survey, science: surveyed ? 25 : 0,
    protectedFields: stage === 'research' ? 2 : 0,
    irrigation: stage === 'research', storage: stage === 'research', stored: stage === 'research' ? 150 : 0,
  });
  useProgressionStore.setState({ berryField: true, gnawWood: true, batchWood: true, lodge: true });
  const timestamp = Date.UTC(2026, 0, 1, 12);
  useLogStore.setState({ logs: [
    { id: 'preview-1', message: winter ? 'Food reserves are running low.' : 'Willow joined the colony.',
      type: winter ? 'warning' : 'success', timestamp },
    { id: 'preview-2', message: 'A lodge was built.', type: 'info', timestamp: timestamp - 60_000 },
  ] });
}
