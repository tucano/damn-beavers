import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { DEFAULT_GAME_CONFIG } from '../../src/config/game.ts';
import { compareGroups } from '../../simulations/metrics.ts';
import { scenarioNames, selectScenarios } from '../../simulations/scenarios.ts';

const entry = join(process.cwd(), 'simulations/run.ts');

it('selects all named configs once and keeps baseline first', () => {
  expect(selectScenarios(['longerWinter', 'baseline', 'longerWinter']).map(config => config.name))
    .toEqual(['baseline', 'longerWinter']);
  expect(selectScenarios(['all']).map(config => config.name)).toEqual(scenarioNames);
  expect(selectScenarios(['longerWinter'])[1].config.DAYS_IN_YEAR)
    .toBe(DEFAULT_GAME_CONFIG.DAYS_IN_YEAR - DEFAULT_GAME_CONFIG.WINTER_DAYS + 125);
});

it('matches rows by seed and treats unreached milestones separately', () => {
  const identity = { strategy: 'farm', mode: 'storage' };
  const metrics = compareGroups(
    { ...identity, rows: [
      { seed: 1, firstLodge: 5, fourthLodge: 0 },
      { seed: 2, firstLodge: 0, fourthLodge: 0 },
      { seed: 3, firstLodge: 12, fourthLodge: 0 },
    ] },
    { ...identity, rows: [
      { seed: 3, firstLodge: 14, fourthLodge: 3 },
      { seed: 1, firstLodge: 3, fourthLodge: 0 },
      { seed: 2, firstLodge: 10, fourthLodge: 0 },
    ] },
  );
  expect(metrics).toContainEqual({ metric: 'firstLodge', pairs: 2, baselineMean: 8.5, scenarioMean: 8.5, delta: 0 });
  expect(metrics).toContainEqual({ metric: 'firstLodgeReached', pairs: 3, baselineMean: 0.66667, scenarioMean: 1, delta: 0.33333 });
  expect(metrics).toContainEqual({ metric: 'fourthLodge', pairs: 0, baselineMean: '', scenarioMean: '', delta: '' });
});

it('writes matched CSV, configuration JSON and a local HTML report through the CLI', () => {
  const directory = mkdtempSync(join(tmpdir(), 'beavers-reports-'));
  const read = (file: string) => readFileSync(join(directory, 'simulation-results', file), 'utf8');
  const run = (...args: string[]) => execFileSync(process.execPath, [entry, ...args], { cwd: directory });
  try {
    run('all', '--scenario', 'harshWinter', '--scenario', 'longerWinter', '--runs', '7', '--seed', '18');
    const config = JSON.parse(read('baseline/config.json'));
    expect(config).toMatchObject({ scenario: 'baseline', seed: 18, count: 7, config: DEFAULT_GAME_CONFIG });
    expect(JSON.parse(read('longerWinter/progression.json'))).toMatchObject({
      scenario: 'longerWinter', seed: 18, count: 7, overrides: { WINTER_DAYS: 125 },
      config: { WINTER_DAYS: 125 },
    });
    for (const experiment of ['progression', 'survival']) {
      const pairs = (scenario: string) => {
        const [header, ...rows] = read(`${scenario}/${experiment}.csv`).trim().split('\n').map(line => line.split(','));
        return rows.map(row => ['strategy', 'mode', 'seed'].map(key => row[header.indexOf(key)]));
      };
      expect(pairs('harshWinter')).toEqual(pairs('baseline'));
      expect(pairs('longerWinter')).toEqual(pairs('baseline'));
      expect(pairs('baseline')).toHaveLength(14);
    }
    expect(read('comparison.csv')).toContain('survival,harshWinter,unprepared,storage,winterDeaths,2,');
    const report = new DOMParser().parseFromString(read('report.html'), 'text/html');
    expect(report.querySelectorAll('section')).toHaveLength(6);
    expect(report.querySelectorAll('details')).toHaveLength(4);
    expect(report.querySelector('a[href="longerWinter/survival.json"]')).toBeTruthy();
    expect(report.querySelector('a[href="comparison.csv"]')).toBeTruthy();

    run('progression', '--runs', '1');
    expect(read('comparison.csv').trim().split('\n')).toHaveLength(1);
    expect(read('report.html')).not.toContain('harshWinter');
    expect(JSON.parse(read('baseline/progression.json')).config).toEqual(DEFAULT_GAME_CONFIG);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

it('rejects unknown scenarios before writing reports', () => {
  const directory = mkdtempSync(join(tmpdir(), 'beavers-invalid-scenario-'));
  try {
    const result = spawnSync(process.execPath, [entry, 'all', '--scenario', '../unknown'], { cwd: directory, encoding: 'utf8' });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Unknown scenario "../unknown"');
    expect(existsSync(join(directory, 'simulation-results'))).toBe(false);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
