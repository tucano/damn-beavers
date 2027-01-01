import { beforeEach, expect, it } from 'vitest';
import { TICKS_PER_DAY, WOOD_RESERVE_DAYS } from '@/config/game';
import { useBeaverStore } from '@/store/useBeaverStore';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { useBerryStore } from '@/store/useBerryStore';
import { useLodgeStore } from '@/store/useLodgeStore';
import { useTimeStore } from '@/store/useTimeStore';
import { useWoodStore } from '@/store/useWoodStore';
import { convertSurplus, foodReserve, surplusWood } from '@/store/woodConversion';

beforeEach(() => {
    useTimeStore.getState().reset();
    useBeaverStore.getState().reset();
    useBerryFieldStore.getState().reset();
    useLodgeStore.getState().reset();
    useBerryStore.getState().reset();
    useWoodStore.getState().reset();
});

it('protects the first lodge, vacant places and beavers added beyond capacity', () => {
    expect(foodReserve(0, 0)).toBe(170);
    expect(foodReserve(2, 1)).toBe(340);
    expect(foodReserve(1, 5)).toBe(425);
});

it.each([[0, 0], [169, 0], [269.999, 0], [270, 1], [5170, 50]])(
    'quotes only affordable whole wood for %s berries', (berries, expected) => {
        expect(surplusWood(berries, 170)).toBe(expected);
    },
);

it('retains fractional balances and rejects repeated clicks', () => {
    useBerryStore.setState({ berries: 575.125 });
    useWoodStore.setState({ wood: 0.18 });
    convertSurplus(4);
    convertSurplus(4);
    expect(useBerryStore.getState().berries).toBe(175.125);
    expect(useWoodStore.getState().wood).toBeCloseTo(4.18);
});

it('respects both the preview and an increased reserve at click time', () => {
    useBerryStore.setState({ berries: 770 });
    convertSurplus(2);
    expect(useBerryStore.getState().berries).toBe(570);
    useLodgeStore.setState({ lodges: 2 });
    convertSurplus(4);
    expect(useBerryStore.getState().berries).toBe(370);
    expect(useWoodStore.getState().wood).toBe(4);
});

it('ignores unusable batch sizes', () => {
    useBerryStore.setState({ berries: 1000 });
    for (const units of [0, -1, 1.5, Infinity, NaN]) convertSurplus(units);
    expect(useWoodStore.getState().wood).toBe(0);
    expect(useBerryStore.getState().berries).toBe(1000);
});

it.each([1, 2])('feeds %i full lodges without fields for the reserved days', lodges => {
    useLodgeStore.setState({ lodges });
    useBeaverStore.getState().addBeavers(lodges * 2);
    const reserve = foodReserve(lodges, lodges * 2);
    useBerryStore.setState({ berries: reserve + 500 });
    convertSurplus(5);
    expect(useBerryStore.getState().berries).toBe(reserve);
    useTimeStore.getState().increaseDays(WOOD_RESERVE_DAYS);
    expect(useBeaverStore.getState().beavers.map(b => b.health)).toEqual(Array(lodges * 2).fill(100));
});

it('matches individual ticks and still damages a beaver for a real food deficit', () => {
    function run(jump: boolean) {
        useTimeStore.getState().reset();
        useLodgeStore.setState({ lodges: 2 });
        useBeaverStore.getState().reset();
        useBeaverStore.getState().addBeavers(4);
        useBerryStore.setState({ berries: 340 });
        const clock = useTimeStore.getState();
        if (jump) clock.increaseDays(WOOD_RESERVE_DAYS);
        else for (let i = 0; i < WOOD_RESERVE_DAYS * TICKS_PER_DAY; i++) clock.tick();
        return useBeaverStore.getState().beavers.map(b => b.health);
    }
    expect(run(true)).toEqual(run(false));
    useBerryStore.setState({ berries: 3.399 });
    useTimeStore.getState().tick();
    for (const beaver of useBeaverStore.getState().beavers) {
        expect(beaver.health).toBeCloseTo(100 - 0.5 * (0.001 / 3.4), 10);
    }
});
