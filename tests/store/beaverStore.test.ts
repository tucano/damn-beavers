import { act, renderHook } from '@testing-library/react';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryStore } from '@/store/resourceStore';
import { useTimeStore } from '@/store/timeStore';
import { useLogStore } from '@/store/logStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { DAYS_IN_YEAR, LODGE_CAPACITY, MAX_BEAVER_HEALTH, BEAVER_ARRIVAL_CHANCE_PER_TICK, TICKS_PER_DAY } from '@/config/game';

describe('useBeaverStore', () => {
  // Reset store state before each test to prevent leakage
  beforeEach(() => {
    act(() => {
      useBeaverStore.getState().reset();
      useBerryStore.getState().reset();
      useTimeStore.getState().reset();
      useLogStore.getState().reset();
      useLodgeStore.getState().reset();
    });
  });

  it('should have an initial state of 0 beavers', () => {
    const { result } = renderHook(() => useBeaverStore());

    expect(result.current.beavers).toEqual([]);
  });

  it('should add beavers to the count', () => {
    const { result } = renderHook(() => useBeaverStore());

    act(() => {
      result.current.addBeavers(5);
    });

    expect(result.current.beavers.length).toBe(5);

    act(() => {
      result.current.addBeavers(10);
    });

    expect(result.current.beavers.length).toBe(15);
  });

  it('should set the number of beavers', () => {
    const { result } = renderHook(() => useBeaverStore());

    act(() => {
      result.current.setBeavers([
        { name: 'Beaver', age: 0, health: MAX_BEAVER_HEALTH, birthday: 0, job: undefined },
        { name: 'Beaver', age: 0, health: MAX_BEAVER_HEALTH, birthday: 0, job: undefined },
      ]);
    });

    expect(result.current.beavers.length).toBe(2);
  });

  describe('Starvation logic', () => {
    it('should reduce health when not enough berries', () => {
      act(() => {
        useBeaverStore.getState().addBeavers(1);
        // No berries in store
      });

      act(() => {
        // Advance 1 day (10 ticks). Damage is 0.5 per tick * 10 = 5.
        useTimeStore.getState().advanceDays(1);
      });

      const beavers = useBeaverStore.getState().beavers;
      expect(beavers[0].health).toBe(95);
    });

    it('should kill beaver when health reaches 0', () => {
      act(() => {
        useBeaverStore.getState().setBeavers([{ name: 'Starving Beaver', age: 0, health: 5, birthday: 0, job: undefined }]);
      });

      act(() => {
        // Advance 1 day (10 ticks). Damage 5. Health 5 -> 0.
        useTimeStore.getState().advanceDays(1);
      });

      const beavers = useBeaverStore.getState().beavers;
      expect(beavers.length).toBe(0);

      const logs = useLogStore.getState().logs;
      expect(logs[0]).toMatchObject({
        message: 'Starving Beaver died of starvation.',
        event: { kind: 'starvation', name: 'Starving Beaver' },
        tick: TICKS_PER_DAY,
      });
    });
  });

  describe('Aging logic', () => {
    it('should increase age every day', () => {
      act(() => {
        useBeaverStore.getState().addBeavers(1);
        useBerryStore.getState().adjustBalance(100); // Give them food
      });

      act(() => {
        useTimeStore.getState().advanceDays(1);
      });

      const beavers = useBeaverStore.getState().beavers;
      expect(beavers[0].age).toBe(1); // Should be 1 day old
    });

    it('should increase age by DAYS_IN_YEAR after DAYS_IN_YEAR days', () => {
      act(() => {
        useBeaverStore.getState().addBeavers(1);
        useBerryStore.setState({ berries: 5000 }); // Existing stock for a full year
      });

      // Advance DAYS_IN_YEAR - 1 days
      act(() => {
        useTimeStore.getState().advanceDays(DAYS_IN_YEAR - 1);
      });

      let beavers = useBeaverStore.getState().beavers;
      expect(beavers[0].age).toBe(DAYS_IN_YEAR - 1);

      // Advance to next day (completing the year)
      act(() => {
        useTimeStore.getState().advanceDays(1);
      });

      beavers = useBeaverStore.getState().beavers;
      expect(beavers[0].age).toBe(DAYS_IN_YEAR);
    });
  });

  describe('Arrival logic', () => {
    beforeEach(() => {
      useBerryStore.setState({ berries: 10 });
      vi.spyOn(Math, 'random');
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('should not add beavers if no lodges', () => {
      vi.mocked(Math.random).mockReturnValue(0); // Always succeed arrival check if it were called

      act(() => {
        useTimeStore.getState().tick();
      });

      expect(useBeaverStore.getState().beavers.length).toBe(0);
    });

    it('should add a beaver if there is space and random succeeds', () => {
      act(() => {
        useLodgeStore.setState({ lodges: 1 });
      });

      vi.mocked(Math.random).mockReturnValue(BEAVER_ARRIVAL_CHANCE_PER_TICK - Number.EPSILON); // Succeed

      act(() => {
        useTimeStore.getState().tick();
      });

      expect(useBeaverStore.getState().beavers.length).toBe(1);
      const [{ name }] = useBeaverStore.getState().beavers;
      expect(useLogStore.getState().logs[0]).toMatchObject({
        message: `${name} joined the colony. Population 1.`,
        event: { kind: 'arrival', name, population: 1 },
        tick: 1,
      });
    });

    it('uses a strict arrival threshold', () => {
      act(() => {
        useLodgeStore.setState({ lodges: 1 });
      });

      vi.mocked(Math.random).mockReturnValue(BEAVER_ARRIVAL_CHANCE_PER_TICK);

      act(() => {
        useTimeStore.getState().tick();
      });

      expect(useBeaverStore.getState().beavers).toHaveLength(0);
    });

    it('should not add a beaver if at capacity', () => {
      act(() => {
        useLodgeStore.setState({ lodges: 1 });
        useBeaverStore.getState().addBeavers(LODGE_CAPACITY);
        useBerryStore.getState().adjustBalance(100); // Prevent starvation in this test
      });

      vi.mocked(Math.random).mockReturnValue(0); // Always succeed arrival check

      act(() => {
        useTimeStore.getState().tick();
      });

      expect(useBeaverStore.getState().beavers.length).toBe(LODGE_CAPACITY);
    });
  });
});
