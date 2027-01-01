import { DEFAULT_GAME_CONFIG } from '@/config/game';
import { getCapacity } from './useCapacityStore';
import { useMudStore } from './useMudStore';
import { useProjectStore } from './useProjectStore';
import { getRandomBeaverName } from '@/utils/beaverHelper';
import { colonyTick, type Events } from '@/utils/colonyTick';
import { useBeaverStore } from './useBeaverStore';
import { useBerryFieldStore } from './useBerryFieldStore';
import { useBerryStore } from './useBerryStore';
import { useLodgeStore } from './useLodgeStore';
import { useLogStore } from './useLogStore';
import { useWoodStore } from './useWoodStore';

// Publish the final frame once, even when catching up several seasons.
export function simulateTicks(start: number, end: number) {
  const projects = useProjectStore.getState();
  const colony = useBeaverStore.getState();
  const { addLog } = useLogStore.getState();
  const events: Events = {
    roll: () => Math.random(),
    name: getRandomBeaverName,
    death: beaver => addLog(`Beaver ${beaver.name} dies for starvation`, 'error'),
    surveyed: () => addLog('Riverbank surveyed. Surveyors are available for work.', 'success'),
    arrival: () => addLog('A new beaver has joined the colony!', 'success'),
  };
  const state = {
    ...projects,
    beavers: colony.beavers,
    fields: useBerryFieldStore.getState().berryFields,
    lodges: useLodgeStore.getState().lodges,
    berries: useBerryStore.getState().berries,
    wood: useWoodStore.getState().wood,
    mud: useMudStore.getState().mud,
  };
  const caps = {
    berries: getCapacity('berries'), wood: getCapacity('wood'),
    mud: getCapacity('mud'), science: getCapacity('science'),
  };
  for (let tick = start + 1; tick <= end; tick++) colonyTick(DEFAULT_GAME_CONFIG, state, tick, events, caps, colony.beavers);
  const { berries, wood, mud, beavers, survey, science, stored } = state;

  if (berries !== useBerryStore.getState().berries) useBerryStore.setState({ berries });
  if (survey !== projects.survey || stored !== projects.stored || science !== projects.science) {
    useProjectStore.setState({ survey, stored, science });
  }
  if (mud !== useMudStore.getState().mud) useMudStore.setState({ mud });
  if (wood !== useWoodStore.getState().wood) useWoodStore.setState({ wood });
  if (beavers !== colony.beavers) colony.setBeavers(beavers);
}
