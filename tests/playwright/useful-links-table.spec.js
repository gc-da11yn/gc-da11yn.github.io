const { test, expect } = require("@playwright/test");

const fixtures = [
  {
    route: "/en/useful-links/",
    search: "Canada",
    firstTitle: "Canada.ca Content Style Guide",
    filter: "Filter and sort",
    filterLabel: "Filter by keyword",
    apply: "Apply",
    noResults: "No results match your filter",
    previous: "Previous",
    next: "Next"
  },
  {
    route: "/fr/liens-utiles/",
    search: "Canada",
    firstTitle: "Guide de style du contenu de Canada.ca",
    filter: "Filtrer et trier",
    filterLabel: "Filtrer par mot-clé",
    apply: "Appliquer",
    noResults: "Aucun résultat pour ce filtre",
    previous: "Page précédente",
    next: "Page suivante"
  }
];

for (const fixture of fixtures) {
  test(`${fixture.route} filters, sorts, and paginates accessibly`, async ({ page }) => {
    await page.goto(fixture.route);
    const table = page.locator('gcds-table.gcds-table-component');
    await expect(table).toBeVisible();
    await expect(table.locator("tbody tr")).toHaveCount(10);

    await table.getByRole("button", { name: fixture.filter }).click();
    const search = table.getByLabel(fixture.filterLabel);
    await search.fill(fixture.search);
    await table.getByRole("button", { name: fixture.apply }).click();
    await expect(table.locator("tbody")).toContainText(fixture.firstTitle);
    expect(await table.locator("tbody tr").evaluateAll((rows, query) =>
      rows.every((row) => row.textContent.toLocaleLowerCase().includes(query.toLocaleLowerCase()))
    , fixture.search)).toBe(true);
    await expect(table.locator("tbody tr", { hasText: fixture.firstTitle }))
      .toHaveCount(1);

    const titleSort = table.locator("thead th").nth(0).getByRole("button");
    await titleSort.click();
    await expect(table.locator("thead th").nth(0)).toHaveAttribute("aria-sort", "ascending");
    await expect(titleSort).toBeFocused();
    await titleSort.click();
    await expect(table.locator("thead th").nth(0)).toHaveAttribute("aria-sort", "descending");

    await table.getByRole("button", { name: fixture.filter }).click();
    await table.getByLabel(fixture.filterLabel).fill("resource-that-does-not-exist");
    await table.getByRole("button", { name: fixture.apply }).click();
    await expect(table).toContainText(fixture.noResults);

    await table.getByRole("button", { name: /clear filter|effacer le filtre/i }).click();
    await table.getByRole("link", { name: new RegExp(fixture.next) }).first().click();
    await expect(table.getByRole("link", { name: new RegExp(fixture.previous) }).first())
      .toBeVisible();
  });

  test(`${fixture.route} identifies intranet resources`, async ({ page }) => {
    await page.goto(fixture.route);
    const warning = fixture.route.startsWith("/fr/")
      ? "Lien interne"
      : "Internal link";
    const table = page.locator("gcds-table.gcds-table-component");
    await expect(table).toContainText(warning);
  });

  test(`${fixture.route} keeps the complete native table without JavaScript`, async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(fixture.route);
    await expect(page.locator("#useful-links-table tbody tr")).toHaveCount(32);
    await expect(page.locator("#useful-links-table tbody a")).toHaveCount(32);
    await expect(page.locator("gcds-table.useful-links-gcds-table")).toBeHidden();
    await expect(page.locator("#useful-links-table caption")).toBeVisible();
    await context.close();
  });

  test(`${fixture.route} confines table overflow at 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto(fixture.route);
    const dimensions = await page.locator(".gcds-table-component").evaluate((element) => ({
      viewportOverflow:
        document.documentElement.scrollWidth > document.documentElement.clientWidth,
      scrollable: element.scrollWidth > element.clientWidth
    }));
    expect(dimensions.viewportOverflow).toBe(false);
    expect(dimensions.scrollable).toBe(true);
  });

  test(`${fixture.route} keeps category values readable`, async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto(fixture.route);
    const category = page.locator(
      '[data-table-id="useful-links-table"] > .gcds-table-component'
    );
    const categoryCell = category.locator(
      'tbody td[data-column="Category"], tbody td[data-column="Catégorie"]'
    ).filter({ hasText: /Development|Développement/ }).first();
    await expect(categoryCell).toBeVisible();
    const appearance = await categoryCell.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        wrap: style.overflowWrap,
        width: element.getBoundingClientRect().width
      };
    });
    expect(appearance.wrap, fixture.route).toBe("normal");
    expect(appearance.width, fixture.route).toBeGreaterThan(90);
  });

  test(`${fixture.route} keeps the native table if enhancement is blocked`, async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.route("**/gcds/gcds.esm.js", (route) => route.abort());
    await page.goto(fixture.route);
    await expect(page.locator("#useful-links-table tbody tr")).toHaveCount(32);
    await expect(page.locator("#useful-links-table tbody a")).toHaveCount(32);
    await expect(page.locator("#useful-links-table")).toContainText(
      fixture.route.startsWith("/fr/") ? "Lien interne" : "Internal link"
    );
    await expect(page.locator("gcds-table.gcds-table-component")).toBeHidden();
    await context.close();
  });
}
