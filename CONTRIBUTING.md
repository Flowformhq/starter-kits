# Contributing

Thanks for helping improve FlowForm. This repository holds the official starter kits (`react/`, `vue/`, `livewire/`). Keep changes to one kit per pull request unless a change is meant to apply to all of them.

## Workflow

1. Open or pick an issue first for anything larger than a typo, so the approach can be agreed before you write code.
2. Fork the repository and create a branch from `main`.
3. Make the change, then run the checks below.
4. Open a pull request against `main` describing what changed and how you tested it.

## Local checks

```bash
cd react   # or vue
npm ci
npm run lint && npm test && npm run build

cd livewire
composer install
vendor/bin/pest
```

CI runs the same checks for every kit (`.github/workflows/ci.yml`).

By participating you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md). Report security issues privately as described in [SECURITY.md](SECURITY.md).

The engine's [contributing guide](https://github.com/Flowformhq/flowform/blob/main/CONTRIBUTING.md) has more detail on project conventions.
