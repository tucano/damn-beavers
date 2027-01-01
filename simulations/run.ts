import { mkdirSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { openings, preparations, progression, survival } from './experiments.ts';
import { priceRatio, storageRules } from './model.ts';

const { positionals: [experiment], values } = parseArgs({
  allowPositionals: true,
  options: { runs: { type: 'string', default: '10000' }, seed: { type: 'string', default: '42' } },
});
const count = Number(values.runs);
const seed = Number(values.seed);
if (!Number.isSafeInteger(count) || count < 1 || !Number.isSafeInteger(seed) || seed < 0 ||
    seed + count > 2 ** 32 || !['all', 'progression', 'survival'].includes(experiment)) {
  throw new Error('Expected progression, survival or all and a positive --runs with seeds in the uint32 range.');
}
const out = 'simulation-results';
mkdirSync(out, { recursive: true });

type Row = Record<string, number | string>;
function csv(path: string, rows: Row[]) {
  // All strings are fixed strategy or mode identifiers.
  const columns = Object.keys(rows[0]);
  const lines = rows.map(row => columns.map(key => row[key]).join(','));
  writeFileSync(path, [columns.join(','), ...lines, ''].join('\n'));
}

function compare<T extends { strategy: string }>(
  name: string, plans: T[], simulate: (seed: number, limited: boolean, plan: T) => Row,
) {
  const rows: Row[] = [];
  const summary: Row[] = [];
  for (const [index, plan] of plans.entries()) {
    // All strategies see the same sequence of seeds. Both modes see every scenario.
    const n = Math.floor(count / plans.length) + Number(index < count % plans.length);
    if (!n) continue;
    for (const mode of ['current', 'storage']) {
      const group = Array.from({ length: n }, (_, i) => simulate(seed + i, mode === 'storage', plan));
      for (const row of group) rows.push(row);
      const result: Row = { strategy: plan.strategy, mode, runs: n };
      for (const key of Object.keys(group[0])) {
        if (key === 'seed' || typeof group[0][key] !== 'number') continue;
        const data = group.map(row => Number(row[key]));
        if (!data.every(Number.isFinite)) throw new Error('Non-finite metric ' + key);
        if (['firstLodge', 'secondLodge', 'fourthLodge', 'worker', 'workshop', 'survey', 'firstMill'].includes(key)) {
          const dates = data.filter(day => day > 0).sort((a, b) => a - b);
          result[key + 'N'] = dates.length;
          for (const p of [10, 50, 90]) result[key + 'P' + p] = dates[Math.ceil(dates.length * p / 100) - 1] ?? '';
        } else result[key] = Number((data.reduce((a, b) => a + b, 0) / n).toFixed(5));
      }
      summary.push(result);
    }
    console.log(name, plan.strategy, n, 'pairs complete');
  }
  csv(out + '/' + name + '.csv', rows);
  csv(out + '/' + name + '-summary.csv', summary);
  writeFileSync(out + '/' + name + '.json', JSON.stringify({ seed, count, storageRules, priceRatio, plans, summary }, null, 2));
  console.table(summary, ['strategy', 'mode', 'runs', ...(name === 'progression'
    ? ['firstLodgeP50', 'fourthLodgeP50', 'reachedFour', 'lostBerries', 'storageWood']
    : ['noDeaths', 'wiped', 'springHealth', 'recovered', 'cleanWinters'])]);
}
if (experiment !== 'survival') compare('progression', openings, progression);
if (experiment !== 'progression') compare('survival', preparations, survival);
console.log('CSV and JSON written to ' + out);
