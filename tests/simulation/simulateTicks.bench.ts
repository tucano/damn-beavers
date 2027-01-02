import { bench, describe } from 'vitest';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryBushStore } from '@/store/berryBushStore';
import { useTimeStore } from '@/store/timeStore';

for (const population of [4, 100]) {
  describe(`${population} residents with enough food`, () => {
    for (const days of [100, 400, 4000]) {
      bench(`${days} days`, () => useTimeStore.getState().advanceDays(days), {
        setup() {
          useBeaverStore.getState().reset();
          useBeaverStore.getState().addBeavers(population);
          useBeaverStore.getState().assignJob('woodGnawer', population);
          useBerryBushStore.setState({ berryBushes: population * 3 });
        },
        time: 250,
        warmupTime: 50,
      });
    }
  });
}
