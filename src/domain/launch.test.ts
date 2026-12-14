import { describe, expect, test } from "vitest";
import constantsSource from "./constants.ts?raw";
import launch from "../../docs/LAUNCH.md?raw";

/** Names of exported constants whose doc comment (or the comment just above) says ASSUMPTION. */
function assumedConstants(source: string): string[] {
  const names: string[] = [];
  let pending = false;
  for (const line of source.split("\n")) {
    // A blank line ends a comment block, so the file header doesn't count.
    if (line.trim() === "") pending = false;
    if (/ASSUMPTION/.test(line)) pending = true;
    const m = line.match(/^export const (\w+)/);
    if (m) {
      if (pending) names.push(m[1]!);
      pending = false;
    }
  }
  return names;
}

describe("launch sign-off list", () => {
  test("finds the assumed constants", () => {
    expect(assumedConstants(constantsSource)).toContain("DEFICIT_KCAL");
  });

  test("every assumed constant is on the launch checklist", () => {
    const missing = assumedConstants(constantsSource).filter((n) => !launch.includes(`\`${n}\``));
    expect(missing).toEqual([]);
  });
});
