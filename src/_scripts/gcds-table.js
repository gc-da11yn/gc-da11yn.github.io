async function initializeGcdsTables() {
  const instances = [...document.querySelectorAll('[data-gcds-table-instance]')];
  if (!instances.length) return;

  await customElements.whenDefined('gcds-table');

  for (const instance of instances) {
    const table = instance.querySelector('gcds-table');
    const dataNode = instance.querySelector('[data-gcds-table-data]');
    const columnsNode = instance.querySelector('[data-gcds-table-columns]');
    const tableId = instance.dataset.tableId;
    const controls = document.querySelector(
      `[data-gcds-table-controls="${tableId}"]`
    );
    if (!table || !dataNode || !columnsNode) continue;

    const allRows = JSON.parse(dataNode.textContent).map(normalizeRow);
    const allColumns = JSON.parse(columnsNode.textContent);
    table.columns = allColumns;
    table.data = allRows;

    if (controls) initializeControls(tableId, controls, table, allRows, allColumns);
  }
}

function normalizeRow(row) {
  return Object.fromEntries(Object.entries(row).map(([key, value]) => [
    key,
    Array.isArray(value)
      ? value.join(', ')
      : typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)
        ? value.slice(0, 10)
        : value ?? ''
  ]));
}

function initializeControls(tableId, controls, table, allRows, allColumns) {
  const status = document.querySelector(`[data-gcds-table-status="${tableId}"]`);
  const reset = controls.querySelector('[data-gcds-table-reset]');
  const locale = document.documentElement.lang === 'fr' ? 'fr' : 'en';
  const message = locale === 'fr'
    ? (count) => `${count} lignes affichées`
    : (count) => `Showing ${count} rows`;

  controls.hidden = false;
  update();
  controls.addEventListener('change', update);
  reset?.addEventListener('click', () => {
    for (const checkbox of controls.querySelectorAll('input[type="checkbox"]')) {
      checkbox.checked = true;
    }
    update();
  });

  function update() {
    const visibleColumns = new Set(
      [...controls.querySelectorAll('[name="columns"]:checked')].map((input) => input.value)
    );
    let rows = allRows;

    for (const group of controls.querySelectorAll('[data-filter-field]')) {
      const field = group.dataset.filterField;
      const allowed = new Set(
        [...group.querySelectorAll('input:checked')].map((input) => input.value)
      );
      rows = rows.filter((row) => allowed.has(row[field]));
    }

    table.columns = allColumns.filter((column) =>
      column.rowHeader || visibleColumns.has(column.field)
    );
    table.data = rows;
    if (status) status.textContent = message(rows.length);
  }
}

initializeGcdsTables();
