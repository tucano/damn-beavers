# Browser tests

Install Google Chrome and run `npm ci` at the repository root. Leave port 4173 free. Playwright builds the game and launches a private Vite preview at http://localhost:4173/damn-beavers/. Playwright also starts the development server on port 5173 or reuses it if already running. Check that any existing server serves this checkout.

Each test gets a fresh browser context, including tests that fill local storage or open multiple tabs.

Run `npm run test:e2e -- --list` to see the individual cases without launching Chrome.

| Command | Scope |
| --- | --- |
| `npm run test:e2e` | Both projects |
| `npm run test:e2e -- --project=production` | Player journeys, economy and shared regressions |
| `npm run test:e2e -- --project=development` | Debug Panel and shared regressions |
| `npm run test:e2e -- tests/e2e/regression/storage.spec.ts` | Resource limits, upgrades, withdrawals and persistence |
| `npm run test:e2e -- tests/e2e/regression/saves.spec.ts` | Tab ownership, damaged records, quota and storage permissions in both builds |
| `npm run test:e2e -- tests/e2e/economy` | Production opening strategies, planting versus protection and winter survival |
| `npm run test:e2e -- tests/e2e/regression/projects.spec.ts tests/e2e/regression/engineering.spec.ts tests/e2e/regression/hunger.spec.ts` | Workshop, mud, research, food and recovery in both builds |
| `npm run test:e2e:smoke` | J01, J02, J03 and J05 |
| `npm run test:e2e -- --grep J04` | Full winter only |
| `npm run test:e2e:headed` | Watch Chrome |
| `npm run test:e2e:ui` | Explore in Playwright UI |
| `npm run test:e2e:report` | Open the last HTML report, including traces and screenshots for failures |

The [Village Actions test](../tests/e2e/regression/village-actions.spec.ts) attaches its screenshot to the HTML report.

The [economy scenarios](../tests/e2e/economy/progression.spec.ts) fix arrival times and check the [current baseline](balance.md). J04 starts with residents and tests a successful winter. The six-field expansion scenario checks that all four original residents die without intervention. Neither scenario measures how often players make those decisions. Use the [manual comparison](journeys/README.md#second-winter-playtest) for that question.

## Adding a journey

1. Document the starting colony, actions, expected outcomes and playtest question in the [player journey guide](journeys/README.md). Link the spec and include the journey ID in its title.
2. Import `test` and `expect` from [the game fixture](../tests/e2e/fixtures/game.fixture.ts). Omit `test.use` for a fresh colony or supply a starting snapshot with `test.use({ colony: { fields: 6, lodges: 1 } })`. Reload reads the actual game save.
3. Use player controls and check visible outcomes. The browser clock starts frozen while the game is running. Use `game.advanceDays(1)` to run ten ticks, or to check that Pause prevents them. J03 controls random rolls inside its page to make the arrival reproducible.
4. Keep detailed simulation equivalence tests in Vitest.
