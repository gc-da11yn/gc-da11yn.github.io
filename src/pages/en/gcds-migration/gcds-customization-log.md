---
title: GCDS Custom CSS and JavaScript Log
description: Plain-language record of site-specific CSS and JavaScript used during the GCDS migration, including the reason and removal plan.
toc: true
---

<!-- cspell:ignore fieldsets lang-href skip-to-href tagfilter workarounds -->

This log records site-owned CSS and JavaScript added around the GC Design System (GCDS). Its purpose is to help the implementation team explain each customization and remove it when GCDS, a native HTML pattern, or a shared toolkit pattern can replace it.

Do not edit files inside `node_modules/@gcds-core/` or replace the GCDS base CSS or JavaScript. Use the options below in this order:

1. Configure the documented GCDS component.
2. Use GCDS design tokens or CSS Shortcuts.
3. Use semantic native HTML.
4. Add a small, documented site-owned customization only when the first three options do not provide the required behavior.
5. Record why the customization exists, its accessibility impact, and the condition for removing it.

## Current summary

- Site-owned GCDS CSS: `src/_scss/gcds-foundation.scss`
- Site-owned GCDS JavaScript: none
- Site-owned icon dependency: Font Awesome 5.8.1, retained only for verified gaps in the current GCDS icon set
- Purpose of the current CSS: keep native fallbacks available before component upgrade and present migrated secondary interfaces without recreating WET
- Production GCDS base assets: not modified

## How to add an entry

Add a new section for each customization using the following fields:

- **Status**: Active, proposed, or removable
- **Related issue**: GitHub issue that owns the change
- **Files**: Site-owned files containing the customization
- **GCDS option checked**: Component attributes, slots, tokens, or CSS Shortcuts already considered
- **Why it is needed**: Gap the customization solves
- **What changed**: Plain-language description
- **Accessibility impact**: Keyboard, screen reader, language, reflow, or no-JavaScript behavior
- **Removal condition**: Change that would let the customization be removed

## Icon library and GCDS gap policy

### Status

Active, with unsupported icons reviewed individually as they are migrated

### Related issue

[Migrate remaining inline content dependencies #825](https://github.com/gc-da11yn/gc-da11yn.github.io/issues/825)

### Files

- `src/_includes/partials/head.njk`
- `src/_includes/partials/contribute.njk`
- `src/_includes/partials/download.njk`
- `src/_includes/partials/office-toc.njk`
- `src/_includes/partials/pageListLink.njk`
- `src/_includes/partials/pageListTable.njk`
- Content files that contain Font Awesome classes

### GCDS option checked

The [GCDS Icon component](https://design-system.canada.ca/en/components/icon/) supports:

- Information and state icons: `info-circle`, `warning-triangle`, `exclamation-circle`, and `checkmark-circle`
- Direction and disclosure icons: `arrow-up`, `arrow-down`, `arrow-up-down`, and the four `chevron-*` names
- Action icons: `close`, `download`, `email`, `external`, `filter`, `phone`, `search`, `sort`, and `tune`

Use `<gcds-icon>` for a verified direct match. This covers existing search, download, email, external-link, exclamation, filter, sorting, and related action icons.

### Why it is needed

GCDS does not currently provide every visual identity used by the toolkit. Font Awesome remains useful for unsupported content or product icons, including GitHub, source code, discussion, thumbs-up and thumbs-down, Office and PDF file types, Visio, checklist, tools, server, report, and similar content-specific symbols.

A GCDS icon must not be assigned an unsupported `name`, and a different available symbol must not be substituted when it changes the meaning. An icon should be removed as redundant when adjacent visible text already communicates the complete message.

### What changed

Font Awesome is classified as an external icon dependency with a narrow exception policy:

1. Use a GCDS icon when the official component provides the required meaning.
2. Use native text, a link, or CSS when no separate icon is necessary.
3. Retain Font Awesome only when an unsupported visual identity remains intentionally useful.
4. Record each retained icon family as a GCDS gap when the owning page or partial is migrated.
5. Do not load WET and GCDS framework assets together merely to obtain the Font Awesome stylesheet; future GCDS pages that need a Font Awesome gap must load only the isolated, versioned icon dependency approved for that page.

The current Font Awesome 5.8.1 stylesheet on WET pages remains outside this GCDS policy until the owning interface is migrated. A GCDS page must not inherit that WET stylesheet through a shared legacy head.

### Accessibility impact

- Icons supplement visible localized text; the icon is never the only means of conveying a file type, action, state, warning, or link purpose.
- Decorative icons remain hidden from the accessibility tree. Meaningful or standalone icons require a localized accessible name and are reviewed as controls, not decoration.
- GCDS icons require JavaScript to upgrade, so essential actions and information must retain native HTML text when JavaScript is unavailable.
- Existing icon colours require 3:1 non-text contrast when needed to understand the information or control.
- Tests for migrated interfaces verify that missing icons do not remove names, file types, link purposes, keyboard access, or no-JavaScript content.

### Removal condition

Remove an individual Font Awesome exception when GCDS adds an equivalent supported icon, the icon becomes redundant, or an accessible local replacement is approved without changing meaning. Remove the Font Awesome dependency entirely only after source and generated-output inventories confirm that no documented exception remains.

## Header fallback visibility

### Status

Active

### Related issue

[Migrate header and custom site navigation #813](https://github.com/gc-da11yn/gc-da11yn.github.io/issues/813)

### Files

- `src/_scss/gcds-foundation.scss`
- `src/_includes/partials/gcds-header.njk`
- `src/_includes/partials/pe-site-nav.njk`

### GCDS option checked

The header uses the documented `lang-href` and `skip-to-href` attributes, the `search` slot, the default Government of Canada signature, and `<gcds-side-nav>`.

### Why it is needed

GCDS web components need JavaScript to register and render their enhanced interface. Essential navigation, search, and language links must remain available when JavaScript is disabled or the component module does not load.

### What changed

The site shows native signature, search, language, and navigation fallbacks by default. After the related GCDS custom elements register, the selectors hide only the duplicated fallback versions. The GCDS component remains the enhanced presentation.

### Accessibility impact

- Native navigation, forms, links, and landmarks remain available without JavaScript.
- The fallback has descriptive labels and list semantics.
- Tests verify that fallback links and search remain visible when GCDS does not upgrade.
- No custom keyboard behavior was added to recreate a web-component interaction.

### Removal condition

Remove these selectors if a supported GCDS progressive-enhancement API guarantees the essential controls remain available as native light-DOM content without JavaScript.

## Native skip-link fallback

### Status

Active

### Related issue

[Migrate header and custom site navigation #813](https://github.com/gc-da11yn/gc-da11yn.github.io/issues/813)

### Files

- `src/_scss/gcds-foundation.scss`
- `src/_includes/layouts/gcds-base.njk`

### GCDS option checked

The upgraded header uses the documented `skip-to-href="#main-content"` attribute. The GCDS component supplies its own skip-to-content link.

### Why it is needed

Before JavaScript registers `<gcds-header>`, its skip-to-content link is unavailable. The native fallback link keeps the page bypass mechanism available in that state.

### What changed

The native link is positioned off-screen and appears when focused. Once `<gcds-header>` registers, the site hides the native fallback so users receive only the GCDS skip link.

### Accessibility impact

- The fallback is the first focusable item before component upgrade.
- Its target is the single native `<main>` element.
- Keyboard tests verify focus appears on the link and moves to `<main>`.
- GCDS supplies the enhanced skip link after registration.

### Removal condition

Remove the fallback if the GCDS header renders a usable native skip link before JavaScript registration or if the site adopts another documented GCDS primitive with the same no-JavaScript behavior.

## Native fallback list reset

### Status

Active

### Related issue

[Migrate header and custom site navigation #813](https://github.com/gc-da11yn/gc-da11yn.github.io/issues/813)

### Files

- `src/_scss/gcds-foundation.scss`
- `src/_includes/partials/pe-site-nav.njk`

### GCDS option checked

`<gcds-side-nav>` is used for the enhanced navigation. CSS Shortcuts do not provide the small native-list reset required by the fallback.

### Why it is needed

The no-JavaScript fallback uses a standard list. Default browser list markers and spacing do not match the navigation treatment.

### What changed

The stylesheet removes the fallback list's default margin, padding, and markers. It does not change GCDS component internals.

### Accessibility impact

The list remains a native list with six semantic links. Only visual browser defaults are removed; list and link semantics are unchanged.

### Removal condition

Remove the override if the native fallback can use an existing toolkit or GCDS CSS Shortcut that provides the same result.

## Breadcrumb fallback layout

### Status

Active

### Related issue

[Migrate header and custom site navigation #813](https://github.com/gc-da11yn/gc-da11yn.github.io/issues/813)

### Files

- `src/_scss/gcds-foundation.scss`
- `src/_includes/partials/gcds-breadcrumbs.njk`
- `src/_includes/partials/pe-breadcrumbs.njk`

### GCDS option checked

The enhanced state uses `<gcds-breadcrumbs>` in the documented header `breadcrumb` slot. GCDS supplies the breadcrumb presentation and Canada.ca root link.

### Why it is needed

The breadcrumb fallback must remain available before component registration or when JavaScript is disabled.

### What changed

The stylesheet presents the native ordered list as a wrapping horizontal trail and removes browser list markers. It does not change GCDS breadcrumb markup.

### Accessibility impact

The fallback retains one named navigation landmark and ordered links. The enhanced state uses the GCDS breadcrumb component. Tests verify both GCDS and fallback states.

### Removal condition

Remove the customization if GCDS provides a native pre-upgrade breadcrumb fallback with equivalent semantics and presentation.

## Footer fallback visibility and layout

### Status

Active

### Related issue

[Migrate footer and contextual links #814](https://github.com/gc-da11yn/gc-da11yn.github.io/issues/814)

### Files

- `src/_scss/gcds-foundation.scss`
- `src/_includes/partials/gcds-footer.njk`
- `src/_includes/layouts/gcds-base.njk`

### GCDS option checked

The enhanced footer uses the documented full display, contextual heading, and contextual-links property. GCDS supplies the Government of Canada identity and standard government, theme, and corporate links.

### Why it is needed

GCDS needs JavaScript to register `<gcds-footer>` and create its footer landmark. A native fallback keeps the contextual and standard footer links available before component upgrade or without JavaScript.

### What changed

The stylesheet hides the GCDS host before registration, presents a native full-footer fallback, and removes that fallback after the component registers. Only fallback spacing, wrapping, and duplicate-content visibility are customized.

### Accessibility impact

- The enhanced and fallback states each expose one content-information landmark.
- Contextual and corporate links remain native links in both states.
- The fallback list wraps without horizontal scrolling at narrow viewports.
- No custom keyboard or screen-reader behavior is added.

### Removal condition

Remove the customization if GCDS provides a usable native light-DOM footer and its contextual links before JavaScript registration.

## Date-modified fallback

### Status

Active

### Related issue

[Complete and approve parallel page shell #815](https://github.com/gc-da11yn/gc-da11yn.github.io/issues/815)

### Files

- `src/_scss/gcds-foundation.scss`
- `src/_includes/layouts/gcds-base.njk`
- `src/_includes/partials/gcds-date-modified.njk`
- `eleventy/plugins/filters-plugin.js`

### GCDS option checked

The enhanced state uses the supported `<gcds-date-modified>` component and its localized label. The date comes from the existing `page.date` source.

### Why it is needed

The GCDS component requires JavaScript to register and render its visible date label and semantic definition list. A native fallback keeps the localized modification date and its label available before upgrade and without JavaScript.

### What changed

The page renders the localized date in GCDS light DOM and a native definition list containing a machine-readable `<time>`. The fallback is hidden only after the custom element registers.

### Accessibility impact

- The visible date and label remain available without JavaScript.
- The fallback uses native definition-list and time semantics.
- The enhanced component supplies the same localized English or French text.
- The existing `page.date` source remains the single date input.

### Removal condition

Remove the fallback CSS and native definition list if a supported GCDS API preserves the visible label and date before JavaScript registration.

## Main grid reflow

### Status

Active

### Related issue

[Complete and approve parallel page shell #815](https://github.com/gc-da11yn/gc-da11yn.github.io/issues/815)

### Files

- `src/_scss/gcds-foundation.scss`
- `src/_includes/layouts/gcds-base.njk`

### GCDS option checked

The shell uses the GCDS page container and grid. The existing `<gcds-side-nav>` responsive threshold remains unchanged.

### Why it is needed

A grid item's default minimum width can be wider than its available track when long page titles or zoomed content approaches a narrow layout.

### What changed

The stable `<main>` target can shrink below its min-content width, and long words wrap inside the content column.

### Accessibility impact

The shell remains readable without horizontal scrolling at narrow widths and high zoom. Reading order and focus behavior are unchanged.

### Removal condition

Remove the two overrides if a GCDS container or grid update prevents grid-item min-content overflow with equivalent narrow-layout behavior.

## Migrated page-content list presentation

### Status

Active

### Related issue

[Migrate remaining inline content dependencies #825](https://github.com/gc-da11yn/gc-da11yn.github.io/issues/825)

### Files

- `src/_scss/gcds-foundation.scss`
- `tests/playwright/gcds-page-families.spec.js`

### GCDS option checked

Migrated prose retains semantic native `<ul>`, `<ol>`, `<li>`, `<dl>`, `<dt>`, and `<dd>` elements. GCDS CSS Shortcuts do not replace the browser list reset or restore the expected relationships for Markdown-generated content.

### Why it is needed

The GCDS CSS reset removes list markers, default indentation, and spacing. Without a site-owned content override, native Markdown lists visually appear as unrelated paragraphs, and nested-list hierarchy is not distinguishable.

### What changed

The stylesheet restores disc markers and indentation for unordered lists, decimal markers for ordered lists, nested-list spacing, and definition-list spacing only inside `.gcds-page-content`. Navigation, breadcrumb, footer, role, Office, and page-family lists keep their intentional presentation rules.

### Accessibility impact

- Native list and definition-list markup remains unchanged.
- Visible markers and indentation communicate nested relationships.
- Content lists remain readable when JavaScript is disabled or a GCDS component fails to register.
- Playwright coverage verifies markers, outside marker positioning, indentation, native list-item roles, no-JavaScript behavior, failed-upgrade behavior, and reflow at 320 CSS pixels, 200%, and 400%.
- The scoped selector does not change shell navigation list presentation.

### Removal condition

Remove or reduce these rules if GCDS provides a documented global content-list default or a supported content wrapper that restores native list presentation without affecting navigation and fallback lists.

## Do and don't content comparison layout

### Status

Active

### Related issue

[Migrate remaining inline content dependencies #825](https://github.com/gc-da11yn/gc-da11yn.github.io/issues/825)

### Files

- `src/_scss/gcds-foundation.scss`
- The six Markdown pages under `src/pages/en/design-accessible-services/`
- The six Markdown pages under `src/pages/fr/principes-de-conception-pour-des-services-accessibles/`

### GCDS option checked

The pages use the documented `checkmark-circle` and `close` values from the `<gcds-icon>` component. The visible H2 text supplies the full localized meaning, so both icons are decorative. The content grid uses native `section`, heading, list, and CSS Grid semantics rather than a content card or custom component.

### Why it is needed

The GCDS layout does not provide the Bootstrap `row` and `col-md-6` classes previously used for each paired recommendation list. The Do and Don't sections need a simple responsive relationship after the WET styles are removed.

### What changed

The twelve bilingual pages now use one `.gcds-do-dont-grid` container with two semantic sections. The layout stacks at narrow widths and becomes two equal columns at 48 rem. WET Bootstrap and Font Awesome heading classes were removed, and the headings use decorative GCDS icons with the existing visible labels.

### Accessibility impact

- The document order remains Do or À faire first, followed by Don't or the French equivalent.
- Each section retains one native H2 and list.
- The icon contributes no accessible name; the visible heading remains the complete name.
- The content remains readable if icon JavaScript is unavailable.
- Playwright verifies both columns, 320 CSS pixel reflow, failed GCDS upgrade, PDF links, and English/French structural parity.

### Removal condition

Remove or replace the site-owned grid rules if a documented GCDS or CSS Shortcut pattern provides the same native two-section relationship without additional JavaScript or loss of the no-JavaScript baseline. Reassess the icon choice if GCDS adds a more specific recommendation icon.

## Page inventory table enhancement

### Status

Active

### Related issue

[Migrate remaining inline content dependencies #825](https://github.com/gc-da11yn/gc-da11yn.github.io/issues/825)

### Files

- `eleventy/plugins/collections-plugin.js`
- `src/_includes/partials/pageListTable.njk`
- `src/_scripts/gcds-table.js`
- `src/_scss/gcds-foundation.scss`

### GCDS option checked

The page inventory uses `<gcds-table>` for filtering, sorting, and pagination. The Eleventy collection supplies one canonical localized record set for the enhanced table and native fallback. Page titles are row headers in both states. Column and page-type controls remain native HTML because GCDS table controls only manage the table renderer.

### Why it is needed

The previous WET inventory combined `wb-tagfilter`, `wb-tables`, modal definitions, and column controls. The GCDS table replaces table rendering, but the shared `gcds-table.js` adapter connects optional external controls to the configured `columns` and `data` properties.

### What changed

The inventory and Useful Links both render through `partials/gcds-table.njk`. The shared adapter keeps required row-header columns fixed, initializes every table instance, supports optional external filters, and announces the resulting count.

### Accessibility impact

- The native fallback exposes every record and all column headers without JavaScript.
- Page titles are row headers in the native and enhanced states.
- The title column cannot be hidden, so the control state matches the rendered table.
- Definitions use native disclosure behavior rather than a modal.
- Result counts use a polite localized live region.
- The GCDS table supplies localized sorting and pagination controls.

### Removal condition

Remove the adapter if GCDS adds supported external column-selection and row-filter APIs that preserve a complete native fallback. Remove the fallback only after a verified platform guarantee that all inventory records remain available without JavaScript or component registration.

## Useful Links table enhancement

### Status

Active

### Related issue

[Migrate remaining inline content dependencies #825](https://github.com/gc-da11yn/gc-da11yn.github.io/issues/825)

### Files

- `src/_data/usefulLinks.json`
- `src/_scss/gcds-foundation.scss`
- `src/pages/en/useful-links.md`
- `src/pages/fr/liens-utiles.md`
- `src/_includes/layouts/gcds-base.njk`

### GCDS option checked

The installed 1.7.1 package provides `<gcds-table>`. The source of truth remains a native `<table>` with a direct `<caption>`, scoped column headers, and all 32 data rows. Once GCDS registers, a small adapter reads that native table into the component's documented `columns` and `data` properties, then replaces the fallback. The enhanced interface uses the component's built-in filter, sort, pagination, and responsive table behavior rather than a custom ARIA grid.

### Why it is needed

The former `wb-tables` enhancement supplied search, sorting, and pagination for the bilingual Useful Links pages. The GCDS layout cannot load WET and GCDS assets together, and no GCDS JavaScript currently replaces those table behaviors.

### What changed

One bilingual JSON data source supplies both outputs. The page builds a native fallback table from the JSON and passes the same `columns` and `rows` arrays to `<gcds-table>` at build time. A slotted title-link template preserves real links in the enhanced cells. No page-specific browser adapter is required.

If JavaScript is disabled or the GCDS module is blocked, all 32 links remain visible in the server-rendered fallback. CSS hides the fallback only after `<gcds-table>` is defined.

### Accessibility impact

- The native table, caption, links, and column headers remain available without JavaScript.
- GCDS supplies localized search, sorting, pagination, result messaging, responsive behavior, and keyboard interaction from the supported component.
- The native fallback retains a direct caption and scoped headers.
- The enhanced title cells remain native links through the documented cell slot and binding contract.
- The containing region remains named and focusable in the fallback state.
- Tests cover English and French, JavaScript disabled, blocked enhancement, sorting, search, no-results, pagination, and 320 CSS pixel reflow.

### Removal condition

Remove this build-time table source when a supported GCDS or shared toolkit table enhancement provides equivalent progressive enhancement, full no-JavaScript content, localized status messages, keyboard focus behavior, and sorting/search/pagination semantics. Re-evaluate the page-size behavior if the resource count or product requirements change.

## Notice fallback visibility and presentation

### Status

Active

### Related issue

[Migrate Notices and Archived-Content State #816](https://github.com/gc-da11yn/gc-da11yn.github.io/issues/816)

### Files

- `src/_scss/gcds-foundation.scss`
- `src/_includes/partials/gcds-notice.njk`
- `src/_includes/partials/pe-notice.njk`

### GCDS option checked

The enhanced state uses the supported `<gcds-notice>` notice roles, localized title, and heading-level attributes. The notice content remains native light-DOM HTML.

### Why it is needed

`<gcds-notice>` requires JavaScript before it can render its localized title and notice icon. A native fallback keeps the complete message visible when JavaScript is disabled or component registration fails.

### What changed

Each enhanced notice is followed by one native `section` containing the localized role, heading, and content. Site-owned CSS hides the enhanced host until registration and then removes the duplicate fallback. The fallback is visually distinguished with a border and background.

### Accessibility impact

- Static messages have no live alert or `aria-live` semantics.
- Enhanced and fallback states preserve heading levels, localized names, native lists, and links.
- The fallback remains readable and keyboard operable without JavaScript.
- Long messages wrap at narrow widths and follow the page heading in reading order.
- Focus behavior uses native links only.

### Removal condition

Remove the fallback markup and visibility CSS if GCDS preserves the notice title, message, semantics, and native links in light DOM before JavaScript registration.

## Secondary navigation and download layout

### Status

Active

### Related issue

[Migrate Secondary Navigation and Downloads #817](https://github.com/gc-da11yn/gc-da11yn.github.io/issues/817)

### Files

- `src/_scss/gcds-foundation.scss`
- `src/_includes/layouts/gcds-base.njk`
- `src/_includes/partials/gcds-on-this-page.njk`
- `src/_includes/partials/gcds-office-toc.njk`
- `src/_includes/partials/gcds-download.njk`
- `src/_data/gcdsSecondaryUi.js`

The English and French fixtures are `src/pages/gcds-preview/en-secondary-ui.md` and `src/pages/gcds-preview/fr-secondary-ui.md`. The focused verification lives in `tests/integration/build-validation.test.js` and `tests/playwright/gcds-secondary-ui.spec.js`; those files are test coverage rather than production customizations.

### GCDS option checked

The component map recommends native navigation and download links for these supporting interfaces. The implementation also checked the available GCDS grid and text utilities, but retained native light-DOM lists and links for the complete no-JavaScript baseline.

### Why it is needed

Native links and lists provide the required semantics, but need a small amount of site-owned layout CSS for peer-document link groups and visible download metadata. The former GCWeb and Bootstrap classes are not available in GCDS fixtures.

### What changed

The stylesheet adds wrapping grid and spacing rules and a visible border for download links and Office peer-document links. It uses no custom behavior, icon fonts, fixed widths, or hidden essential content.

### Accessibility impact

- Secondary navigation remains native and labelled in enhanced, no-JavaScript, and failed-upgrade states.
- Download metadata remains visible as text without icons.
- Long English and French names wrap at 320 CSS pixels and high zoom.
- Current-page state is exposed with `aria-current="page"` and visible text.
- Forced-colour mode keeps native links, underlines, focus indicators, and borders available.

### Removal condition

Remove or reduce these rules if GCDS CSS Shortcuts or a documented GCDS component provides equivalent native-light-DOM semantics, responsive layout, and visible metadata without hiding the no-JavaScript baseline.

## Page-family grid and list layout

### Status

Active

### Related issue

[Migrate Landing, Collection, Update, and Role Templates #818](https://github.com/gc-da11yn/gc-da11yn.github.io/issues/818)

### Files

- `src/_scss/gcds-foundation.scss`
- `src/_includes/partials/gcds-collections.njk`
- `src/_includes/partials/gcds-about.njk`
- `src/_includes/partials/gcds-updates.njk`
- `src/_includes/partials/gcds-landing-links.njk`
- `src/_includes/partials/gcds-role-mini-toc.njk`
- `src/_includes/partials/gcds-role-group-sections.njk`

### GCDS option checked

The page-family content uses native headings, semantic lists, and links within the GCDS page-shell grid. The component map and doormat analysis confirmed that these grouped links are navigation patterns, not verified card previews. The page-family lists use native CSS Grid directly to avoid inheriting the shell's desktop column ratio through a nested GCDS grid.

### Why it is needed

GCDS grid styles the upgraded container, but semantic list markup remains responsible for document relationships and the complete baseline before component registration. A small site-owned rule supplies the responsive grid on that list and keeps the native baseline usable when GCDS JavaScript is disabled or fails to load.

### What changed

The stylesheet turns page-family lists into a one-column layout that becomes two columns at 48 rem. It removes browser list markers without removing list semantics, preserves flexible item widths, wraps role mini-navigation, and keeps links underlined in forced-colour mode.

### Accessibility impact

- Heading levels and list relationships remain available in enhanced, no-JavaScript, and failed-upgrade states.
- English and French fixtures preserve the same structural relationships and existing data.
- Links and labels preserve native list semantics at every breakpoint without redundant ARIA.
- The layout reflows at 320 CSS pixels and at 200% and 400% zoom without equal-height JavaScript.
- Focus indicators use native browser behavior.

### Removal condition

Remove or reduce these rules if GCDS provides a documented responsive grid pattern that preserves semantic list children before and after component registration without site-owned layout CSS.

## Custom JavaScript

No site-owned browser JavaScript has been added for the GCDS foundation or shell. The `localizedDate` Eleventy filter runs only during the build and is not shipped to users. Playwright JavaScript files in `tests/playwright/` are test code and are not shipped to users.

Future custom JavaScript must be documented here with:

- the existing user behavior it preserves;
- why native HTML and GCDS cannot provide that behavior;
- the smallest supported interaction model;
- keyboard and screen-reader behavior;
- the no-JavaScript baseline;
- a removal or replacement condition.
