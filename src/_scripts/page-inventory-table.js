function initializePageInventory(event) {
  const instance = event.target.closest('[data-table-id="page-inventory-table"]');
  if (!instance) return;

  const { table, rows: allRows, columns: allColumns } =
    event.detail || instance.gcdsTableState;
  const controls = document.querySelector(
    '[data-gcds-table-controls="page-inventory-table"]'
  );
  const status = document.querySelector(
    '[data-gcds-table-status="page-inventory-table"]'
  );
  const reset = controls?.querySelector('[data-gcds-table-reset]');
  if (!controls) return;

  const locale = document.documentElement.lang === 'fr' ? 'fr' : 'en';
  const message = locale === 'fr'
    ? (count) => `${count} pages affichées`
    : (count) => `Showing ${count} pages`;

  controls.hidden = false;
  update();
  controls.addEventListener('change', update);
  reset?.addEventListener('gcdsClick', () => {
    for (const checkbox of controls.querySelectorAll('input[type="checkbox"]')) {
      checkbox.checked = true;
    }
    update();
  });

  function update() {
    const visibleColumns = new Set(
      [...controls.querySelectorAll('[name="columns"]:checked')]
        .map((input) => input.value)
    );
    const visibleKinds = new Set(
      [...controls.querySelectorAll('[name="pageKind"]:checked')]
        .map((input) => input.value)
    );
    const rows = allRows.filter((row) => visibleKinds.has(row.pageKind));

    table.columns = allColumns.filter((column) =>
      column.rowHeader || visibleColumns.has(column.field)
    );
    table.data = rows;
    if (status) status.textContent = message(rows.length);
  }
}

document.addEventListener('gcds-table-ready', initializePageInventory);

const currentInventoryTable = document.querySelector(
  '[data-table-id="page-inventory-table"]'
);
if (currentInventoryTable?.dataset.gcdsTableReady === 'true') {
  initializePageInventory({
    target: currentInventoryTable,
    detail: currentInventoryTable.gcdsTableState
  });
}
