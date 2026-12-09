const { test, expect } = require("@playwright/test");

const fixtures = [
  {
    route: "/en/site-page-inventory/",
    rows: 101,
    visibleColumns: "Visible columns",
    pageType: "Page type",
    reset: "Reset controls"
  },
  {
    route: "/fr/liste-des-pages-tableau/",
    rows: 88,
    visibleColumns: "Colonnes visibles",
    pageType: "Type de page",
    reset: "Réinitialiser les contrôles"
  }
];

for (const fixture of fixtures) {
  test(`${fixture.route} enhances the complete inventory with GCDS`, async ({ page }) => {
    await page.goto(fixture.route);
    await expect(page.locator("body > gcds-container")).toHaveAttribute("layout", "full");
    await expect(page.locator("gcds-side-nav")).toHaveCount(0);
    await expect(page.locator(".gcds-site-nav-fallback")).toHaveCount(0);
    const table = page.locator(
      '[data-table-id="page-inventory-table"] > .gcds-table-component'
    );
    await expect(table).toBeVisible();
    await expect(table.locator("tbody tr")).toHaveCount(25);
    await expect(page.locator(
      '[data-table-id="page-inventory-table"] > .gcds-table-fallback'
    )).toBeHidden();
    await expect(page.getByRole("group", { name: fixture.visibleColumns })).toBeVisible();
    await expect(page.getByRole("group", { name: fixture.pageType })).toBeVisible();
    expect(await page.locator("[data-gcds-table-data]").evaluate(
      (element) => element.textContent
    )).toContain('"id"');

    const roleColumn = page.locator('[name="columns"][value="roles"]');
    await roleColumn.uncheck();
    await expect(table.locator("thead th")).toHaveCount(8);

    const landingOnly = page.locator('[name="pageKind"][value="content"]');
    await landingOnly.uncheck();
    await expect(page.locator('[data-gcds-table-status="page-inventory-table"]')).toContainText(/\d+/);

    await page.getByRole("button", { name: fixture.reset }).click();
    await expect(table.locator("thead th")).toHaveCount(9);
    await expect(roleColumn).toBeChecked();
    await expect(landingOnly).toBeChecked();
  });

  test(`${fixture.route} keeps the complete native inventory without JavaScript`, async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(fixture.route);
    const fallback = page.locator(
      '[data-table-id="page-inventory-table"] > .gcds-table-fallback'
    );
    await expect(fallback).toBeVisible();
    await expect(fallback.locator("tbody tr")).toHaveCount(fixture.rows);
    await expect(page.locator("gcds-table.gcds-table-component")).toBeHidden();
    await expect(page.locator("[data-gcds-table-controls]")).toBeHidden();
    await context.close();
  });

  test(`${fixture.route} keeps definitions and CSV download native`, async ({ page }) => {
    await page.goto(fixture.route);
    await expect(page.locator("details.page-inventory-definitions")).toBeVisible();
    await expect(page.locator('a[download][href$=".csv"]')).toBeVisible();
    await expect(page.locator(".gcds-table-fallback caption")).toHaveText(/\S/);
  });
}
