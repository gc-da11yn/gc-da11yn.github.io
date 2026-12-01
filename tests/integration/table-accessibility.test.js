// cspell:ignore daccessibilite linformation

const fs = require('fs').promises;
const path = require('path');
const { execSync } = require('child_process');
const { JSDOM } = require('jsdom');

const migrationRoutes = [
  ['gcds-component-map', 1],
  ['gcds-delivery-strategy', 2],
  ['gcds-no-direct-replacement-analysis', 1],
  ['gcds-phased-implementation-plan', 2],
  ['gcds-shared-template-inventory', 4],
  ['gcds-wet-dependency-inventory', 17]
];

const bilingualRoutes = [
  {
    en: 'information-and-communication-technology-ict-accessibility-requirements',
    fr: 'exigences-en-matiere-de-technologies-de-linformation-et-des-communications-tic-accessibles',
    tables: 5
  },
  {
    en: 'accessibility-remediation-roadmap-template',
    fr: 'le-modele-de-feuille-de-route-pour-la-correction-des-problemes-daccessibilite',
    tables: 5
  },
  {
    en: 'useful-links',
    fr: 'liens-utiles',
    tables: 1
  }
];

function build() {
  execSync('rm -rf _site && npm run build', {
    stdio: 'pipe',
    env: { ...process.env, ELEVENTY_ENV: 'development' }
  });
}

describe('content table accessibility', () => {
  beforeAll(() => build());
  afterAll(() => build());

  test.each(migrationRoutes)(
    'names and scopes every table on /en/%s/',
    async (route, count) => {
      await expectAccessibleTables('en', route, count);
    }
  );

  test.each(bilingualRoutes)(
    'keeps table semantics in English and French for $en',
    async ({ en, fr, tables }) => {
      await Promise.all([
        expectAccessibleTables('en', en, tables),
        expectAccessibleTables('fr', fr, tables)
      ]);
    }
  );
});

async function expectAccessibleTables(locale, route, expectedCount) {
  const html = await fs.readFile(
    path.join('_site', locale, route, 'index.html'),
    'utf8'
  );
  const document = new JSDOM(html).window.document;
  const tables = [...document.querySelectorAll('main table')];

  expect(tables).toHaveLength(expectedCount);

  for (const table of tables) {
    const caption = table.querySelector(':scope > caption');
    const labelledBy = table.getAttribute('aria-labelledby');
    const ariaLabel = table.getAttribute('aria-label');

    expect(
      caption?.textContent.trim() || ariaLabel?.trim() || labelledBy
    ).toBeTruthy();

    if (labelledBy) {
      for (const id of labelledBy.trim().split(/\s+/)) {
        const label = document.getElementById(id);
        expect(label).not.toBeNull();
        expect(label?.textContent.trim()).not.toBe('');
      }
    }

    for (const header of table.querySelectorAll('thead th')) {
      expect(header.getAttribute('scope')).toBe('col');
    }

    expect(table.querySelectorAll('thead td')).toHaveLength(0);
  }
}
