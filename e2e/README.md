# Browser journeys

Install Google Chrome and run `npm ci` at the repository root. Leave port 4173 free. Playwright builds the game and launches a private Vite preview at http://localhost:4173/damn-beavers/. The development server can keep running on port 5173.

| Command | Scope |
| --- | --- |
| `npm run test:e2e` | All [player journeys](../docs/journeys/README.md) |
| `npm run test:e2e:smoke` | J01, J02, J03 and J05 |
| `npm run test:e2e -- --grep J04` | Full winter only |
| `npm run test:e2e:headed` | Watch Chrome |
| `npm run test:e2e:ui` | Explore in Playwright UI |
| `npm run test:e2e:report` | Open the last HTML report, including traces and screenshots for failures |

## Adding a journey

1. Document the starting colony, actions, expected outcomes and playtest question under `docs/journeys/`. Link the spec and include the journey ID in its title.
2. Import `test` and `expect` from [the game fixture](fixtures/game.fixture.ts). Each test gets an isolated context. Omit `test.use` for a fresh colony or supply a starting snapshot with `test.use({ colony: { fields: 6, lodges: 1 } })`. Reload reads the actual game save.
3. Use player controls and check visible outcomes. The browser clock starts frozen while the game is running. Use `game.advanceDays(1)` to run ten ticks, or to check that Pause prevents them. J03 controls random rolls inside its page to make the arrival reproducible.
4. Keep detailed simulation equivalence tests in Vitest. The [standalone browser checks](../DEV.md#browser-regression-checks) still cover additional scenarios.
