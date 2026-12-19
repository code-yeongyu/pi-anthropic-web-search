# pi-anthropic-web-search

Anthropic native web search extension for the pi coding agent.

## Commands

- `bun install` - install dependencies (preferred for development)
- `npm ci` - install from `package-lock.json` (npm consumer / CI smoke)
- `bun run test` / `npm test` - run Vitest
- `bun run typecheck` - run tsc with strict TypeScript settings
- `bun run check` - run typecheck, Bun lint/fmt, and lint policy fixtures

## Conventions

- TypeScript is strict, ESM, and uses `.js` import suffixes.
- Keep extension behavior in `src/index.ts` unless the file grows enough to justify a focused helper module.
- Tests use vitest and fake only the ExtensionAPI methods exercised by this extension.
- Do not use `any`, `@ts-ignore`, `@ts-expect-error`, or non-essential type assertions.
