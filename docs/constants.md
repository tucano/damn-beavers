<!-- Generated from constants.md.in by npm run docs:build. Edit the template. -->

# Game constants

[Balance and simulations](balance.md) · [Source](../src/config/game.ts)

## Clock

| Constant | Value |
| --- | ---: |
| `TICKS_PER_DAY` | 10 |
| `GAME_DAY_MS` | 1,000 |

## Food and health

| Constant | Value |
| --- | ---: |
| `BERRY_CONSUMPTION_PER_DAY` | 9.5 |
| `BERRY_CONSUMPTION_PER_TICK` | 0.95 |
| `MAX_BEAVER_HEALTH` | 100 |
| `STARVATION_DAMAGE_PER_DAY` | 5 |
| `STARVATION_DAMAGE_PER_TICK` | 0.5 |
| `HEALTH_RECOVERY_PER_DAY` | 0.25 |
| `HEALTH_RECOVERY_PER_TICK` | 0.025 |
| `WORK_HEALTH_THRESHOLD` | 0.5 |
| `FIRST_WINTER_YIELD` | 0.5 |
| `WINTER_YIELD` | 0.25 |
| `SPRING_YIELD` | 1 |

## Seasons

| Constant | Value |
| --- | ---: |
| `WINTER_DAYS` | 100 |
| `SPRING_DAYS` | 100 |
| `SUMMER_DAYS` | 100 |
| `AUTUMN_DAYS` | 100 |
| `DAYS_IN_YEAR` | 400 |

## Offline progress and tick duration

| Constant | Value |
| --- | ---: |
| `OFFLINE_MIN_DAYS` | 10 |
| `OFFLINE_MAX_DAYS` | 400 |
| `GAME_TICK_TIME` | 100 |

## Berries and wood

| Constant | Value |
| --- | ---: |
| `BERRIES_PER_WOOD` | 100 |
| `WOOD_RESERVE_DAYS` | 10 |
| `BERRY_BUSH_BASE_COST` | 10 |
| `BERRY_BUSH_PRICE_RATIO` | 1.18 |
| `BERRY_BUSH_PRODUCTION_PER_DAY` | 6.3 |
| `BERRY_BUSH_PRODUCTION_PER_TICK` | 0.63 |

## Housing and workers

| Constant | Value |
| --- | ---: |
| `LODGE_BASE_COST_WOOD` | 50 |
| `LODGE_PRICE_RATIO` | 1.75 |
| `LODGE_CAPACITY` | 2 |
| `BEAVER_ARRIVAL_CHANCE_PER_DAY` | 0.161842586935 |
| `BEAVER_ARRIVAL_CHANCE_PER_TICK` | 0.0175 |
| `BEAVER_ARRIVAL_RATE` | 0.01 |
| `BEAVER_GROWTH_RATIO` | 0.75 |
| `WOOD_GNAWER_PRODUCTION_PER_DAY` | 0.18 |
| `WOOD_GNAWER_PRODUCTION_PER_TICK` | 0.018 |

Arrival chances are fractions between 0 and 1. `BEAVER_ARRIVAL_RATE` and `BEAVER_GROWTH_RATIO` are compatibility values for the previous split into a base rate and a multiplier.

## Mud and upgrades

| Constant | Value |
| --- | ---: |
| `MUD_PER_DAY` | 1.25 |
| `MUD_PER_TICK` | 0.125 |
| `MUD_DIGGER_WOOD_PER_DAY` | 0.1 |
| `MUD_DIGGER_WOOD_PER_TICK` | 0.01 |
| `BUSH_PROTECTION_BASE_DAYS` | 6 |
| `BUSH_PROTECTION_PRICE_RATIO` | 1.15 |
| `SAWMILL_LEVELS` | 3 |
| `SAWMILL_MULTIPLIER` | 1.5 |
| `SAWMILL_BASE_WOOD` | 25 |
| `SAWMILL_BASE_SCIENCE` | 10 |
| `SAWMILL_PRICE_RATIO` | 2 |
| `SAWMILL_MIN_LODGES` | 2 |
| `WORKSHOP_COST` | 25 |
| `WORKSHOP_MULTIPLIER` | 2 |

## Construction

| Constant | Game days |
| --- | ---: |
| `LODGE_BUILD_DAYS` | 3 |
| `WORKSHOP_BUILD_DAYS` | 2 |
| `SAWMILL_BUILD_DAYS` | 3 |
| `RIVERBANK_BUILD_DAYS` | 1 |
| `STORAGE_BUILD_DAYS` | 2 |

## Survey

| Constant | Value |
| --- | ---: |
| `SURVEY_WOOD` | 15 |
| `SURVEY_MUD` | 5 |
| `SURVEY_DAYS` | 20 |
| `SURVEY_WORK` | 200 |
| `SURVEY_FAILURE_CHANCE` | 0.2 |
| `SURVEY_INJURY_HEALTH` | 25 |

## Research and food storage

| Constant | Value |
| --- | ---: |
| `SCIENCE_PER_DAY` | 1.25 |
| `SCIENCE_PER_TICK` | 0.125 |
| `RESEARCH_COST` | 10 |
| `IRRIGATOR_BUSHES` | 3 |
| `IRRIGATION_PER_BUSH_PER_DAY` | 3.15 |
| `IRRIGATION_PER_BUSH` | 0.315 |
| `IRRIGATION_WOOD_PER_BUSH` | 2 |
| `IRRIGATION_MUD_PER_BUSH` | 1 |

## Storage buildings

| Constant | Value |
| --- | ---: |
| `BERRY_CAPACITY` | 1,000 |
| `WOOD_CAPACITY` | 100 |
| `MUD_CAPACITY` | 25 |
| `SCIENCE_CAPACITY` | 50 |
| `BERRY_STORE_WOOD` | 10 |
| `WOOD_PILE_WOOD` | 15 |
| `MUD_PIT_WOOD` | 10 |
| `LIBRARY_WOOD` | 25 |
| `STORAGE_PRICE_RATIO` | 1.5 |
