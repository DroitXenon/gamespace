import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

it.each([
  "./(app)/admin/actions.ts",
  "./(app)/nights/admin-actions.ts",
  "../games/avalon/admin-actions.ts",
  "../games/smash/admin-actions.ts",
])("checks for the admin first in every action in %s", (path) => {
  const actions = read(path).split("export async function ").slice(1);
  expect(actions.length).toBeGreaterThan(0);
  for (const action of actions) {
    const body = action.slice(action.indexOf("Promise<FormState> {") + 20).trim();
    expect(body, action).toMatch(/^(const admin = )?await requireAdmin\(\);/);
  }
});
