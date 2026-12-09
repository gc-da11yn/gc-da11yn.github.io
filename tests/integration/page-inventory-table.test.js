const fs = require('fs').promises;
const path = require('path');
const { execSync } = require('child_process');
const { JSDOM } = require('jsdom');

const fixtures = [
  ['en', 'site-page-inventory', 101],
  ['fr', 'liste-des-pages-tableau', 88]
];

describe('GCDS page inventory table', () => {
  beforeAll(() => {
    execSync('rm -rf _site && npm run build', { stdio: 'pipe' });
  });

  test.each(fixtures)(
    'builds %s inventory data and fallback with matching records',
    async (locale, route, expectedRows) => {
      const html = await fs.readFile(
        path.join('_site', locale, route, 'index.html'),
        'utf8'
      );
      const document = new JSDOM(html).window.document;
      const rows = JSON.parse(
        document.querySelector('[data-gcds-table-data]').textContent
      );

      expect(rows).toHaveLength(expectedRows);
      expect(document.querySelectorAll(
        '.gcds-table-fallback tbody tr'
      )).toHaveLength(expectedRows);
      expect(document.querySelector(
        'gcds-table.gcds-table-component'
      )).not.toBeNull();
      expect(document.querySelectorAll(
        '.gcds-table-fallback th[scope="col"]'
      )).toHaveLength(9);
      expect(document.querySelectorAll(
        '.gcds-table-fallback tbody th[scope="row"]'
      )).toHaveLength(expectedRows);
      expect(html).toContain('/js/gcds-table.js');
      expect(html).toContain('/js/page-inventory-table.js');
      expect(document.querySelector('link[href*="wet-boew"]')).toBeNull();
      expect(document.querySelector('script[src*="jquery"]')).toBeNull();
    }
  );
});
