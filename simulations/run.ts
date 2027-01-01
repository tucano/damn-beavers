import { parseArgs } from 'node:util';
import { runSimulations } from './runner.ts';

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    runs: { type: 'string', default: '10000' },
    seed: { type: 'string', default: '42' },
    scenario: { type: 'string', multiple: true },
  },
});
const [experiment] = positionals;
if (positionals.length !== 1 || (experiment !== 'all' && experiment !== 'progression' && experiment !== 'survival')) {
  throw new Error('Expected progression, survival or all.');
}
const out = 'simulation-results';
runSimulations({ experiment, names: values.scenario ?? [], count: Number(values.runs), seed: values.seed.trim() === '' ? NaN : Number(values.seed), out });
console.log('Simulation results written to ' + out + '/report.html');
