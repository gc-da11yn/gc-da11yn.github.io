// cspell:ignore decran donts lautisme

const { test, expect } = require("@playwright/test");

const routes = [
  "/en/designing-for-users-of-screen-readers/",
  "/fr/concevoir-pour-les-utilisateurs-de-revues-decran/",
  "/en/designing-for-users-on-the-autism-spectrum/",
  "/fr/concevoir-pour-les-utilisateurs-dans-le-spectre-de-lautisme/",
  "/en/designing-for-users-who-are-deaf-or-hard-of-hearing/",
  "/fr/concevoir-pour-les-utilisateurs-sourds-ou-malentendants/",
  "/en/designing-for-users-with-cognitive-disabilities/",
  "/fr/principes-de-conception-pour-les-utilisateurs-avec-handicap-cognitif/",
  "/en/designing-for-users-with-low-vision/",
  "/fr/concevoir-pour-les-utilisateurs-malvoyants/",
  "/en/designing-for-users-with-physical-or-motor-disabilities/",
  "/fr/concevoir-pour-les-utilisateurs-avec-un-handicap-physique-ou-moteur/",
  "/en/dos-and-donts-for-developing-online-courses/",
  "/fr/a-faire-et-a-ne-pas-faire-pour-developper-des-cours-en-ligne/"
];

const posterRoutes = routes.filter((route) =>
  !route.includes("dos-and-donts-for-developing-online-courses") &&
  !route.includes("a-faire-et-a-ne-pas-faire-pour-developper-des-cours-en-ligne")
);

test("designing services pages preserve structure and decorative icons", async ({ page }) => {
  for (const route of routes) {
    await page.goto(route);
    const grid = page.locator(".gcds-do-dont-grid");
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(grid.locator(":scope > section")).toHaveCount(2);
    await expect(grid.locator(":scope > section > h2")).toHaveCount(2);
    await expect(grid.locator(":scope > section > ul")).toHaveCount(2);
    await expect(page.locator("main a[download]")).toHaveCount(
      posterRoutes.includes(route) ? 1 : 0
    );
    await expect(page.locator('link[href*="wet-boew"]')).toHaveCount(0);
    await expect(page.locator('script[src*="jquery"]')).toHaveCount(0);

    const icons = grid.locator("gcds-icon");
    await expect(icons).toHaveCount(2);
    await expect(icons.nth(0)).toHaveAttribute("name", "checkmark-circle");
    await expect(icons.nth(1)).toHaveAttribute("name", "close");
    for (const icon of await icons.all()) {
      await expect(icon).toHaveAttribute("aria-hidden", "true");
    }

    for (const heading of await grid.locator("h2").all()) {
      await expect(heading).toHaveAccessibleName(/\S/);
    }
  }
});

for (const state of [
  { name: "without JavaScript", javaScriptEnabled: false },
  { name: "after failed GCDS upgrade", javaScriptEnabled: true, failUpgrade: true }
]) {
  test(`designing services content remains available ${state.name}`, async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: state.javaScriptEnabled
    });
    const page = await context.newPage();
    if (state.failUpgrade) {
      await page.route("**/gcds/gcds.esm.js", (route) => route.abort());
    }

    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator(".gcds-do-dont-grid > section")).toHaveCount(2);
      await expect(page.locator(".gcds-do-dont-grid h2")).toHaveCount(2);
      await expect(page.locator(".gcds-do-dont-grid ul li").first()).toBeVisible();
      if (posterRoutes.includes(route)) {
        await expect(page.locator("main a[download]")).toBeVisible();
      }
      await expect(page.locator(".gcds-skip-link, gcds-header")).toHaveCount(2);
    }
    await context.close();
  });
}

test("designing services pages reflow from one to two columns", async ({ page }) => {
  for (const route of routes) {
    await page.goto(route);
    const grid = page.locator(".gcds-do-dont-grid");

    await page.setViewportSize({ width: 320, height: 900 });
    const narrow = await grid.evaluate((element) => ({
      columns: getComputedStyle(element).gridTemplateColumns.split(" ").length,
      overflow: document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    }));
    expect(narrow.columns, route).toBe(1);
    expect(narrow.overflow, route).toBe(false);

    await page.setViewportSize({ width: 1024, height: 900 });
    const wide = await grid.evaluate((element) => ({
      columns: getComputedStyle(element).gridTemplateColumns.split(" ").length,
      childrenOverflow: [...element.children].some((child) =>
        child.scrollWidth > child.clientWidth
      )
    }));
    expect(wide.columns, route).toBe(2);
    expect(wide.childrenOverflow, route).toBe(false);
  }
});
