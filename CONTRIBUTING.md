# Contributing to Knowledge Core

Bug reports, ideas and pull requests are welcome. Please be respectful and constructive.

## Reporting a problem or an idea

Check the [existing issues](https://github.com/casoon/knowledge-core/issues) first, then open a new one.

- **Bug:** steps to reproduce, what you expected, what happened, and your operating system and Node.js version.
- **Idea:** what you want to achieve and why it helps.
- **Question:** an issue is fine for that too.

## Pull requests

Fork the repository, then:

```bash
git clone https://github.com/<your-username>/knowledge-core.git
cd knowledge-core
pnpm install
git checkout -b fix/my-change
```

Before you open the pull request:

```bash
pnpm check        # Biome: lint and format
pnpm type-check
pnpm test         # unit tests
pnpm build
pnpm test:e2e     # browser tests against the built sites
```

`pnpm test:e2e` needs a browser once: `pnpm exec playwright install chromium`.

- Say what changes and why. Add screenshots if the interface changes.
- Add unit tests for new logic, and a browser test in `e2e/` for new interaction.
- Update `docs/` if usage changes, and add an entry under `## [Unreleased]` in `CHANGELOG.md` for anything users notice.
- Prefix commit messages with the kind of change: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.

## Conventions

- The interface, content and documentation are in English.
- Shared components belong in `packages/ui/src/components/` and are exported from `packages/ui/src/index.ts`.
- Use the colours and sizes from `packages/styles`, so that dark mode works without extra code.
- Apps import from `packages/`, never from each other.

The [project structure](https://casoon.github.io/knowledge-core/docs/getting-started/project-structure/) shows where things are.

## License

Your contributions are published under the [MIT License](LICENSE).
