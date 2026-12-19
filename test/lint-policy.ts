import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

// Run only in the Bun development check. The npm consumer suite needs Node alone.
function run(args: string[], input: string, status: number): string {
	const result = spawnSync(process.execPath, args, { input, encoding: "utf8" });
	if (result.error) throw result.error;
	assert.equal(result.status, status, `${input}\n${result.stdout}\n${result.stderr}`);
	return result.stdout;
}

const lint = [
	"lint",
	"--no-script",
	"--deny-warnings",
	"--format=unix",
	"--stdin",
	"--stdin-filename=test/probe.test.ts",
];
const rejected = [
	// The four explicit errors in the original Biome config.
	["typescript(no-explicit-any)", "export type Value = any;"],
	["typescript(no-non-null-assertion)", "export const force = (s?: string) => s!;"],
	["typescript(consistent-type-imports)", 'import { Stats } from "node:fs"; export type Info = Stats;'],
	["eslint(prefer-const)", "export let count = 1;"],
	// Recommended checks outside Bun's correctness category, plus type and test safeguards.
	["eslint(eqeqeq)", "export const zero = (n: number) => n == 0;"],
	["eslint(no-var)", "export var count = 1;"],
	["eslint(no-self-compare)", "export const equal = (n: number) => n === n;"],
	["eslint(no-restricted-syntax)", "let n = 1; console.log(n = 2);"],
	["eslint(no-prototype-builtins)", 'export const has = (obj: object) => obj.hasOwnProperty("x");'],
	["eslint(no-unused-vars)", 'import { readFile } from "node:fs";'],
	["eslint(no-dupe-keys)", "export const obj = { key: 1, key: 2 };"],
	["eslint(no-debugger)", "debugger;"],
	["eslint(no-array-constructor)", "export const list = new Array(1, 2);"],
	["eslint(default-param-last)", "export function add(x = 1, y: number) { return x + y; }"],
	["unicorn(no-array-for-each)", "[1].forEach((n) => console.log(n));"],
	["typescript(consistent-type-exports)", "type Key = string; export { Key };"],
	["typescript(no-unnecessary-type-assertion)", "export const id = (s: string) => s as string;"],
	["typescript(ban-ts-comment)", "// @ts-ignore\nexport const n = 1;"],
	["typescript(ban-ts-comment)", "// @ts-expect-error: with a reason\nexport const n = 1;"],
	["vitest(no-focused-tests)", 'import { it } from "vitest"; it.only("focused", () => {});'],
	["vitest(no-disabled-tests)", 'import { it } from "vitest"; it.skip("skipped", () => {});'],
] as const;

for (const [rule, source] of rejected) {
	const diagnostics = run(lint, source, 1);
	assert.ok(diagnostics.includes(`[Error/${rule}]`), `${rule}: ${diagnostics}`);
}

// The four explicit exceptions must remain legal.
const accepted = [
	'import { readFile } from "fs"; export { readFile };',
	'export const get = (obj: { key: string }) => obj["key"];',
	"export const control = /\\x01/;",
	"export interface Empty {}",
];
for (const source of accepted) run(lint, source, 0);

const fmt = ["fmt", "--no-script", "--stdin-filepath=src/probe.ts"];
const unordered = 'import { z } from "z";\nimport { a } from "a";\nexport function sum(){return a+z}';
const formatted = 'import { a } from "a";\nimport { z } from "z";\nexport function sum() {\n\treturn a + z;\n}\n';
assert.equal(run(fmt, unordered, 0), formatted);
assert.equal(run(fmt, formatted, 0), formatted);
// A three-column tab leaves exactly 117 columns before the 120-column limit.
function atWidth(columns: number): string {
	const padding = "x".repeat(columns - 'return combine("", second);'.length);
	return `export function f() {\n\treturn combine("${padding}", second);\n}\n`;
}
assert.equal(run(fmt, atWidth(117), 0), atWidth(117));
assert.notEqual(run(fmt, atWidth(118), 0), atWidth(118));
run(fmt, "export const = ;", 2);
console.log(`Lint: ${rejected.length} rejected, ${accepted.length} allowed. Format: 5 checks passed.`);
