# Contributing to Synapse

Thanks for your interest in contributing to Synapse! This document covers the basics.

## Development Setup

```bash
git clone https://github.com/NimbleBrainInc/synapse.git
cd synapse
npm install
npm run build
npm test
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run build` | Build with tsup (ESM + CJS + IIFE) |
| `npm test` | Run tests with vitest |
| `npm run test:watch` | Run tests in watch mode |
| `npm run typecheck` | Type-check with tsc |
| `npm run lint` | Lint with Biome |
| `npm run lint:fix` | Auto-fix lint + formatting issues |
| `npm run ci` | Full CI pipeline: lint, typecheck, build, test |

## Pull Requests

1. Fork the repo and create a feature branch from `main`
2. Make your changes
3. Run `npm run ci` to verify everything passes
4. Open a PR with a clear description of what changed and why

## Code Style

- TypeScript strict mode
- [Biome](https://biomejs.dev/) for linting and formatting (run `npm run lint:fix` before committing)
- No default exports
- Tests live in `src/__tests__/` mirroring the source structure

## Reporting Issues

Use [GitHub Issues](https://github.com/NimbleBrainInc/synapse/issues). Say what you expected, what
happened, how to reproduce it, and which version of `@nimblebrain/synapse` you use.

Do not open an issue for a security vulnerability. Email security@nimblebrain.ai instead.

### How we prioritize

A new issue starts with the `needs-triage` label. A maintainer reads it, then either accepts it
and gives it a priority, or closes it and says why. If we close yours and you disagree, reply on
the issue with who is affected and we will look again.

Priority says when we plan to do the work. It is the **Priority** field on the issue:

| Priority | When we do it | Typical reason |
|---|---|---|
| `P0` | Now, before anything else | Harm is happening: an outage, or data being lost or leaked |
| `P1` | Next, before planned work | Someone is blocked with no workaround, or data or security is exposed |
| `P2` | In its turn | There is a workaround, or it is ordinary planned work |
| `P3` | When there is room | Worth doing, and nobody is hurt by waiting |

Maintainers set the priority. You can help by saying who is affected, how often it happens, and
whether you found a workaround. A priority is not a promise of a date, and a `P3` is a good one to
pick up yourself: comment on the issue first so we can tell you if someone has started.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
