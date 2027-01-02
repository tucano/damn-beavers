import { beforeEach, expect, it } from 'vitest';
import { TICKS_PER_DAY, WOOD_RESERVE_DAYS } from '@/config/game';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryBushStore } from '@/store/berryBushStore';
import { useBerryStore, useWoodStore } from '@/store/resourceStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useTimeStore } from '@/store/timeStore';
import { convertSurplusToWood, gnawWood } from '@/features/village/woodConversion';
import { foodReserve, surplusWood } from '@/utils/economy';

beforeEach(() => {
    useTimeStore.getState().reset();
    useBeaverStore.getState().reset();
    useBerryBushStore.getState().reset();
    useLodgeStore.getState().reset();
    useBerryStore.getState().reset();
    useWoodStore.getState().reset();
});

it('protects the first lodge, vacant places and beavers added beyond capacity', () => {
    expect(foodReserve(0, 0)).toBe(190);
    expect(foodReserve(2, 1)).toBe(380);
    expect(foodReserve(1, 5)).toBe(475);
});

it.each([[0, 0], [189, 0], [289.999, 0], [290, 1], [5190, 50]])(
    'quotes only affordable whole wood for %s berries', (berries, expected) => {
        expect(surplusWood(berries, 190)).toBe(expected);
    },
);

it('retains fractional balances and rejects repeated clicks', () => {
    useBerryStore.setState({ berries: 595.125 });
    useWoodStore.setState({ wood: 0.18 });
    convertSurplusToWood(4);
    convertSurplusToWood(4);
    expect(useBerryStore.getState().berries).toBe(195.125);
    expect(useWoodStore.getState().wood).toBeCloseTo(4.18);
});

it('rechecks berries on each manual conversion and retains the fractional remainder', () => {
    useBerryStore.setState({ berries: 199.999 });
    gnawWood();
    gnawWood();
    expect(useWoodStore.getState().wood).toBe(1);
    expect(useBerryStore.getState().berries).toBeCloseTo(99.999);
});

it('respects both the preview and an increased reserve at click time', () => {
    useBerryStore.setState({ berries: 790 });
    convertSurplusToWood(2);
    expect(useBerryStore.getState().berries).toBe(590);
    useLodgeStore.setState({ lodges: 2 });
    convertSurplusToWood(4);
    expect(useBerryStore.getState().berries).toBe(390);
    expect(useWoodStore.getState().wood).toBe(4);
});

it('ignores unusable batch sizes', () => {
    useBerryStore.setState({ berries: 1000 });
    for (const units of [0, -1, 1.5, Infinity, NaN]) convertSurplusToWood(units);
    expect(useWoodStore.getState().wood).toBe(0);
    expect(useBerryStore.getState().berries).toBe(1000);
});

it.each([1, 2])('feeds %i full lodges without bushes for the reserved days', lodges => {
    useLodgeStore.setState({ lodges });
    useBeaverStore.getState().addBeavers(lodges * 2);
    const reserve = foodReserve(lodges, lodges * 2);
    useBerryStore.setState({ berries: reserve + 500 });
    convertSurplusToWood(5);
    expect(useBerryStore.getState().berries).toBe(reserve);
    useTimeStore.getState().advanceDays(WOOD_RESERVE_DAYS);
    expect(useBeaverStore.getState().beavers.map(b => b.health)).toEqual(Array(lodges * 2).fill(100));
});

it('matches individual ticks and still damages a beaver for a real food deficit', () => {
    function run(jump: boolean) {
        useTimeStore.getState().reset();
        useLodgeStore.setState({ lodges: 2 });
        useBeaverStore.getState().reset();
        useBeaverStore.getState().addBeavers(4);
        useBerryStore.setState({ berries: 380 });
        const clock = useTimeStore.getState();
        if (jump) clock.advanceDays(WOOD_RESERVE_DAYS);
        else for (let i = 0; i < WOOD_RESERVE_DAYS * TICKS_PER_DAY; i++) clock.tick();
        return useBeaverStore.getState().beavers.map(b => b.health);
    }
    expect(run(true)).toEqual(run(false));
    useBerryStore.setState({ berries: 3.799 });
    useTimeStore.getState().tick();
    const health = useBeaverStore.getState().beavers.map(beaver => beaver.health);
    expect(health.slice(0, 3)).toEqual([100, 100, 100]);
    expect(health[3]).toBeCloseTo(100 - 0.5 * (0.001 / 0.95), 10);
});
