import { beforeEach, expect, it } from 'vitest';
import { useBeaverStore } from '@/store/useBeaverStore';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { useBerryStore } from '@/store/useBerryStore';
import { useTimeStore } from '@/store/useTimeStore';
import { useProjectStore } from '@/store/useProjectStore';
import { TICKS_PER_DAY, SURVEY_WORK } from '@/config/game';

function setup() {
  useTimeStore.getState().reset();
  useProjectStore.getState().reset();
  useProjectStore.setState({ workshop: true, survey: SURVEY_WORK });
  useBerryFieldStore.setState({ berryFields: 6 });
  useBerryStore.setState({ berries: 0 });
  useBeaverStore.getState().reset();
  useBeaverStore.getState().addBeavers(4);
}
beforeEach(setup);

it('feeds four residents for winter with two irrigators or a stocked store', () => {
  useProjectStore.setState({ irrigation: true });
  useBeaverStore.getState().assignJob('irrigator', 2);
  useTimeStore.getState().increaseDays(100);
  expect(useBerryStore.getState().berries).toBeCloseTo(380);
  expect(useBeaverStore.getState().beavers.every(b => b.health === 100)).toBe(true);
  setup();
  useProjectStore.setState({ storage: true, stored: 1510 });
  useTimeStore.getState().increaseDays(100);
  expect(useProjectStore.getState().stored).toBeCloseTo(0);
  expect(useBeaverStore.getState().beavers.map(b => b.health)).toEqual([100, 100, 100, 100]);
});

it.each([100, 200, 300, 400])('matches research and irrigation across day %i', boundary => {
  function run(jump: boolean) {
    setup();
    useTimeStore.setState({ days: boundary - 1, ticks: (boundary - 1) * TICKS_PER_DAY });
    useProjectStore.setState({ irrigation: true, storage: true, stored: 20 });
    useBeaverStore.getState().assignJob('irrigator', 1);
    useBeaverStore.getState().assignJob('researcher', 2);
    const clock = useTimeStore.getState();
    if (jump) clock.increaseDays(2);
    else for (let i = 0; i < 2 * TICKS_PER_DAY; i++) clock.tick();
    const { science, stored } = useProjectStore.getState();
    expect(science).toBe(5);
    return [science, stored, useBerryStore.getState().berries];
  }
  expect(run(true)).toEqual(run(false));
});
