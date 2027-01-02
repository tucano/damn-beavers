import { DEFAULT_GAME_CONFIG } from '@/config/game';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryBushStore } from '@/store/berryBushStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { logActivity } from '@/store/logStore';
import { useProjectStore } from '@/store/projectStore';
import { getCapacity, useBerryStore, useMudStore, useWoodStore } from '@/store/resourceStore';
import { getRandomBeaverName } from '@/utils/beaverNames';
import { colonyTick, type Events } from '@/utils/colonyTick';

// Publish the final frame once, even when catching up several seasons.
export function simulateTicks(start: number, end: number) {
  const projects = useProjectStore.getState();
  const colony = useBeaverStore.getState();
  const events: Events = {
    roll: () => Math.random(),
    name: getRandomBeaverName,
    death: (beaver, tick) => logActivity({ kind: 'starvation', name: beaver.name }, 'error', tick),
    surveyed: (surveyors, tick) => logActivity({ kind: 'surveyCompleted', surveyors }, 'success', tick),
    arrival: (name, population, tick) => logActivity({ kind: 'arrival', name, population }, 'success', tick),
  };
  const state = {
    ...projects,
    beavers: colony.beavers,
    berryBushes: useBerryBushStore.getState().berryBushes,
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
  const { berries, wood, mud, beavers, survey, science, irrigatedBushes } = state;

  if (berries !== useBerryStore.getState().berries) useBerryStore.setState({ berries });
  if (survey !== projects.survey || science !== projects.science || irrigatedBushes !== projects.irrigatedBushes) {
    useProjectStore.setState({ survey, science, irrigatedBushes });
  }
  if (mud !== useMudStore.getState().mud) useMudStore.setState({ mud });
  if (wood !== useWoodStore.getState().wood) useWoodStore.setState({ wood });
  if (beavers !== colony.beavers) colony.setBeavers(beavers);
}
