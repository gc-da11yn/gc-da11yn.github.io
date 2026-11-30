// cspell:ignore drmt eqht fontawesome srvinfo

// cspell:ignore daccessibilite laccessibilite

const fs = require('fs').promises;
const path = require('path');
const { execSync } = require('child_process');
const { JSDOM } = require('jsdom');
const nunjucks = require('nunjucks');

const routes = [
  'gcds-home-preview',
  'gcds-landing-page-preview',
  'gcds-role-page-preview'
];

const productionLandingRoutes = {
  en: [
    '/en/accessibility-fundamentals/',
    '/en/how-tos/',
    '/en/resources-and-tools/',
    '/en/digital-accessibility-in-the-government-of-canada/',
    '/en/about-us/'
  ],
  fr: [
    '/fr/principes-de-base-de-laccessibilite/',
    '/fr/comment-faire/',
    '/fr/ressources-et-outils/',
    '/fr/accessibilite-numerique-au-gouvernement-du-canada/',
    '/fr/a-propos-de-nous/'
  ]
};

const productionLandingPairs = [
  [
    'accessibility-fundamentals',
    'principes-de-base-de-laccessibilite'
  ],
  ['how-tos', 'comment-faire'],
  ['resources-and-tools', 'ressources-et-outils'],
  [
    'digital-accessibility-in-the-government-of-canada',
    'accessibilite-numerique-au-gouvernement-du-canada'
  ],
  ['about-us', 'a-propos-de-nous']
];

const productionLevelThreePairs = [
  [
    'global-accessibility-standards',
    'normes-daccessibilite-mondiales'
  ],
  [
    'most-common-types-of-disability',
    'types-de-handicap-les-plus-courants'
  ],
  ['accessible-virtual-events', 'evenements-virtuels-accessibles'],
  ['create-forms', 'creer-un-formulaire'],
  ['create-web-content', 'creer-du-contenu-web'],
  ['design-a-course', 'concevoir-un-cours'],
  ['test-your-products', 'testez-vos-produits'],
  ['accessibility-standards', 'normes-daccessibilite'],
  ['procurement', 'approvisionnement']
];

const productionRoutes = {
  en: {
    'gcds-home-preview': '/en/',
    'gcds-landing-page-preview': '/en/how-tos/',
    'gcds-role-page-preview': '/en/roles/'
  },
  fr: {
    'gcds-home-preview': '/fr/',
    'gcds-landing-page-preview': '/fr/comment-faire/',
    'gcds-role-page-preview': '/fr/roles/'
  }
};

function build(prefix = '') {
  execSync('rm -rf _site && npm run build', {
    stdio: 'pipe',
    env: { ...process.env, ELEVENTY_ENV: 'development', PATH_PREFIX: prefix }
  });
}

describe('GCDS page families', () => {
  beforeAll(() => build());
  afterAll(() => build());

  test.each(['en', 'fr'])(
    'renders %s headings and lists without WET dependencies',
    async (locale) => {
      for (const route of routes) {
        const htmlContent = await fs.readFile(
          path.join('_site', locale, route, 'index.html'),
          'utf8'
        );
        const document = new JSDOM(htmlContent).window.document;

        expect(document.querySelectorAll('main')).toHaveLength(1);
        expect(document.querySelectorAll('main h1')).toHaveLength(1);
        expect(document.querySelectorAll('.gcds-link-grid')).not.toHaveLength(0);
        expect(htmlContent).not.toMatch(
          /wet-boew|jquery|fontawesome|wb-eqht|gc-drmt|gc-srvinfo/
        );
        expect(htmlContent).not.toMatch(
          /class="[^"]*(?:row|col-(?:xs|sm|md|lg)-\d+)[^"]*"/
        );
        const productionLink = [...document.querySelectorAll('main a')].find(
          (link) => link.getAttribute('href') === productionRoutes[locale][route]
        );
        expect(productionLink).not.toBeUndefined();
        expect(productionLink.textContent.trim().length).toBeGreaterThan(0);
      }

      const home = new JSDOM(await fs.readFile(
        path.join('_site', locale, 'gcds-home-preview', 'index.html'),
        'utf8'
      )).window.document;
      for (const section of home.querySelectorAll('.gcds-page-family-section')) {
        const heading = section.querySelector('h2');
        const list = section.querySelector('ul.gcds-link-grid');
        expect(heading).not.toBeNull();
        expect(list).not.toBeNull();
        expect(section.getAttribute('aria-labelledby')).toBe(heading.id);
        expect(list.querySelectorAll(':scope > li').length).toBeGreaterThan(0);
      }

      const landing = new JSDOM(await fs.readFile(
        path.join('_site', locale, 'gcds-landing-page-preview', 'index.html'),
        'utf8'
      )).window.document;
      expect(landing.querySelector('#gcds-landing-heading').tagName).toBe('H2');
      expect(
        landing.querySelectorAll('.gcds-link-grid > section > h3 > a').length
      ).toBeGreaterThan(0);
      expect(landing.querySelector('.gcds-link-grid').tagName).toBe('DIV');

      const roles = new JSDOM(await fs.readFile(
        path.join('_site', locale, 'gcds-role-page-preview', 'index.html'),
        'utf8'
      )).window.document;
      const roleNav = roles.querySelector('.gcds-role-nav');
      expect(roleNav.getAttribute('aria-labelledby')).toBe(
        'gcds-role-nav-heading'
      );
      for (const link of roleNav.querySelectorAll('a[href^="#"]')) {
        expect(roles.querySelector(link.getAttribute('href'))).not.toBeNull();
      }
      expect(
        roles.querySelectorAll(
          '.gcds-page-family-section .gcds-role-labels + p > a'
        ).length
      ).toBeGreaterThan(0);
      expect(
        roles.querySelectorAll(
          '.gcds-role-labels > li'
        ).length
      ).toBeGreaterThan(0);
    }
  );

  test('keeps English and French page-family structures in parity', async () => {
    for (const route of routes) {
      const structures = await Promise.all(['en', 'fr'].map(async (locale) => {
        const htmlContent = await fs.readFile(
          path.join('_site', locale, route, 'index.html'),
          'utf8'
        );
        const document = new JSDOM(htmlContent).window.document;
        return {
          sections: document.querySelectorAll('.gcds-page-family-section').length,
          grids: document.querySelectorAll('.gcds-link-grid').length,
          roleNavigations: document.querySelectorAll('.gcds-role-nav').length
        };
      }));
      expect(structures[0]).toEqual(structures[1]);
    }
  });

  test('keeps page-family links under the configured path prefix', async () => {
    build('toolkit');
    const htmlContent = await fs.readFile(
      '_site/en/gcds-home-preview/index.html',
      'utf8'
    );
    expect(htmlContent).toContain(
      'href="/toolkit/en/accessibility-fundamentals/"'
    );
    expect(htmlContent).not.toContain(
      'href="/en/accessibility-fundamentals/"'
    );
    expect(htmlContent).toContain('href="/toolkit/en/contact-us/"');
    expect(htmlContent).toContain('href="/toolkit/en/"');
  });

  test.each(['en', 'fr'])(
    'renders real %s second-level pages with GCDS landing content',
    async (locale) => {
      for (const route of productionLandingRoutes[locale]) {
        const htmlContent = await fs.readFile(
          path.join('_site', route, 'index.html'),
          'utf8'
        );
        const document = new JSDOM(htmlContent).window.document;
        expect(document.querySelectorAll('main')).toHaveLength(1);
        expect(document.querySelectorAll('main h1')).toHaveLength(1);
        expect(document.querySelectorAll('.gcds-link-grid > section').length)
          .toBeGreaterThan(0);
        expect(htmlContent).not.toMatch(
          /wet-boew|jquery|fontawesome|wb-eqht|gc-drmt/
        );
      }
    }
  );

  test('keeps real English and French landing structures in parity', async () => {
    for (const [enRoute, frRoute] of [
      ...productionLandingPairs,
      ...productionLevelThreePairs
    ]) {
      const pages = await Promise.all([
        readProductionLanding('en', enRoute),
        readProductionLanding('fr', frRoute)
      ]);
      const structures = pages.map((html) => {
        const document = new JSDOM(html).window.document;
        return {
          headings: [...document.querySelectorAll('main h1, main h2, main h3')]
            .map((heading) => heading.tagName),
          links: [...document.querySelectorAll('.gcds-link-grid a')]
            .map((link) => link.getAttribute('href')),
          descriptions: [...document.querySelectorAll('.gcds-link-grid section > p')]
            .map((paragraph) => paragraph.textContent.trim()),
          counterpart: document.querySelector('[data-counterpart]')
            ?.getAttribute('href')
        };
      });

      expect(structures[0].headings).toEqual(structures[1].headings);
      expect(structures[0].links).toHaveLength(structures[1].links.length);
      expect(structures[0].descriptions).toHaveLength(
        structures[1].descriptions.length
      );
      expect(structures[0].descriptions.map(Boolean).sort()).toEqual(
        structures[1].descriptions.map(Boolean).sort()
      );
      expect(structures[0].counterpart.endsWith(`/fr/${frRoute}/`)).toBe(true);
      expect(structures[1].counterpart.endsWith(`/en/${enRoute}/`)).toBe(true);
    }
  });

  test.each(productionLevelThreePairs)(
    'renders real level-three %s and %s with GCDS content',
    async (enRoute, frRoute) => {
      for (const [locale, route] of [['en', enRoute], ['fr', frRoute]]) {
        const html = await readProductionLanding(locale, route);
        const document = new JSDOM(html).window.document;
        expect(document.querySelectorAll('main')).toHaveLength(1);
        expect(document.querySelectorAll('main h1')).toHaveLength(1);
        expect(document.querySelectorAll('.gcds-link-grid > section').length)
          .toBeGreaterThan(0);
        expect(html).not.toMatch(
          /wet-boew|jquery|fontawesome|wb-eqht|gc-drmt/
        );
      }
    }
  );

  test('renders the localized fallback for missing and filtered landing lists', async () => {
    const environment = nunjucks.configure('src/_includes');
    const cases = [
      undefined,
      [],
      [{
        data: { tags: ['hidden'] }
      }]
    ];
    for (const locale of ['en', 'fr']) {
      for (const items of cases) {
        const html = environment.render(
          'partials/gcds-landing-links.njk',
          {
            locale,
            gcdsLandingItems: items,
            pathPrefix: ''
          }
        );
        const document = new JSDOM(html).window.document;
        expect(document.querySelector('.gcds-link-grid')).toBeNull();
        expect(document.querySelector('a').textContent.trim()).toMatch(
          locale === 'en' ? /contact page/ : /page de contact/
        );
      }
    }
  });

  async function readProductionLanding(locale, route) {
    return fs.readFile(
      path.join('_site', locale, route, 'index.html'),
      'utf8'
    );
  }
});
