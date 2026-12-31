import { bench, describe } from 'vitest';
import { useBeaverStore } from './useBeaverStore';
import { useBerryFieldStore } from './useBerryFieldStore';
import { useTimeStore } from './useTimeStore';

for (const population of [4, 100]) {
  describe(`${population} residents with enough food`, () => {
    for (const days of [100, 400, 4000]) {
      bench(`${days} days`, () => useTimeStore.getState().increaseDays(days), {
        setup() {
          useBeaverStore.getState().reset();
          useBeaverStore.getState().addBeavers(population);
          useBeaverStore.getState().assignJob('woodGnawer', population);
          useBerryFieldStore.setState({ berryFields: population * 3 });
        },
        time: 250,
        warmupTime: 50,
      });
    }
  });
}
