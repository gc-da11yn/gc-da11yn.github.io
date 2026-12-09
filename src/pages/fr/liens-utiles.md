---
title: Liens utiles
description: Cette page contient une liste de liens utiles pour le bureau d'accessibilité informatique de l'ESDC.
layout: layouts/gcds-base.njk
toggle: Useful Links
internalLinks: true
gcdsTable: true
usefulLinksTable: true
---


{% set gcdsTableConfig = {
  "id": "useful-links-table",
  "caption": usefulLinks[locale].caption,
  "columns": usefulLinks[locale].columns,
  "rows": usefulLinks[locale].rows,
  "pageSize": 10,
  "fallbackCount": "Affichage des 32 ressources"
} %}
{% include "partials/gcds-table.njk" %}
