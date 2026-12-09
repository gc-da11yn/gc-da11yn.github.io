---
title: Useful Links
description: This page contains a list of key links for ESDC's IT Accessibility Office.
layout: layouts/gcds-base.njk
toggle: Liens utiles
internalLinks: true
gcdsTable: true
---


{% set gcdsTableConfig = {
  "id": "useful-links-table",
  "caption": usefulLinks[locale].caption,
  "columns": usefulLinks[locale].columns,
  "rows": usefulLinks[locale].rows,
  "pageSize": 10,
  "fallbackCount": "Showing all 32 resources"
} %}
{% include "partials/gcds-table.njk" %}
