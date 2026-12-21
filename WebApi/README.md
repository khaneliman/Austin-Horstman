# WebApi (.NET 10 Demo)

![Badge for GitHub repo top language](https://img.shields.io/github/languages/top/khaneliman/austin-horstman?style=flat&logo=appveyor)
![Badge for GitHub last commit](https://img.shields.io/github/last-commit/khaneliman/austin-horstman?style=flat&logo=appveyor)

[![Docker WebApi](https://github.com/khaneliman/austin-horstman/actions/workflows/docker-webapi.yml/badge.svg)](https://github.com/khaneliman/austin-horstman/actions/workflows/docker-webapi.yml)
[![.NET WebApi Build](https://github.com/khaneliman/austin-horstman/actions/workflows/dotnet-webapi.yml/badge.svg)](https://github.com/khaneliman/austin-horstman/actions/workflows/dotnet-webapi.yml)

## Demo status

WebApi is an optional .NET 10 Minimal API weather forecast demo, not a backend dependency of the portfolio. Production Compose runs only WebApp by default. From the repository root, opt in with `docker compose --profile demo up --build --detach`. The demo remains on the internal network with no host API port.

## Endpoints

- `GET /WeatherForecast`: Returns five dated forecasts backed by an injectable `TimeProvider` and an immutable `DateOnly` record.
- `GET /health`: ASP.NET Core health check endpoint returning `Healthy` (also probed via `dotnet WebApi.dll --healthcheck` inside read-only containers).
- `GET /openapi/v1.json`: Built-in `Microsoft.AspNetCore.OpenApi` document, mapped in Development only.

## Installation

Install the .NET 10 SDK matching `global.json` (`10.0.400` with `latestFeature` roll-forward), or enter `nix develop` from the repository root.

If this is your first time running HTTPS locally, trust the local development certificate:

```bash
dotnet dev-certs https --trust
```

## Usage

```bash
cd WebApi
dotnet watch run --project WebApi.csproj
```

## Contributing

- Create feature branches and submit a PR into `main`.

## Tests

Run inside `WebApi` so `global.json` selects the SDK:

```bash
cd WebApi
dotnet restore WebApi.slnx --locked-mode
dotnet build WebApi.slnx --configuration Release --no-restore
dotnet test WebApi.slnx --configuration Release --no-build
```

`WebApi.Tests` runs xUnit integration tests via `WebApplicationFactory<Program>` against both Production and Development host configurations. `Directory.Build.props` enables `latest-recommended` analyzers, code-style checks, and `TreatWarningsAsErrors`.

## License

[GNU AGPLv3](https://www.gnu.org/licenses/agpl-3.0.en.html)
