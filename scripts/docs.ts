import { readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { DEBUG_BERRIES, DEBUG_SPEED, DEBUG_WOOD, MAX_LOG_ENTRIES, SAVE_DELAY_MS } from '../src/config/runtime.ts';
import { DEFAULT_GAME_CONFIG as game } from '../src/config/game.ts';
import { berryDemandPerTick, berryHarvestPerTick } from '../src/utils/food.ts';
import { lodgeCost } from '../src/utils/buildingCosts.ts';
import { storageCapacity, storageCost } from '../src/utils/storage.ts';

const secondsPerDay = game.GAME_DAY_MS / 1000;
const lodgeDemand = berryDemandPerTick(game.LODGE_CAPACITY);
const springEnd = game.WINTER_DAYS + game.SPRING_DAYS;

// The second-winter example in tests/e2e/economy/second-winter.spec.ts.
const meals = 8 * game.BERRY_CONSUMPTION_PER_DAY;
const harvest = berryHarvestPerTick({ berryBushes: 20, protectedBushes: 0 }, game.DAYS_IN_YEAR) * game.TICKS_PER_DAY;

const values: Record<string, number> = {
  ...game,
  DEBUG_BERRIES, DEBUG_SPEED, DEBUG_WOOD, MAX_LOG_ENTRIES, SAVE_DELAY_MS,
  SECONDS_PER_DAY: secondsPerDay,
  OFFLINE_MIN_SECONDS: game.OFFLINE_MIN_DAYS * secondsPerDay,
  SPRING_END: springEnd,
  SUMMER_END: springEnd + game.SUMMER_DAYS,
  SECOND_WINTER_END: game.DAYS_IN_YEAR + game.WINTER_DAYS,
  LODGE_DAILY_FOOD: game.LODGE_CAPACITY * game.BERRY_CONSUMPTION_PER_DAY,
  FIRST_WINTER_BUSHES: Math.ceil(lodgeDemand / berryHarvestPerTick({ berryBushes: 1, protectedBushes: 0 }, 0)),
  WINTER_BUSHES: Math.ceil(lodgeDemand / berryHarvestPerTick({ berryBushes: 1, protectedBushes: 0 }, game.DAYS_IN_YEAR)),
  PROTECTED_BUSHES: Math.ceil(lodgeDemand / berryHarvestPerTick({ berryBushes: 1, protectedBushes: 1 }, 0)),
  THIRD_LODGE_COST: lodgeCost(2),
  ELEVEN_PILES_CAPACITY: storageCapacity('wood', 11),
  TWELFTH_PILE_COST: storageCost('wood', 11),
  SEVENTH_LODGE_COST: lodgeCost(6),
  EXAMPLE_MEALS: meals,
  EXAMPLE_HARVEST: harvest,
  EXAMPLE_SHORTFALL: Math.max(0, meals - harvest) * game.WINTER_DAYS,
};

const check = process.argv.includes('--check');
const format = new Intl.NumberFormat('en-US', { maximumFractionDigits: 12 });
for (const file of ['README.md', 'ROADMAP.md', 'docs/balance.md', 'docs/development.md', 'docs/constants.md']) {
  const template = file + '.in';
  const source = readFileSync(template, 'utf8');
  if (file === 'docs/constants.md') {
    const missing = Object.keys(game).filter(key => !source.includes(`{{ ${key} }}`));
    if (missing.length) throw new Error(`Add ${missing.join(', ')} to ${template}`);
  }
  const body = source.replace(/{{(.*?)}}/g, (_, token: string) => {
    const key = token.trim();
    if (!Object.hasOwn(values, key) || !Number.isFinite(values[key])) {
      throw new Error(`${template} contains an unknown or invalid value ${key}`);
    }
    return format.format(values[key]);
  });
  if (body.includes('{{') || body.includes('}}')) throw new Error(`Malformed placeholder in ${template}`);
  const output = `<!-- Generated from ${basename(template)} by npm run docs:build. Edit the template. -->\n\n${body}`;
  if (check) {
    if (readFileSync(file, 'utf8') !== output) {
      console.error(`${file} is outdated. Run npm run docs:build.`);
      process.exitCode = 1;
    }
  } else {
    writeFileSync(file, output);
  }
}
