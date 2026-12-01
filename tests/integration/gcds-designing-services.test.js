// cspell:ignore decran donts lautisme

const fs = require('fs').promises;
const path = require('path');
const { execSync } = require('child_process');
const { JSDOM } = require('jsdom');

const routePairs = [
  [
    'designing-for-users-of-screen-readers',
    'concevoir-pour-les-utilisateurs-de-revues-decran'
  ],
  [
    'designing-for-users-on-the-autism-spectrum',
    'concevoir-pour-les-utilisateurs-dans-le-spectre-de-lautisme'
  ],
  [
    'designing-for-users-who-are-deaf-or-hard-of-hearing',
    'concevoir-pour-les-utilisateurs-sourds-ou-malentendants'
  ],
  [
    'designing-for-users-with-cognitive-disabilities',
    'principes-de-conception-pour-les-utilisateurs-avec-handicap-cognitif'
  ],
  [
    'designing-for-users-with-low-vision',
    'concevoir-pour-les-utilisateurs-malvoyants'
  ],
  [
    'designing-for-users-with-physical-or-motor-disabilities',
    'concevoir-pour-les-utilisateurs-avec-un-handicap-physique-ou-moteur'
  ]
];

const courseRoutePair = [
  'dos-and-donts-for-developing-online-courses',
  'a-faire-et-a-ne-pas-faire-pour-developper-des-cours-en-ligne'
];

function build() {
  execSync('rm -rf _site && npm run build', {
    stdio: 'pipe',
    env: { ...process.env, ELEVENTY_ENV: 'dev' }
  });
}

describe('GCDS designing accessible services pages', () => {
  beforeAll(() => build());
  afterAll(() => build());

  test.each(routePairs)(
    'renders /en/%s/ and /fr/%s/ with GCDS structure and parity',
    async (enRoute, frRoute) => {
      const pages = await Promise.all([
        readPage('en', enRoute),
        readPage('fr', frRoute)
      ]);

      const structures = pages.map(({ html, document }) => {
        const grid = document.querySelector('.gcds-do-dont-grid');

        expect(document.querySelectorAll('main')).toHaveLength(1);
        expect(document.querySelectorAll('main h1')).toHaveLength(1);
        expect(grid).not.toBeNull();
        expect(grid.querySelectorAll(':scope > section')).toHaveLength(2);
        expect(grid.querySelectorAll(':scope > section > h2')).toHaveLength(2);
        expect(grid.querySelectorAll(':scope > section > ul')).toHaveLength(2);
        expect(document.querySelectorAll('main a[download]')).toHaveLength(1);
        expect(html).not.toMatch(
          /wet-boew|jquery|fontawesome|class="[^"]*(?:row|col-md-6|fa-thumbs)[^"]*"/
        );

        const icons = [...grid.querySelectorAll('gcds-icon')];
        expect(icons.map((icon) => icon.getAttribute('name'))).toEqual([
          'checkmark-circle',
          'close'
        ]);
        for (const icon of icons) {
          expect(icon.getAttribute('aria-hidden')).toBe('true');
        }

        return {
          headings: [...grid.querySelectorAll(':scope > section > h2')]
            .map((heading) => heading.textContent.trim()),
          listCounts: [...grid.querySelectorAll(':scope > section > ul')]
            .map((list) => list.querySelectorAll(':scope > li').length)
        };
      });

      expect(structures[0].headings).toHaveLength(2);
      expect(structures[1].headings).toHaveLength(2);
      expect(structures[0].listCounts).toEqual(structures[1].listCounts);
    }
  );

  test('renders the online-course guidance with GCDS Do and Don\'t structure', async () => {
    const pages = await Promise.all([
      readPage('en', courseRoutePair[0]),
      readPage('fr', courseRoutePair[1])
    ]);

    for (const { html, document } of pages) {
      const grid = document.querySelector('.gcds-do-dont-grid');
      expect(document.querySelectorAll('main')).toHaveLength(1);
      expect(document.querySelectorAll('main h1')).toHaveLength(1);
      expect(grid.querySelectorAll(':scope > section')).toHaveLength(2);
      expect(grid.querySelectorAll(':scope > section > h2')).toHaveLength(2);
      expect(grid.querySelectorAll(':scope > section > ul')).toHaveLength(2);
      expect(html).not.toMatch(
        /wet-boew|jquery|fontawesome|class="[^"]*(?:row|col-md-6|fa-thumbs)[^"]*"/
      );
    }
  });

  test('retains development Sa11y in the GCDS shell', async () => {
    const { html } = await readPage(
      'en',
      'designing-for-users-of-screen-readers'
    );
    expect(html).toContain('Sa11y.Lang.addI18n');
    expect(html).toContain('sa11y@4.4.1');
  });
});

async function readPage(locale, route) {
  const html = await fs.readFile(
    path.join('_site', locale, route, 'index.html'),
    'utf8'
  );
  return {
    html,
    document: new JSDOM(html).window.document
  };
}
