import { DEFAULT_GAME_CONFIG } from '@/config/game';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryBushStore } from '@/store/berryBushStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { logActivity } from '@/store/logStore';
import { useProjectStore } from '@/store/projectStore';
import { getCapacity, useBerryStore, useCapacityStore, useMudStore, useWoodStore } from '@/store/resourceStore';
import { getRandomBeaverName } from '@/utils/beaverNames';
import { colonyTick, type Events } from '@/utils/colonyTick';
import { advanceConstruction, lodgeConstruction, projectConstruction, selectConstruction, type ConstructionKind } from '@/utils/construction';
import { resources, storageCapacity } from '@/utils/storage';

// Publish the final frame once, even when catching up several seasons.
export function simulateTicks(start: number, end: number) {
  const projects = useProjectStore.getState();
  const colony = useBeaverStore.getState();
  const housing = useLodgeStore.getState();
  const storage = useCapacityStore.getState();
  const sites = { ...housing.construction, ...projects.construction, ...storage.construction };
  const hasConstruction = Object.keys(sites).length > 0;
  const buildings = { ...storage.buildings };
  const events: Events = {
    roll: () => Math.random(),
    surveyRoll: () => Math.random(),
    name: getRandomBeaverName,
    death: (beaver, tick) => logActivity({ kind: 'starvation', name: beaver.name }, 'error', tick),
    surveyed: (surveyors, tick) => logActivity({ kind: 'surveyCompleted', surveyors }, 'success', tick),
    surveyFailed: (beaver, injury, tick) => logActivity({ kind: 'surveyFailed', name: beaver.name, injury }, 'warning', tick),
    arrival: (name, population, tick) => logActivity({ kind: 'arrival', name, population }, 'success', tick),
  };
  const state = {
    ...projects,
    beavers: colony.beavers,
    berryBushes: useBerryBushStore.getState().berryBushes,
    lodges: housing.lodges,
    berries: useBerryStore.getState().berries,
    wood: useWoodStore.getState().wood,
    mud: useMudStore.getState().mud,
  };
  const caps = {
    berries: getCapacity('berries'), wood: getCapacity('wood'),
    mud: getCapacity('mud'), science: getCapacity('science'),
  };
  const complete = (kind: ConstructionKind, count: number, tick: number) => {
    if (kind in caps) {
      const resource = kind as keyof typeof caps;
      caps[resource] = storageCapacity(resource, count);
    }
    logActivity({ kind: 'purchase', item: kind, count }, 'success', tick);
  };
  for (let tick = start + 1; tick <= end; tick++) {
    colonyTick(DEFAULT_GAME_CONFIG, state, tick, events, caps, colony.beavers);
    if (hasConstruction) advanceConstruction(state, sites, buildings, (kind, count) => complete(kind, count, tick));
  }
  const { berries, wood, mud, beavers, survey, surveyFailed, science, irrigatedBushes } = state;

  if (berries !== useBerryStore.getState().berries) useBerryStore.setState({ berries });
  if (hasConstruction && Object.keys(storage.construction).length) {
    useCapacityStore.setState({ buildings, construction: selectConstruction(sites, resources) });
  }
  if (housing.construction.lodge) {
    useLodgeStore.setState({ lodges: state.lodges, construction: selectConstruction(sites, lodgeConstruction) });
  }
  if (survey !== projects.survey || surveyFailed !== projects.surveyFailed || science !== projects.science || irrigatedBushes !== projects.irrigatedBushes
    || Object.keys(projects.construction).length) {
    useProjectStore.setState({
      survey, surveyFailed, science, irrigatedBushes,
      workshop: state.workshop, sawmill: state.sawmill, protectedBushes: state.protectedBushes,
      construction: selectConstruction(sites, projectConstruction),
    });
  }
  if (mud !== useMudStore.getState().mud) useMudStore.setState({ mud });
  if (wood !== useWoodStore.getState().wood) useWoodStore.setState({ wood });
  if (beavers !== colony.beavers) colony.setBeavers(beavers);
}
