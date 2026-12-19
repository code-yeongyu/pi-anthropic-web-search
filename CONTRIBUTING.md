# Contributing to pi-anthropic-web-search

Keep changes small, targeted, and tested.

Before opening a PR:

```bash
bun install --frozen-lockfile
bun run check
bun run test
npm pack --dry-run
```

Use Bun 1.5.0's built-in `bun lint` and `bun fmt` via `bun run lint` or `bun run lint:fix`.
The `.oxlintrc.json` and `.oxfmtrc.json` files are configuration, not separate tool dependencies.
`bun run test:lint` checks the policy with in-memory fixtures, including the original four errors
(explicit `any`, non-null assertions, value imports used only as types, and unmodified `let`)
and four exceptions (bare Node imports, literal bracket keys, control characters in regexes, and empty interfaces).

npm consumers can use the lockfile smoke instead:

```bash
npm ci
npm test
```

If behavior changes, update `README.md`, `CHANGELOG.md`, and tests.

Tests follow `#given X #when Y #then Z` naming with `// given / // when / // then` body comments.

Do not use `any`, `@ts-ignore`, or `@ts-expect-error`. Validate and narrow unknown data at boundaries.
