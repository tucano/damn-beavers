import { useMudStore } from './useMudStore';
import { useProjectStore, woodPerTick } from '@/store/useProjectStore';
import {
  BERRY_CONSUMPTION_PER_TICK, SCIENCE_PER_TICK, BEAVER_ARRIVAL_RATE, BEAVER_GROWTH_RATIO,
  LODGE_CAPACITY, MAX_BEAVER_HEALTH, MUD_PER_TICK, SURVEY_WORK, TICKS_PER_DAY,
} from '@/config/game';
import { getRandomBeaverName } from '@/utils/beaverHelper';
import { canWelcome, harvestPerTick, shareMeal } from '@/utils/berryYield';
import { useBeaverStore } from './useBeaverStore';
import { useBerryFieldStore } from './useBerryFieldStore';
import { useBerryStore } from './useBerryStore';
import { useLodgeStore } from './useLodgeStore';
import { useLogStore } from './useLogStore';
import { useWoodStore } from './useWoodStore';

// Fractional health changes can leave tiny residues at either limit.
const HEALTH_EPSILON = 1e-10;

// Run the same sequence for live play and jumps. Publish only the final balances.
export function simulateTicks(start: number, end: number) {
  const projects = useProjectStore.getState();
  let { survey, science, stored } = projects;
  const rate = woodPerTick(projects);
  let { mud } = useMudStore.getState();
  const colony = useBeaverStore.getState();
  const fields = useBerryFieldStore.getState().berryFields;
  const capacity = useLodgeStore.getState().lodges * LODGE_CAPACITY;
  const { addLog } = useLogStore.getState();
  let { beavers } = colony;
  let irrigators = projects.irrigation ? beavers.filter(b => b.job === 'irrigator').length : 0;
  let { berries } = useBerryStore.getState();
  let { wood } = useWoodStore.getState();

  for (let tick = start + 1; tick <= end; tick++) {
    const day = Math.floor(tick / TICKS_PER_DAY);
    const newDay = tick % TICKS_PER_DAY === 0;
    // The boundary tick finishes the old day's harvest before the calendar rolls over.
    berries += harvestPerTick(fields, Math.floor((tick - 1) / TICKS_PER_DAY), projects.protectedFields, irrigators);

    const meal = shareMeal(berries + stored, beavers.length);
    // Only draw the missing ration from protected stocks.
    const shortfall = beavers.length * BERRY_CONSUMPTION_PER_TICK - berries;
    if (shortfall > 0) stored = Math.max(0, stored - shortfall);
    berries = Math.max(0, -shortfall);

    // Copy the roster only when health, age or membership actually changes.
    let workers = 0;
    let diggers = 0;
    let surveyors = 0;
    for (let i = 0; i < beavers.length; i++) {
      const beaver = beavers[i];
      const recovering = meal.recovery > 0 && beaver.health < MAX_BEAVER_HEALTH;
      if (recovering || meal.damage > 0 || newDay) {
        let health = beaver.health - meal.damage;
        if (recovering) {
          health += meal.recovery;
          if (health >= MAX_BEAVER_HEALTH - HEALTH_EPSILON) health = MAX_BEAVER_HEALTH;
        }
        if (beavers === colony.beavers) beavers = [...beavers];
        if (meal.damage > 0 && health <= HEALTH_EPSILON) {
          addLog(`Beaver ${beaver.name} dies for starvation`, 'error');
          if (beaver.job === 'irrigator' && projects.irrigation) irrigators--;
          beavers.splice(i--, 1);
          continue;
        }
        beavers[i] = { ...beaver, health, age: beaver.age + Number(newDay) };
      }
      if (beaver.job === 'woodGnawer') workers++;
      if (projects.workshop && beaver.job === 'mudDigger') diggers++;
      if (beaver.job === 'surveyor') surveyors++;
      if (survey === SURVEY_WORK && beaver.job === 'researcher') science += SCIENCE_PER_TICK;
    }
    if (survey !== null && survey < SURVEY_WORK && surveyors) {
      survey = Math.min(SURVEY_WORK, survey + surveyors);
      if (survey === SURVEY_WORK) {
        beavers = beavers.map(b => b.job === 'surveyor' ? { ...b, job: undefined } : b);
        addLog('Riverbank surveyed. Surveyors are available for work.', 'success');
      }
    }
    wood += workers * rate;
    mud += diggers * MUD_PER_TICK;
    if (beavers.length < capacity
      && canWelcome(meal, harvestPerTick(fields, day, projects.protectedFields, irrigators), beavers.length)
      && Math.random() < BEAVER_ARRIVAL_RATE * (1 + BEAVER_GROWTH_RATIO)) {
      if (beavers === colony.beavers) beavers = [...beavers];
      beavers.push({ name: getRandomBeaverName(), age: 0, health: MAX_BEAVER_HEALTH, birthday: day });
      addLog('A new beaver has joined the colony!', 'success');
    }
  }

  if (berries !== useBerryStore.getState().berries) useBerryStore.setState({ berries });
  if (survey !== projects.survey || stored !== projects.stored || science !== projects.science) {
    useProjectStore.setState({ survey, stored, science });
  }
  if (mud !== useMudStore.getState().mud) useMudStore.setState({ mud });
  if (wood !== useWoodStore.getState().wood) useWoodStore.setState({ wood });
  if (beavers !== colony.beavers) colony.setBeavers(beavers);
}
