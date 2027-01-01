# Building and deploying Damn Beavers

## Local production preview

Use Node.js 24 and npm in a checkout of this repository. For the development server and regression tests, see [development guide](development.md).

```bash
npm ci
npm run build
npm run preview
```

Open [the preview](http://localhost:4173/damn-beavers/) or the URL printed by Vite. Verify that the Debug Panel is absent. Rebuild after source changes because the preview serves the generated `dist/` directory.

## GitHub Pages

The [deployment workflow](../.github/workflows/deploy.yml) is already checked in. The [Vite base path](../vite.config.ts) matches the [published game](https://tucano.github.io/damn-beavers/).

| Event | Workflow behavior |
| --- | --- |
| Pull request targeting `main` | Install locked dependencies, lint, run Vitest, build once and smoke-test that build in Chrome. |
| Push to `main` | Run the same checks, then publish the built `dist/` to `gh-pages` with the workflow token. |
| Push to `devel` | No direct deployment. An open pull request targeting `main` can still trigger checks. |

The smoke tests use Google Chrome on the Ubuntu runner. A failing check blocks deployment. Download the Playwright report from the failed run within seven days when available.

The smoke suite skips the [economy scenarios](browser-tests.md) and full winter journey. Run those separately when reviewing gameplay changes. Keep proposed values on the roadmap until the corresponding rules ship.

Configure Pages to serve the root of `gh-pages`. Treat that branch as generated output. Edit source on a development branch. After a release, check the workflow result and open the published game to verify that scripts, styles and the logo load under `/damn-beavers/`.

## Build and publish commands

The workflow uses `npm --ignore-scripts run deploy` in the publish step to skip the `predeploy` lifecycle hook and reuse the build from the preceding step. The explicit deploy command still runs.

For a local check of the command without publishing, run `npm --ignore-scripts run deploy -- --help`. It should print the gh-pages options without starting another Vite build.

A manual `npm run deploy` builds via `predeploy` and publishes to the configured remote. It changes the live site and requires repository write access. Normal releases use the workflow.
