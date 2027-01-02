import {
  RESEARCH_COST, SAWMILL_LEVELS, SURVEY_MUD,
  SURVEY_WOOD, SURVEY_WORK, TICKS_PER_DAY, WOOD_GNAWER_PRODUCTION_PER_TICK, WORKSHOP_COST, WORKSHOP_MULTIPLIER,
} from '@/config/game';
import { protectionCost, sawmillCost } from '@/utils/buildingCosts';
import { useBerryBushStore } from '@/store/berryBushStore';
import { useBerryStore, useMudStore, useWoodStore } from '@/store/resourceStore';
import { expect, it } from 'vitest';
import { useProjectStore } from '@/store/projectStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useBeaverStore } from '@/store/beaverStore';
import { constructionTicks } from '@/utils/construction';
import { useTimeStore } from '@/store/timeStore';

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
  const duration = constructionTicks('workshop');
  const clock = useTimeStore.getState();
  clock.advanceTicks(duration - 1);
  expect(useProjectStore.getState().workshop).toBe(false);
  clock.tick();
  expect(useProjectStore.getState().workshop).toBe(true);
  expect(useWoodStore.getState().wood).toBeCloseTo(60 - WORKSHOP_COST + duration * rate / WORKSHOP_MULTIPLIER);
  useTimeStore.getState().advanceDays(2);
  expect(useWoodStore.getState().wood).toBeCloseTo(60 - WORKSHOP_COST + duration * rate / WORKSHOP_MULTIPLIER + rate * 2 * TICKS_PER_DAY);
  reset();
  expect(useProjectStore.getState().workshop).toBe(false);
});

it('protects only unprotected bushes with sufficient mud and a workshop', () => {
  const { protectBush, reset } = useProjectStore.getState();
  reset();
  useBerryBushStore.setState({ berryBushes: 1 });
  useMudStore.setState({ mud: 20 });
  protectBush();
  expect(useMudStore.getState().mud).toBe(20);
  useProjectStore.setState({ workshop: true });
  useMudStore.setState({ mud: protectionCost(0) - 0.01 });
  protectBush();
  expect(useProjectStore.getState().protectedBushes).toBe(0);
  useMudStore.setState({ mud: 20 });
  protectBush();
  protectBush();
  expect(useMudStore.getState().mud).toBe(20 - protectionCost(0));
  expect(useProjectStore.getState().protectedBushes).toBe(0);
  useTimeStore.getState().advanceTicks(constructionTicks('riverbank'));
  expect(useProjectStore.getState().protectedBushes).toBe(1);
  reset();
  expect(useProjectStore.getState().protectedBushes).toBe(0);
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

it('requires a completed survey and science for irrigation and charges once', () => {
  const { reset, researchIrrigation } = useProjectStore.getState();
  reset();
  useProjectStore.setState({ workshop: true, science: RESEARCH_COST });
  researchIrrigation();
  expect(useProjectStore.getState().irrigation).toBe(false);
  useProjectStore.setState({ survey: SURVEY_WORK, science: RESEARCH_COST - 0.1 });
  researchIrrigation();
  expect(useProjectStore.getState().irrigation).toBe(false);
  useProjectStore.setState({ science: 2 * RESEARCH_COST });
  researchIrrigation();
  researchIrrigation();
  expect(useProjectStore.getState()).toMatchObject({ science: RESEARCH_COST, irrigation: true });
  reset();
  expect(useProjectStore.getState()).toMatchObject({ science: 0, irrigation: false });
});

it('requires a completed survey, housing and payment for each sawmill level', () => {
  const { reset, upgradeSawmill } = useProjectStore.getState();
  reset();
  useBeaverStore.getState().reset();
  useBerryStore.getState().reset();
  useBerryBushStore.getState().reset();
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
    expect(useProjectStore.getState()).toMatchObject({ sawmill: level, science: 0 });
    useTimeStore.getState().advanceTicks(constructionTicks('sawmill'));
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
