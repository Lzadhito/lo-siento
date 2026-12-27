import { test, expect } from "@playwright/test";
import { completeSetup } from "./helpers";

// FB-066: color palettes. SHOTS=dir saves screenshots for review.
const shots = process.env.SHOTS;
test.use({ viewport: { width: 360, height: 780 }, deviceScaleFactor: shots ? 2 : 1 });

test("every palette recolors the app in Light and Dark, stays after a reload, and keeps text readable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await completeSetup(page);
  await page.goto("/settings");
  await expect(page.getByRole("radio", { name: "Blue" })).toBeChecked();

  const seen = new Set<string>();
  for (const look of ["light", "dark"]) {
    if (look === "dark") await page.getByLabel("Dark mode").check();
    for (const name of ["Blue", "Grape", "Berry", "Mint", "Peach"]) {
      // The input is visually hidden behind its swatch, so tap the label like a person does.
      await page.getByRole("radiogroup", { name: "Color" }).getByText(name).click();
      await page.reload();
      await expect(page.getByRole("radio", { name })).toBeChecked();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);

      const { colors, contrast } = await page.evaluate(() => {
        const css = getComputedStyle(document.documentElement);
        const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
        const light = (token: string) => {
          ctx.fillStyle = css.getPropertyValue(token);
          ctx.fillRect(0, 0, 1, 1);
          const [r, g, b] = [...ctx.getImageData(0, 0, 1, 1).data].map((v) => {
            const c = v / 255;
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
        };
        const ratio = (a: string, b: string) => {
          const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
          return (hi! + 0.05) / (lo! + 0.05);
        };
        const fills = ["primary", "secondary", "accent", "info", "success", "warning", "error"];
        return {
          colors: ["--color-primary", "--backdrop"].map((t) => css.getPropertyValue(t)).join(),
          contrast: {
            ...Object.fromEntries(fills.map((f) => [f, ratio(`--color-${f}-content`, `--color-${f}`)])),
            ...Object.fromEntries(["--color-base-100", "--color-base-300", "--backdrop"].map((t) => [t, ratio("--color-base-content", t)])),
          },
        };
      });
      seen.add(colors);
      for (const [pair, value] of Object.entries(contrast)) expect(value, `${look} ${name} ${pair}`).toBeGreaterThanOrEqual(7);

      if (shots) {
        for (const [path, file] of [["/settings", "settings"], ["/", "home"], ["/today", "today"]] as const) {
          await page.goto(path);
          await page.waitForTimeout(400);
          await page.screenshot({ path: `${shots}/${look}-${name.toLowerCase()}-${file}.png` });
        }
        await page.goto("/settings");
      }
    }
  }
  expect(seen.size).toBe(10);
});
