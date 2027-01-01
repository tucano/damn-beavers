import { createGameConfig, type GameSettings } from '../src/config/game.ts';

const scenarios = {
  baseline: {},
  harshWinter: { WINTER_YIELD: 0.20 },
  mildWinter: { WINTER_YIELD: 0.35 },
  cheaperHousing: { LODGE_PRICE_RATIO: 1.6 },
  expensiveStorage: { STORAGE_PRICE_RATIO: 1.75 },
  longerWinter: { WINTER_DAYS: 125 },
} satisfies Record<string, Partial<GameSettings>>;

export const scenarioNames = Object.keys(scenarios);
export const baseline = 'baseline';

export function selectScenarios(names: string[]) {
  for (const name of names) {
    if (name !== 'all' && !Object.hasOwn(scenarios, name)) {
      throw new Error(`Unknown scenario "${name}". Choose ${scenarioNames.join(', ')} or all.`);
    }
  }
  const selected = names.includes('all') ? scenarioNames : [baseline, ...names];
  return [...new Set(selected)].map(name => {
    const overrides = scenarios[name as keyof typeof scenarios];
    return { name, overrides, config: createGameConfig(overrides) };
  });
}
