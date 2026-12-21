# Austin Horstman Portfolio

![Badge for GitHub repo top language](https://img.shields.io/github/languages/top/khaneliman/austin-horstman?style=flat&logo=appveyor)
![Badge for GitHub last commit](https://img.shields.io/github/last-commit/khaneliman/austin-horstman?style=flat&logo=appveyor)

[![Docker WebApp](https://github.com/khaneliman/austin-horstman/actions/workflows/docker-webapp.yml/badge.svg)](https://github.com/khaneliman/austin-horstman/actions/workflows/docker-webapp.yml)
[![Docker WebApi](https://github.com/khaneliman/austin-horstman/actions/workflows/docker-webapi.yml/badge.svg)](https://github.com/khaneliman/austin-horstman/actions/workflows/docker-webapi.yml)
[![Angular WebApp Build](https://github.com/khaneliman/austin-horstman/actions/workflows/angular-webapp.yml/badge.svg)](https://github.com/khaneliman/austin-horstman/actions/workflows/angular-webapp.yml)
[![.NET WebApi Build](https://github.com/khaneliman/austin-horstman/actions/workflows/dotnet-webapi.yml/badge.svg)](https://github.com/khaneliman/austin-horstman/actions/workflows/dotnet-webapi.yml)

## Description

Personal portfolio website showcasing professional experience, projects, open-source contributions, and skills. Built with Angular 22 (standalone, zoneless, signals) and powered by Bun, paired with an optional .NET 10 Minimal API demo.

## Table of Contents

- [Installation](#installation)
- [Usage](#usage)
- [Docker Deployment](#docker-deployment)
- [Contributing](#contributing)
- [Tests](#tests)
- [License](#license)

## Installation

### Prerequisites

- **Bun**: Install [Bun](https://bun.sh/) runtime and package manager
- **.NET 10 SDK** (demo only): Matches `WebApi/global.json` (`10.0.400` with `latestFeature` roll-forward)
- **Docker** (optional): For containerized deployment
- **Nix** (optional): Run `nix develop` for a complete dev shell with Bun, .NET 10, Nginx, Playwright, and Docker Compose

### Frontend Setup (Angular WebApp)

```bash
cd WebApp
bun install                # Install dependencies and activate Husky hooks
bun run start:dev          # Start development server
```

### Optional demo setup (.NET WebApi)

If this is your first time with dotnet development locally, trust the local HTTPS development certificate:

```bash
dotnet dev-certs https --trust
```

## Usage

### Frontend Development

```bash
cd WebApp
bun run start:dev          # Development server with hot reload
bun run build:dev          # Development build
bun run watch              # Watch mode development
```

### Optional demo development

```bash
cd WebApi
dotnet watch run --project WebApi.csproj
```

### Production Build

```bash
cd WebApp
bun run build:prod         # Production build
bun run docker:build       # Docker production build
```

## Docker Deployment

Production Compose uses the hardened Nginx image and binds WebApp to `127.0.0.1:8080`:

```bash
docker compose up --build --detach
```

The default stack runs only the frontend. WebApi is a .NET 10 Minimal API demo, not a portfolio dependency. Opt in explicitly:

```bash
docker compose --profile demo up --build --detach
```

The demo API is available only on the internal Docker network. Compose publishes no WebApi host port.

Use the explicit development configuration when you need the development servers:

```bash
docker compose -f docker-compose.development.yml up --build
```

Read the [homelab deployment controls](docs/homelab-deployment.md) before configuring the Unraid template or reverse proxy.

## Contributing

- Create feature branches and submit a PR into `main`.

## Tests

### Frontend Tests (Bun, Vitest, and Playwright)

```bash
cd WebApp
bun run test               # Bun unit tests for helpers, data, and routes (*.test.ts)
bun run test:coverage      # Bun tests with coverage report
bun run test:unit          # Angular TestBed component/service/directive tests via Vitest (*.spec.ts)
bun run smoke:prod         # Production Nginx + Playwright desktop/mobile smoke and axe checks
```

### Optional demo tests (.NET xUnit)

Run inside `WebApi` so `global.json` selects the SDK:

```bash
cd WebApi
dotnet restore WebApi.slnx --locked-mode
dotnet build WebApi.slnx --configuration Release --no-restore
dotnet test WebApi.slnx --configuration Release --no-build
```

`WebApi.Tests` uses `WebApplicationFactory<Program>` to verify `/WeatherForecast`, `/health`, and Development-only `/openapi/v1.json` exposure.

### Quality Assurance

```bash
cd WebApp
bun run check              # Full check: lint + format:check + Bun tests + Vitest unit tests
bun run lint               # Type-checked ESLint + angular-eslint
bun run format             # Format all WebApp files with Prettier
bun run typecheck          # Type-check tsconfig.app.json, tsconfig.test.json, and tsconfig.spec.json
```

## License

[GNU AGPLv3](https://www.gnu.org/licenses/agpl-3.0.en.html)

---

## Questions?

<img src="https://avatars.githubusercontent.com/u/1778670?v=4" alt="khaneliman" width="40%" />

GitHub: [@khaneliman](https://github.com/khaneliman)
