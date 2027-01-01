import { bench, describe } from 'vitest';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryFieldStore } from '@/store/berryFieldStore';
import { useTimeStore } from '@/store/timeStore';

for (const population of [4, 100]) {
  describe(`${population} residents with enough food`, () => {
    for (const days of [100, 400, 4000]) {
      bench(`${days} days`, () => useTimeStore.getState().advanceDays(days), {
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
