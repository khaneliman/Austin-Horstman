# WebApp

Angular 22 front end for the portfolio, built and tested with [Bun](https://bun.sh/), Vitest, and Playwright.

## Development

```bash
bun install
bun run start:dev      # dev server on http://localhost:4200
bun run build:prod     # production build in dist/web-app
bun run build:analyze  # production build plus a bundle treemap in dist/web-app/stats.html
```

## Checks

```bash
bun run test           # Bun unit tests for helpers, data, and routes (*.test.ts)
bun run test:unit      # Angular TestBed component/service/directive specs via Vitest (*.spec.ts)
bun run typecheck      # tsc across tsconfig.app.json, tsconfig.test.json, and tsconfig.spec.json
bun run lint           # type-checked ESLint + angular-eslint
bun run format:check   # Prettier across TypeScript, templates, styles, configs, and scripts
bun run check          # lint, format check, Bun tests with coverage, and Vitest unit tests
```

See the [repository README](../README.md) for Docker and deployment.

## Orbit on /now

Orbit loads a [dated snapshot](src/app/now/data/merges.json) of
[merged public pull requests authored by khaneliman](https://github.com/search?q=is%3Apr+is%3Apublic+is%3Amerged+author%3Akhaneliman&type=pullrequests),
including personal repositories. It does not query GitHub in the browser. The
[metrics job](../.github/workflows/update-github-metrics.yml) counts four selected
repositories for other pages and does not refresh Orbit.

The merge archive at `/now#archive` searches the same snapshot. Its URL keeps the
search, repository, year, highlights filter and page, not the Orbit camera position.
Pull request numbers repeat across repositories. To link to one merge, combine an
exact `#number` search with the full repository name, for example
`/now?q=%234834&repo=Alexays%2FWaybar#archive`.

When refreshing the snapshot, sort repositories by merge count and list merges newest
first as `[repository index, PR number, UTC merge date, title]`. Update the snapshot date
with the rows. [Featured stories](src/app/now/data/orbit-stories.ts) and
[case study highlights](src/app/shared/data/selected-pull-requests.ts) use repository
names and PR numbers, not indices. Run `bun test src/app/now` to check the joins and dates.

## Production browser smoke checks

The Chromium suite serves the production build through the real `nginx.conf` and
`nginx-security-headers.conf`, not the Angular development server.

With Nix, enter `nix develop` at the repository root, then run:

```sh
cd WebApp
bun install --frozen-lockfile
bun run smoke:prod
```

The flake supplies nginx and the browsers matching the exact
`@playwright/test` `1.65.2` dependency. The runner uses the full Chromium channel
so both Nix browsers and Playwright's downloaded Chromium work. When updating
the runner, update the flake browser revision together.

Without Nix, install native nginx (on Ubuntu: `sudo apt-get install nginx`),
then run from `WebApp`:

```sh
bun install --frozen-lockfile
bun run smoke:install
bun run smoke:prod
```

`smoke:install` installs Chromium and its OS dependencies; it may require sudo.
CI can use the same commands with `CI=true`. Do not set
`PLAYWRIGHT_BROWSERS_PATH` to a Nix path on Ubuntu; let Playwright use its
normal downloaded browser cache. Docker is not required.

`bun run smoke` tests an already-built `dist/web-app/browser` directory.
`NGINX_BIN` optionally selects the native nginx executable and
`NGINX_MIME_TYPES` selects its `mime.types` file when automatic discovery
(`/etc/nginx` or the executable's sibling `conf` directory) does not apply.
`SMOKE_PORT` selects a free unprivileged port (default 4173). An existing server
on that port is not reused. The launcher changes only native filesystem/log
paths and the loopback listener in an ignored temporary configuration; it
retains production locations, caching, strict SHA-256 CSP, and security headers.
It removes its server scratch directory on shutdown. Failure traces remain under
`tmp/playwright-results` for `bunx playwright show-trace <trace.zip>`.

The `.pw.ts` suite is discovered only by Playwright, not by `bun test` or Vitest.
Desktop and mobile checks cover legacy routes, case-study navigation, menu
navigation, native `<dialog>` focus switching, persisted preferences, prepared
contact drafts, layout, uncaught exceptions, console/network errors, WCAG 2 A/AA
axe accessibility audits, and HTTP caching/security headers.
