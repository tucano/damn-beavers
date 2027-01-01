import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { type GameConfig } from '../src/config/game.ts';
import { openings, preparations, progression, survival } from './experiments.ts';
import { type Group, type Row, compareGroups, summarize } from './metrics.ts';
import { type ReportSection, csv, htmlReport } from './report.ts';
import { baseline, selectScenarios } from './scenarios.ts';

export const experiments = ['progression', 'survival'] as const;
type Experiment = typeof experiments[number];
type RunOptions = {
  experiment: Experiment | 'all';
  names: string[];
  count: number;
  seed: number;
  out: string;
};

function gitCommit() {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: new URL('../', import.meta.url),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return null;
  }
}

function collect<T extends { strategy: string }>(
  plans: T[], simulate: (seed: number, limited: boolean, plan: T, config: GameConfig) => Row,
  seed: number, count: number, config: GameConfig,
) {
  const groups: Group[] = [];
  for (const [index, plan] of plans.entries()) {
    // Every scenario reuses the same seed allocation for each strategy and mode.
    const n = Math.floor(count / plans.length) + Number(index < count % plans.length);
    if (!n) continue;
    for (const mode of ['current', 'storage']) {
      const rows = Array.from({ length: n }, (_, i) => simulate(seed + i, mode === 'storage', plan, config));
      groups.push({ strategy: plan.strategy, mode, rows });
    }
  }
  return { groups, plans };
}

export function runSimulations({ experiment, names, count, seed, out }: RunOptions) {
  if (!Number.isSafeInteger(count) || count < 1 || !Number.isSafeInteger(seed) || seed < 0 ||
      seed + count > 2 ** 32) {
    throw new Error('Expected positive --runs and seeds in the uint32 range.');
  }
  const selected = selectScenarios(names);
  const commit = gitCommit();
  const references = new Map<Experiment, Map<string, Group>>();
  const sections: ReportSection[] = [];
  const json = (path: string, data: unknown) => writeFileSync(path, JSON.stringify(data, null, 2) + '\n');

  for (const scenario of selected) {
    const { name, config, overrides } = scenario;
    const folder = join(out, name);
    mkdirSync(folder, { recursive: true });
    const metadata = { scenario: name, seed, count, commit, overrides, config };
    for (const kind of experiments) {
      if (experiment !== 'all' && experiment !== kind) continue;
      const { groups, plans } = kind === 'progression'
        ? collect(openings, progression, seed, count, config)
        : collect(preparations, survival, seed, count, config);
      const summary = groups.map(summarize);
      const groupKey = (group: Group) => group.strategy + '/' + group.mode;
      const byStrategy = references.get(kind);
      const comparison = byStrategy ? groups.flatMap(group => {
        const base = byStrategy.get(groupKey(group));
        if (!base) throw new Error(`Missing baseline group for ${kind} ${groupKey(group)}`);
        return compareGroups(base, group).map(metric => ({
          experiment: kind, scenario: name, strategy: group.strategy, mode: group.mode, ...metric,
        }));
      }) : [];
      if (name === baseline) references.set(kind, new Map(groups.map(group => [groupKey(group), group])));
      writeFileSync(join(folder, kind + '.csv'), csv(groups.flatMap(group => group.rows)));
      writeFileSync(join(folder, kind + '-summary.csv'), csv(summary));
      json(join(folder, kind + '.json'), { ...metadata, plans, summary, comparison });
      sections.push({ experiment: kind, scenario: name, summary, comparison });
    }
    json(join(folder, 'config.json'), metadata);
  }
  const comparison = sections.flatMap(section => section.comparison);
  const comparisonColumns = [
    'experiment', 'scenario', 'strategy', 'mode', 'metric', 'pairs', 'baselineMean', 'scenarioMean', 'delta',
  ];
  writeFileSync(join(out, 'comparison.csv'), csv(comparison, comparisonColumns));
  writeFileSync(join(out, 'report.html'), htmlReport(sections, seed, count, commit));
}
