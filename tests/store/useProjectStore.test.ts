import {
  BERRY_CAPACITY, RESEARCH_COST, SAWMILL_LEVELS, STORE_CAPACITY, STORE_WOOD, SURVEY_MUD,
  SURVEY_WOOD, SURVEY_WORK, TICKS_PER_DAY, WOOD_GNAWER_PRODUCTION_PER_TICK, WORKSHOP_COST, WORKSHOP_MULTIPLIER,
} from '@/config/game';
import { protectionCost, sawmillCost } from '@/utils/buildingCosts';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { useMudStore } from '@/store/useMudStore';
import { expect, it } from 'vitest';
import { useProjectStore } from '@/store/useProjectStore';
import { useLodgeStore } from '@/store/useLodgeStore';
import { useWoodStore } from '@/store/useWoodStore';
import { useBeaverStore } from '@/store/useBeaverStore';
import { useBerryStore } from '@/store/useBerryStore';
import { useTimeStore } from '@/store/useTimeStore';

it('requires a lodge and full payment, charges once and boosts live and batched work', () => {
  const { buildWorkshop, reset } = useProjectStore.getState();
  useWoodStore.setState({ wood: 60 });
  buildWorkshop();
  expect(useProjectStore.getState().workshop).toBe(false);
  useLodgeStore.setState({ lodges: 1 });
  useWoodStore.setState({ wood: WORKSHOP_COST - 0.001 });
  buildWorkshop();
  expect(useProjectStore.getState().workshop).toBe(false);
  useWoodStore.setState({ wood: 60 });
  buildWorkshop();
  buildWorkshop();
  expect(useWoodStore.getState().wood).toBe(60 - WORKSHOP_COST);
  const rate = 2 * WOOD_GNAWER_PRODUCTION_PER_TICK * WORKSHOP_MULTIPLIER;
  useBerryStore.setState({ berries: 100 });
  useBeaverStore.getState().addBeavers(2);
  useBeaverStore.getState().assignJob('woodGnawer', 2);
  useTimeStore.getState().tick();
  expect(useWoodStore.getState().wood).toBeCloseTo(60 - WORKSHOP_COST + rate);
  useTimeStore.getState().increaseDays(2);
  expect(useWoodStore.getState().wood).toBeCloseTo(60 - WORKSHOP_COST + rate * (1 + 2 * TICKS_PER_DAY));
  reset();
  expect(useProjectStore.getState().workshop).toBe(false);
});

it('protects only unprotected fields with sufficient mud and a workshop', () => {
  const { protectField, reset } = useProjectStore.getState();
  reset();
  useBerryFieldStore.setState({ berryFields: 1 });
  useMudStore.setState({ mud: 20 });
  protectField();
  expect(useMudStore.getState().mud).toBe(20);
  useProjectStore.setState({ workshop: true });
  useMudStore.setState({ mud: protectionCost(0) - 0.01 });
  protectField();
  expect(useProjectStore.getState().protectedFields).toBe(0);
  useMudStore.setState({ mud: 20 });
  protectField();
  protectField();
  expect(useMudStore.getState().mud).toBe(20 - protectionCost(0));
  expect(useProjectStore.getState().protectedFields).toBe(1);
  reset();
  expect(useProjectStore.getState().protectedFields).toBe(0);
});

it('charges for survey work once, only after the Workshop and sufficient stocks', () => {
  const { startSurvey, reset } = useProjectStore.getState();
  reset();
  useWoodStore.setState({ wood: 30 });
  useMudStore.setState({ mud: 10 });
  startSurvey();
  expect(useProjectStore.getState().survey).toBeNull();
  useProjectStore.setState({ workshop: true });
  useMudStore.setState({ mud: SURVEY_MUD - 0.01 });
  startSurvey();
  expect(useWoodStore.getState().wood).toBe(30);
  useMudStore.setState({ mud: 10 });
  startSurvey();
  startSurvey();
  expect(useWoodStore.getState().wood).toBe(30 - SURVEY_WOOD);
  expect(useMudStore.getState().mud).toBe(10 - SURVEY_MUD);
  expect(useProjectStore.getState().survey).toBe(0);
  reset();
  expect(useProjectStore.getState().survey).toBeNull();
});

it('requires the survey, science and wood and never charges twice for research', () => {
  const { reset, research, transfer } = useProjectStore.getState();
  reset();
  useProjectStore.setState({ workshop: true, science: 2 * RESEARCH_COST });
  research('irrigation');
  expect(useProjectStore.getState().irrigation).toBe(false);
  useProjectStore.setState({ survey: SURVEY_WORK });
  useWoodStore.setState({ wood: STORE_WOOD - 0.01 });
  research('storage');
  expect(useProjectStore.getState().science).toBe(2 * RESEARCH_COST);
  useWoodStore.setState({ wood: 2 * STORE_WOOD });
  research('irrigation');
  research('irrigation');
  research('storage');
  research('storage');
  expect(useProjectStore.getState()).toMatchObject({ science: 0, storage: true, irrigation: true });
  expect(useWoodStore.getState().wood).toBe(STORE_WOOD);
  useBerryStore.setState({ berries: STORE_CAPACITY + BERRY_CAPACITY + 1 });
  transfer(true);
  transfer(true);
  expect(useProjectStore.getState().stored).toBe(STORE_CAPACITY);
  expect(useBerryStore.getState().berries).toBe(BERRY_CAPACITY + 1);
  transfer(false);
  expect(useBerryStore.getState().berries).toBe(BERRY_CAPACITY + 1);
  expect(useProjectStore.getState().stored).toBe(STORE_CAPACITY);
  useBerryStore.setState({ berries: BERRY_CAPACITY - 1 });
  transfer(false);
  expect(useBerryStore.getState().berries).toBe(BERRY_CAPACITY);
  expect(useProjectStore.getState().stored).toBe(STORE_CAPACITY - 1);
  reset();
  expect(useProjectStore.getState()).toMatchObject({ science: 0, storage: false, irrigation: false, stored: 0 });
});

it('requires a completed survey, housing and payment for each sawmill level', () => {
  const { reset, upgradeSawmill } = useProjectStore.getState();
  reset();
  const first = sawmillCost(0);
  useProjectStore.setState({ workshop: true, science: first.science });
  useLodgeStore.setState({ lodges: first.lodges });
  useWoodStore.setState({ wood: first.wood });
  upgradeSawmill();
  expect(useProjectStore.getState().sawmill).toBe(0);
  useProjectStore.setState({ survey: SURVEY_WORK });
  for (let level = 0; level < SAWMILL_LEVELS; level++) {
    const { wood, science, lodges } = sawmillCost(level);
    useWoodStore.setState({ wood });
    useProjectStore.setState({ science });
    useLodgeStore.setState({ lodges: lodges - 1 });
    upgradeSawmill();
    useLodgeStore.setState({ lodges });
    useWoodStore.setState({ wood: wood - 0.01 });
    upgradeSawmill();
    useWoodStore.setState({ wood });
    useProjectStore.setState({ science: science - 0.01 });
    upgradeSawmill();
    expect(useProjectStore.getState().sawmill).toBe(level);
    useProjectStore.setState({ science });
    upgradeSawmill();
    expect(useProjectStore.getState()).toMatchObject({ sawmill: level + 1, science: 0 });
    expect(useWoodStore.getState().wood).toBe(0);
  }
  const { lodges, wood, science } = sawmillCost(SAWMILL_LEVELS);
  useLodgeStore.setState({ lodges });
  useWoodStore.setState({ wood });
  useProjectStore.setState({ science });
  upgradeSawmill();
  expect(useProjectStore.getState()).toMatchObject({ sawmill: SAWMILL_LEVELS, science });
  reset();
  expect(useProjectStore.getState().sawmill).toBe(0);
});
