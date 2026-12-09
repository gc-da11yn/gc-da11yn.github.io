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

    instance.dataset.gcdsTableReady = 'true';
    table.dataset.gcdsTableReady = 'true';
    instance.gcdsTableState = { table, rows: allRows, columns: allColumns };
    instance.dispatchEvent(new CustomEvent('gcds-table-ready', {
      bubbles: true,
      detail: { table, rows: allRows, columns: allColumns }
    }));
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

initializeGcdsTables();
