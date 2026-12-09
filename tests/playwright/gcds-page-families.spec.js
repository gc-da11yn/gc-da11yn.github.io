// cspell:ignore daccessibilite laccessibilite

const { test, expect } = require("@playwright/test");

const fixtures = [
  {
    locale: "en",
    routes: {
      home: "/en/gcds-home-preview/",
      landing: "/en/gcds-landing-page-preview/",
      roles: "/en/gcds-role-page-preview/"
    },
    roleNav: "On this page",
    collectionHeading: "Exploring your toolkit",
    skip: "Skip to main content"
  },
  {
    locale: "fr",
    routes: {
      home: "/fr/gcds-home-preview/",
      landing: "/fr/gcds-landing-page-preview/",
      roles: "/fr/gcds-role-page-preview/"
    },
    roleNav: "Sur cette page",
    collectionHeading: "Découvrez votre boîte à outils",
    skip: "Passer au contenu principal"
  }
];

const productionLandingRoutes = [
  "/en/accessibility-fundamentals/",
  "/fr/principes-de-base-de-laccessibilite/",
  "/en/how-tos/",
  "/fr/comment-faire/",
  "/en/resources-and-tools/",
  "/fr/ressources-et-outils/",
  "/en/digital-accessibility-in-the-government-of-canada/",
  "/fr/accessibilite-numerique-au-gouvernement-du-canada/",
  "/en/about-us/",
  "/fr/a-propos-de-nous/"
];

const productionLevelThreeRoutes = [
  "/en/global-accessibility-standards/",
  "/fr/normes-daccessibilite-mondiales/",
  "/en/most-common-types-of-disability/",
  "/fr/types-de-handicap-les-plus-courants/",
  "/en/accessible-virtual-events/",
  "/fr/evenements-virtuels-accessibles/",
  "/en/create-forms/",
  "/fr/creer-un-formulaire/",
  "/en/create-web-content/",
  "/fr/creer-du-contenu-web/",
  "/en/design-a-course/",
  "/fr/concevoir-un-cours/",
  "/en/test-your-products/",
  "/fr/testez-vos-produits/",
  "/en/accessibility-standards/",
  "/fr/normes-daccessibilite/",
  "/en/procurement/",
  "/fr/approvisionnement/"
];

const productionLeafRoutes = [
  "/en/audio-description-guidelines/",
  "/fr/directives-pour-la-description-sonore/",
  "/en/captioning-checklist/",
  "/fr/liste-de-controle-pour-le-sous-titrage/",
  "/en/recordings/",
  "/fr/enregistrements/"
];

const realProductionRoutes = [
  "/en/",
  "/fr/",
  ...productionLandingRoutes,
  ...productionLevelThreeRoutes
];

for (const fixture of fixtures) {
  test(`${fixture.locale} page families keep semantic relationships and descriptive links`, async ({ page }) => {
    await page.goto(fixture.routes.home);
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(
      page.getByRole("heading", { name: fixture.collectionHeading, level: 2 })
    ).toBeVisible();

    for (const route of Object.values(fixture.routes)) {
      await page.goto(route);
      await expect(page.locator(".gcds-link-grid").first()).toBeVisible();
      const links = page.locator("main .gcds-link-grid a");
      for (const link of await links.all()) {
        await expect(link).toHaveAccessibleName(/\S/);
        const href = await link.getAttribute("href");
        expect(href).not.toMatch(/^\s*$/);
      }
    }

    await page.goto(fixture.routes.landing);
    await expect(page.locator(".gcds-link-grid > section").first()).toBeVisible();
    await expect(page.locator(".gcds-link-grid > ul")).toHaveCount(0);

    await page.goto(fixture.routes.roles);
    const navigation = page.getByRole("navigation", { name: fixture.roleNav });
    await expect(navigation).toBeVisible();
    const roleLabelLists = page.locator(".gcds-role-labels");
    expect(await roleLabelLists.count()).toBeGreaterThan(0);
    for (const list of await roleLabelLists.all()) {
      await expect(list.getByRole("listitem").first()).toBeVisible();
      await expect(list.locator("a, button")).toHaveCount(0);
    }
    const firstRoleLink = navigation.getByRole("link").first();
    await firstRoleLink.focus();
    await expect(firstRoleLink).toBeFocused();
    const target = await firstRoleLink.getAttribute("href");
    await firstRoleLink.press("Enter");
    await expect(page).toHaveURL(new RegExp(`${target.replace("#", "#")}$`));
    await expect(page.locator(target)).toBeFocused();
  });

  for (const state of [
    { name: "without JavaScript", javaScriptEnabled: false },
    { name: "after failed GCDS upgrade", javaScriptEnabled: true, failUpgrade: true }
  ]) {
    test(`${fixture.locale} page families remain available ${state.name}`, async ({ browser }) => {
      const context = await browser.newContext({
        javaScriptEnabled: state.javaScriptEnabled
      });
      const page = await context.newPage();
      if (state.failUpgrade) {
        await page.route("**/gcds/gcds.esm.js", (route) => route.abort());
      }

      for (const route of [
        ...Object.values(fixture.routes),
        `/${fixture.locale}/`,
        ...[
          ...productionLandingRoutes,
          ...productionLevelThreeRoutes
        ].filter((item) => item.startsWith(`/${fixture.locale}/`))
      ]) {
        await page.goto(route);
        await expect(page.locator(".gcds-link-grid").first()).toBeVisible();
        await expect(page.locator("main .gcds-link-grid a").first()).toBeVisible();
        await expect(page.locator('link[href*="wet-boew"]')).toHaveCount(0);
        await expect(page.locator('script[src*="jquery"]')).toHaveCount(0);
        await expect(page.locator('link[href*="fontawesome"]')).toHaveCount(0);
      }
      await context.close();
    });
  }
}

test("page families reflow at 320px and 200% and 400% zoom", async ({ page }) => {
  for (const fixture of fixtures) {
    for (const route of [
      ...Object.values(fixture.routes),
      `/${fixture.locale}/`,
      ...productionLandingRoutes.filter((item) => item.startsWith(`/${fixture.locale}/`))
    ]) {
      await page.goto(route);
      for (const state of [
        { label: "320px", width: 320 },
        { label: "200% equivalent", width: 640 },
        { label: "400% equivalent", width: 320 }
      ]) {
        await page.setViewportSize({ width: state.width, height: 900 });
        const layout = await page.locator(".gcds-link-grid").first().evaluate(
          (element) => ({
            hasHorizontalOverflow:
              document.documentElement.scrollWidth >
              document.documentElement.clientWidth,
            itemsOverflow: [...element.children].some((item) => {
              const bounds = item.getBoundingClientRect();
              return bounds.left < 0 ||
                bounds.right > document.documentElement.clientWidth;
            })
          })
        );
        expect(
          layout.hasHorizontalOverflow,
          `${fixture.locale} ${route} at ${state.label}`
        ).toBe(false);
        expect(
          layout.itemsOverflow,
          `${fixture.locale} ${route} items at ${state.label}`
        ).toBe(false);
        await expect(page.locator(".gcds-link-grid").first()).toBeVisible();
      }
    }
  }
});

test("real second-level pages preserve GCDS links and bilingual parity", async ({ page }) => {
  for (const route of [
    ...productionLandingRoutes,
    ...productionLevelThreeRoutes
  ]) {
    await page.goto(route);
    await expect(page.locator("main h1")).toHaveCount(1);
    const links = page.locator(".gcds-link-grid a");
    expect(await links.count()).toBeGreaterThan(0);
    for (const link of await links.all()) {
      await expect(link).toHaveAccessibleName(/\S/);
      await expect(link).toHaveAttribute("href", /\S/);
    }
    await expect(page.locator('link[href*="wet-boew"]')).toHaveCount(0);
    await expect(page.locator('script[src*="jquery"]')).toHaveCount(0);
    await expect(page.locator('link[href*="fontawesome"]')).toHaveCount(0);
  }
});

test("desktop page-family lists use the available content width", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const fixture of fixtures) {
    await page.goto(fixture.routes.roles);
    const widths = await page.locator(".gcds-page-family-section").evaluateAll(
      (sections) => sections
        .map((section) => ({
          section: section.getBoundingClientRect().width,
          list: section.querySelector(".gcds-link-grid")?.getBoundingClientRect().width
        }))
        .filter(({ list }) => list)
    );
    for (const { section, list } of widths) {
      expect(
        list / section,
        `${fixture.locale} page-family list width`
      ).toBeGreaterThan(0.9);
    }
  }
});

test("page-family links keep visible focus in forced colours", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  for (const route of ["/fr/gcds-role-page-preview/", "/en/", "/fr/"]) {
    await page.goto(route);
    const link = page.locator(route.includes("preview")
      ? ".gcds-role-nav a"
      : ".gcds-link-grid a").first();
    await link.focus();
    await expect(link).toBeFocused();
    const appearance = await link.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        outlineStyle: style.outlineStyle,
        outlineWidth: parseFloat(style.outlineWidth),
        decoration: style.textDecorationLine
      };
    });
    expect(appearance.outlineStyle).not.toBe("none");
    expect(appearance.outlineWidth).toBeGreaterThan(0);
    expect(appearance.decoration).toContain("underline");
    const labels = page.locator(".gcds-role-labels li");
    if (await labels.count()) {
      const labelAppearance = await labels.first().evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          borderStyle: style.borderTopStyle,
          borderWidth: parseFloat(style.borderTopWidth)
        };
      });
      expect(labelAppearance.borderStyle).not.toBe("none");
      expect(labelAppearance.borderWidth).toBeGreaterThan(0);
    }
  }
});

test("real production pages keep keyboard order and visible focus", async ({ browser, page }) => {
  for (const route of realProductionRoutes) {
    await page.goto(route);
    const context = await browser.newContext({ javaScriptEnabled: false });
    const baseline = await context.newPage();
    await baseline.goto(route);
    await baseline.keyboard.press("Tab");
    await expect(baseline.locator(".gcds-skip-link")).toBeFocused();
    await baseline.keyboard.press("Enter");
    await expect(baseline.locator("#main-content")).toBeFocused();
    await context.close();

    const normalLink = page.locator(".gcds-link-grid a").first();
    await normalLink.focus();
    const normalFocus = await normalLink.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        outline: style.outlineStyle,
        width: parseFloat(style.outlineWidth)
      };
    });
    expect(normalFocus.outline).not.toBe("none");
    expect(normalFocus.width).toBeGreaterThan(0);

    await page.keyboard.press("Tab");
    const active = await page.evaluate(() => document.activeElement?.tagName);
    expect(["A", "GCDS-HEADER", "GCDS-SIDE-NAV", "GCDS-FOOTER", "BUTTON"])
      .toContain(active);
  }
});

for (const state of [
  { name: "with JavaScript", javaScriptEnabled: true },
  { name: "without JavaScript", javaScriptEnabled: false },
  { name: "after failed GCDS upgrade", javaScriptEnabled: true, failUpgrade: true }
]) {
  test(`leaf pages preserve native content and fallback navigation ${state.name}`, async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: state.javaScriptEnabled
    });
    const page = await context.newPage();
    if (state.failUpgrade) {
      await page.route("**/gcds/gcds.esm.js", (route) => route.abort());
    }

    for (const route of productionLeafRoutes) {
      await page.goto(route);
      await expect(page.locator("main")).toHaveCount(1);
      await expect(page.locator("main h1")).toHaveCount(1);
      await expect(page.locator(".gcds-page-content")).toBeVisible();
      await expect(page.locator("[data-counterpart]")).toHaveCount(1);
      await expect(page.locator('link[href*="wet-boew"]')).toHaveCount(0);
      await expect(page.locator('script[src*="jquery"]')).toHaveCount(0);
      await expect(page.locator('link[href*="fontawesome"]')).toHaveCount(0);
      if (!state.javaScriptEnabled || state.failUpgrade) {
        await expect(page.locator(".gcds-breadcrumbs-fallback")).toBeVisible();
        await expect(
          page.locator(".gcds-breadcrumbs-fallback a")
        ).toHaveCount(4);
      }
    }
    await context.close();
  });
}

test("leaf pages preserve native structures and bilingual counterpart links", async ({ page }) => {
  const structures = {
    "/en/audio-description-guidelines/": { h2: 3, dl: 1, links: 15 },
    "/fr/directives-pour-la-description-sonore/": { h2: 3, dl: 1, links: 15 },
    "/en/captioning-checklist/": { h2: 0, dl: 0, links: 0 },
    "/fr/liste-de-controle-pour-le-sous-titrage/": { h2: 0, dl: 0, links: 0 },
    "/en/recordings/": { h2: 2, dl: 0, links: 1 },
    "/fr/enregistrements/": { h2: 2, dl: 0, links: 1 }
  };

  for (const [route, expected] of Object.entries(structures)) {
    await page.goto(route);
    const content = page.locator(".gcds-page-content");
    await expect(content.locator("h2")).toHaveCount(expected.h2);
    await expect(content.locator("dl")).toHaveCount(expected.dl);
    await expect(content.locator("a")).toHaveCount(expected.links);
    for (const heading of await content.locator("h2, h3").all()) {
      await expect(heading).toHaveAccessibleName(/\S/);
    }
    for (const link of await content.locator("a").all()) {
      await expect(link).toHaveAccessibleName(/\S/);
      await expect(link).toHaveAttribute("href", /\S/);
    }
  }
});

test("leaf pages visibly preserve prose list hierarchy", async ({ browser }) => {
  for (const state of [
    { name: "enhanced", javaScriptEnabled: true },
    { name: "without JavaScript", javaScriptEnabled: false },
    { name: "after failed upgrade", javaScriptEnabled: true, failUpgrade: true }
  ]) {
    const context = await browser.newContext({
      javaScriptEnabled: state.javaScriptEnabled
    });
    const page = await context.newPage();
    if (state.failUpgrade) {
      await page.route("**/gcds/gcds.esm.js", (route) => route.abort());
    }

    for (const route of ["/en/recordings/", "/fr/enregistrements/"]) {
      await page.goto(route);
      const topLevelList = page.locator(".gcds-page-content > ul").first();
      const nestedList = topLevelList.locator("li > ul").first();
      await expect(topLevelList).toBeVisible();
      await expect(nestedList).toBeVisible();
      await expect(nestedList.getByRole("listitem").first()).toBeVisible();

      for (const list of [topLevelList, nestedList]) {
        const appearance = await list.evaluate((element) => {
          const style = getComputedStyle(element);
          return {
            marker: style.listStyleType,
            position: style.listStylePosition,
            indentation: parseFloat(style.paddingInlineStart)
          };
        });
        expect(appearance.marker, `${route} ${state.name}`).toBe("disc");
        expect(appearance.position, `${route} ${state.name}`).toBe("outside");
        expect(appearance.indentation, `${route} ${state.name}`).toBeGreaterThan(0);
      }
    }
    await context.close();
  }

  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/en/audio-description-guidelines/");
  for (const selector of [
    ".gcds-site-nav-fallback ul",
    ".gcds-breadcrumbs-fallback ol",
    ".gcds-footer-fallback ul"
  ]) {
    await expect(page.locator(selector).first()).toHaveCSS("list-style-type", "none");
  }
  await context.close();
});

test("content list styles do not change page-family component lists", async ({ page }) => {
  for (const route of ["/en/", "/fr/"]) {
    await page.goto(route);
    for (const list of await page.locator(".gcds-link-grid").all()) {
      const appearance = await list.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          marker: style.listStyleType,
          padding: parseFloat(style.paddingInlineStart)
        };
      });
      expect(appearance.marker, route).toBe("none");
      expect(appearance.padding, route).toBe(0);
    }
  }

  await page.goto("/en/gcds-role-page-preview/");
  const roleLabels = page.locator(".gcds-role-labels").first();
  await expect(roleLabels).toHaveCSS("list-style-type", "none");
  await expect(roleLabels).toHaveCSS("padding-left", "0px");
});

test("leaf pages reflow at 320px without obscuring focus", async ({ page }) => {
  for (const route of productionLeafRoutes) {
    for (const scenario of [
      { label: "320px", width: 320, fontSize: "16px" },
      { label: "200% equivalent", width: 640, fontSize: "32px" },
      { label: "400% equivalent", width: 320, fontSize: "16px" }
    ]) {
      await page.setViewportSize({ width: scenario.width, height: 900 });
      await page.goto(route);
      await page.locator("html").evaluate((element, fontSize) => {
        element.style.fontSize = fontSize;
      }, scenario.fontSize);
      await page.addStyleTag({
        content: `
          p, a, h1, h2, h3, li, dt, dd {
            line-height: 1.5 !important;
            letter-spacing: 0.12em !important;
            word-spacing: 0.16em !important;
          }
        `
      });
      const layout = await page.locator("body").evaluate((body) => ({
        overflow: body.scrollWidth > document.documentElement.clientWidth,
        clipped: [...body.querySelectorAll("main a, main dt, main dd, main li")]
          .some((element) =>
            element.scrollWidth > element.clientWidth ||
            element.scrollHeight > element.clientHeight
          )
      }));
      expect(layout.overflow, `${route} at ${scenario.label}`).toBe(false);
      expect(layout.clipped, `${route} at ${scenario.label}`).toBe(false);
      await expect(page.locator(".gcds-page-content")).toBeVisible();
      const contentList = page.locator(".gcds-page-content ul").first();
      if (await contentList.count()) {
        await expect(contentList).toHaveCSS("list-style-type", "disc");
        const indentation = await contentList.evaluate((element) =>
          parseFloat(getComputedStyle(element).paddingInlineStart)
        );
        expect(indentation, `${route} at ${scenario.label}`).toBeGreaterThan(0);
      }

      const firstLink = page.locator("main a").first();
      if (await firstLink.count()) {
        await firstLink.focus();
        await expect(firstLink).toBeFocused();
        const outline = await firstLink.evaluate((element) =>
          getComputedStyle(element).outlineStyle
        );
        expect(outline).not.toBe("none");
      }
    }
  }
});

test("leaf pages keep skip-link and counterpart keyboard access", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const route of productionLeafRoutes) {
    await page.goto(route);
    await page.keyboard.press("Tab");
    await expect(page.locator(".gcds-skip-link")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();

    const counterpart = page.locator("[data-counterpart]");
    await counterpart.focus();
    await expect(counterpart).toBeFocused();
    await expect(counterpart).toHaveAttribute("href", /\S/);
  }
  await context.close();
});

test("real production pages survive text enlargement and text spacing", async ({ page }) => {
  for (const route of realProductionRoutes) {
    await page.goto(route);
    for (const scenario of [
      { width: 1280, fontSize: "32px" },
      { width: 320, fontSize: "16px" }
    ]) {
      await page.setViewportSize({ width: scenario.width, height: 900 });
      await page.locator("html").evaluate((element, fontSize) => {
        element.style.fontSize = fontSize;
      }, scenario.fontSize);
      await page.addStyleTag({
        content: `
          p, a, h1, h2, h3, li, dt, dd {
            line-height: 1.5 !important;
            letter-spacing: 0.12em !important;
            word-spacing: 0.16em !important;
            margin-block-end: 2em !important;
          }
        `
      });
      const layout = await page.locator("body").evaluate((body) => ({
        overflow: document.documentElement.scrollWidth >
          document.documentElement.clientWidth,
        clipped: [...body.querySelectorAll(".gcds-link-grid a")].some((element) =>
          element.scrollWidth > element.clientWidth ||
          element.scrollHeight > element.clientHeight
        )
      }));
      expect(layout.overflow, `${route} at ${scenario.width}px`).toBe(false);
      expect(layout.clipped, `${route} at ${scenario.width}px`).toBe(false);
      await expect(page.locator(".gcds-link-grid a").first()).toBeVisible();
    }
  }
});

test("real English and French home pages use the migrated GCDS content", async ({ page }) => {
  for (const fixture of fixtures) {
    await page.goto(`/${fixture.locale}/`);
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(
      page.getByRole("heading", { name: fixture.collectionHeading, level: 2 })
    ).toBeVisible();
    expect(await page.locator(".gcds-page-family-section").count())
      .toBeGreaterThan(2);
    expect(await page.locator(".gcds-link-grid").count())
      .toBeGreaterThan(2);
    await expect(page.locator('link[href*="wet-boew"]')).toHaveCount(0);
    await expect(page.locator('script[src*="jquery"]')).toHaveCount(0);
    await expect(page.locator('link[href*="fontawesome"]')).toHaveCount(0);
  }
});
