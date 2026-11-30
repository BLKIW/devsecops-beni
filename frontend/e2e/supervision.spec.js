import { expect, test } from "@playwright/test";

test("configure and record a thermal simulation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Simulation active")).toBeVisible();
  await page.getByLabel("Consigne (°C)").fill("45");
  await page.getByRole("button", { name: "Appliquer" }).click();
  await expect(page.getByText("45,0 °C")).toBeVisible();

  await page.getByRole("button", { name: "Démarrer" }).click();
  await expect(page.getByRole("button", { name: "Arrêter" })).toBeEnabled();
  await page.getByLabel("Nom", { exact: true }).fill("Essai navigateur");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  const row = page
    .getByRole("listitem")
    .filter({ hasText: "Essai navigateur · en cours" });
  await expect(row).toBeVisible();
  const exportPath = await row
    .getByRole("link", { name: "CSV" })
    .getAttribute("href");
  const historyPath = exportPath.replace("/export", "/measurements");
  await expect
    .poll(
      async () => (await (await page.request.get(historyPath)).json()).length,
    )
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "Arrêter" }).click();
  await page.getByRole("button", { name: "Terminer" }).click();
  await expect(row).toHaveCount(0);
  const csv = await page.request.get(exportPath);
  expect(csv.ok()).toBe(true);
  expect(await csv.text()).toContain("temperature");
});

test("small screen remains usable when the event stream is unavailable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.route("**/api/stream", (route) => route.abort());
  await page.goto("/");
  await expect(page.getByText("Flux indisponible")).toBeVisible();
  await expect(page.getByRole("button", { name: "Démarrer" })).toBeDisabled();
  await expect(
    page.getByRole("heading", { name: "Supervision thermique" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Détecter les ports" }),
  ).toBeEnabled();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
});
