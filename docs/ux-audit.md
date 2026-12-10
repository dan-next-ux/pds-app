# PDS app: UX and accessibility audit

**Date:** 8 December 2026
**Scope:** the whole prototype: Overview, Create, Compare, Estimate, Size and Contract, and all seven item tabs (Supplier to Style Admin). It covers the sidebar, the header, popovers and toasts.
**Standard:** WCAG 2.2 at level AAA, plus WAI-ARIA Authoring Practices 1.2, GOV.UK and Nielsen Norman Group usability heuristics, and Material Design guidance on target size.

## How the audit was done

- **Automated testing.** axe-core 4.14 ran on all 13 pages with every WCAG 2.0, 2.1 and 2.2 rule, A to AAA, plus best practices. It found 9 kinds of failure; 6 of them turned up across all 13 pages.
- **Manual testing.** A keyboard tab-through of the Overview, checks of focus visibility, reflow at 320px, the text-spacing override from success criterion (SC) 1.4.12, and reduced-motion emulation.
- **Measurement.** Target sizes were measured on each page, and contrast ratios were worked out from the theme palette.
- **Code review.** Checks for semantics, states and copy that automated tools can't judge.

All results are from a 1440 × 900 Chrome viewport unless stated.

### How severe each finding is

| Level | Meaning |
| --- | --- |
| **Critical** | Blocks a task for some users, or fails WCAG level A or AA |
| **High** | Fails AA, or causes errors or confusion in a core task |
| **Medium** | Fails AAA, or adds noticeable friction |
| **Low** | Polish, consistency or best practice |

## Summary

| Area | Critical | High | Medium | Low |
| --- | --- | --- | --- | --- |
| Accessibility | 5 | 4 | 10 | 4 |
| User interface | 0 | 3 | 4 | 5 |
| Information architecture | 0 | 2 | 4 | 2 |

**Fix these first:**

1. Keyboard focus can't be seen (A1).
2. The layout doesn't adapt to small screens or zoom (A2).
3. Faint text, field borders and status colours fail contrast (A3 to A5).
4. Status is shown by colour alone (A6).
5. Sidebar items become unreachable on short screens (U1).
6. There's no record of what has changed and not been saved (I1).

---

## 1. Accessibility

### A1. Keyboard focus isn't visible on most controls. Critical

**Status: fixed on 9 December 2026.** A global focus ring is now set in `src/theme/core/components/index.js`. It's white on dark surfaces, and text fields keep their 2px border instead.

- **Where:** every button, sidebar link, header icon, legend button, toolbar button and select. That came to 31 of the 45 tab stops on the Overview.
- **Standard:** 2.4.7 Focus Visible (AA); 2.4.13 Focus Appearance (AAA).
- **Evidence:** focused elements have no outline or box shadow. MUI's only focus cue is a ripple pulse, which is hard to see. On a sidebar link, focus looks identical to the "current page" highlight, so a keyboard user can't tell where they are. Only native links and checkboxes show the browser's own ring.
- **Fix:**
  - Add one theme-wide focus style for `.Mui-focusVisible` and `:focus-visible`. Use a solid outline at least 2px thick with a 2px offset, at 3:1 contrast against both the control and the surface behind it. For example, `text.primary` on light surfaces and `common.white` in the sidebar.
  - Make sure the focus style looks different from the selected and active styles.

### A2. The layout doesn't reflow at 320px or 400% zoom. Critical

- **Where:** every page.
- **Standard:** 1.4.10 Reflow (AA); 1.4.4 Resize Text (AA).
- **Evidence:** at a 320px viewport, the sidebar stays 280px wide and leaves the content area 40px. The page then scrolls sideways to 591px.
- **Fix:**
  - Below the `lg` breakpoint, collapse the sidebar into a menu that opens from a header button, using a MUI `Drawer` with `variant="temporary"`.
  - Stack the 8 + 4 column grids into one column. This already happens at `xs` and needs checking.
  - Let wide tables scroll inside their own container, with the first column fixed in place. They already scroll; only the page itself must not.

### A3. Secondary and faint text fails contrast. Critical

**Status: fixed on 9 December 2026.**

- `text.secondary` is now #454F5B.
- `text.disabled` is no longer used for information.
- The legend opacity has been removed.
- Status text uses the `darker` shades.
- Tabs now use `text.primary`.

The axe contrast scan now flags only the two viewer avatars, which are covered by A5.

- **Where:**
  - Item details lines in tables, such as "G21274 • Berry Red • £45.00", and placeholders use `text.disabled` #919EAB. That's 2.73:1 on white.
  - Captions, descriptions and legend labels use `text.secondary` #637381. That's 4.88:1 on white and 4.5:1 on `background.neutral`.
  - The legend labels sit at 80% opacity, which brings them down to 3.3:1.
  - Estimate's Returns value uses `success.dark`, at 4.22:1.
  - The Margin figure uses `warning.dark`, at 4.0:1.
- **Standard:** 1.4.3 Contrast Minimum (AA) is failed by all the 2.73, 3.3, 4.0 and 4.22 cases. 1.4.6 Contrast Enhanced (AAA) needs 7:1 and is failed everywhere text.secondary is used. axe counted 82 AA nodes and 164 AAA nodes.
- **Fix:**
  - Never use `text.disabled` for information. Keep it for genuinely disabled controls.
  - For AAA, darken `text.secondary` to about #454F5B (8.0:1).
  - Remove the opacity from the legend.
  - Use the `darker` shade of each status colour for text: success.darker #065E49 and warning.darker #7A4100 both pass 7:1.

### A4. Field borders are too faint to see. Critical

- **Where:** every outlined text field and select, which are white fields on white cards.
- **Standard:** 1.4.11 Non-text Contrast (AA), which needs 3:1 for the boundary that identifies a control.
- **Evidence:** the border is grey 500 at 20% opacity, about #E9ECEE on white. That's 1.19:1. Empty fields such as "Select…" are nearly invisible.
- **Fix:** give resting borders at least 3:1, for example grey 500 #919EAB at 100% (2.73:1 is still short), or grey 600 #637381 (4.88:1). Alternatively, give fields a tinted fill, `background.neutral`, that contrasts 3:1 with the card.

### A5. The warning bar and other status colours fail non-text contrast. High

**Status: fixed on 9 December 2026.**

- Bars, dots, progress bars, field status bars and status icons now use the `dark` shades, all 4.0:1 or better on white.
- The viewer avatars use `secondary.darker` (14.9:1) and `info.darker` (12.0:1) behind their white initials.
- The axe scan now reports no contrast failures on any page.

- **Where:**
  - The amber warning bar on fields (#FFAB00, 1.9:1 on white).
  - The red error bar (#EB5C69, 3.35:1, which passes, but only just).
  - The green success dot and progress bars (#22C55E, 2.28:1).
  - The cyan "CA" avatar, where white on #00B8D9 is 2.37:1, failing AA for text.
  - The purple "TS" avatar, where white on #8E33FF is 5.16:1, failing AAA.
- **Standard:** 1.4.11 (AA); 1.4.3 and 1.4.6 for the avatar initials.
- **Fix:**
  - Use the `dark` shades for the bars and dots. warning.dark #B76E00 is 4.0:1.
  - Avatar fills need 7:1 behind white text, for example secondary.darker #27097A and info.darker #003768. Alternatively use dark initials on a `lighter` fill.

### A6. Status is shown by colour alone. Critical

- **Where:**
  - Warning and error bars on fields, which have no text and no ARIA state.
  - Coloured progress bars in the Overview table.
  - The Next Action dot.
  - The blue values that mean "AI populated".
  - Red Total % in the size curve, although that one does have hidden text.
  - The legend keys in the Style Admin grid.
- **Standard:** 1.4.1 Use of Colour (A); 1.3.1 Info and Relationships (A); 4.1.2 Name, Role, Value (A).
- **Evidence:**
  - Required and invalid states aren't exposed to assistive technology: no field sets `aria-required` or `aria-invalid`. The exception is the Costing grid inputs, which set `aria-invalid`.
  - The `*` marker is `aria-hidden`, so screen-reader users are never told a field is required.
- **Fix:**
  - Pair every colour with text or an icon. Add a short helper line under a field, such as "Required" or the error message, linked with `aria-describedby`.
  - Set `aria-required="true"` on required fields and `aria-invalid="true"` on fields in error.
  - Add a status column or status text to the Overview table, such as an "Error" chip.
  - Mark AI-populated values with an icon and an accessible label ("Suggested by AI").
  - In Windows high-contrast mode, system colours replace the status colours. Add a `forced-colors` media query so the status stays visible there.

### A7. There's no skip link, and the landmarks are in an awkward order. High

**Status: fixed on 9 December 2026.** A "Skip to main content" link is now the first tab stop on every page. The header now sits outside `<main>`, so the link skips past it too.

- **Standard:** 2.4.1 Bypass Blocks (A).
- **Evidence:** keyboard users tab through 9 sidebar stops and 4 header stops before reaching page content. Item pages add 8 more sidebar stops.
- **Fix:**
  - Add a "Skip to main content" link that is the first focusable element and becomes visible on focus. Point it at `main`, given `tabIndex={-1}`.
  - Consider moving the header before the nav in the DOM.

### A8. Targets are below the AAA size. Medium

- **Standard:** 2.5.8 Target Size Minimum (AA) needs 24 × 24px; 2.5.5 Target Size Enhanced (AAA) needs 44 × 44px.
- **Evidence:** between 64% and 91% of interactive targets on each page are smaller than 44px. Examples:
  - 34px-high form fields.
  - 30px-high small toolbar buttons.
  - Pagination arrows.
  - The 22px-high item-name links in tables, which are 22px tall and so fail even the 24px AA minimum.
  - The rows-per-page select, at about 40 × 22px.
- **Fix:**
  - Raise `FIELD_HEIGHT` to 44, or at least 40, keeping the 4px gap between fields.
  - Use medium buttons, 36px high with a 44px hit area, in toolbars.
  - Extend the item-name link's hit area to the full row height with padding, or let the whole row be the link (see A11).

### A9. Accessible names don't match visible text. High

- **Where:** 29 nodes across all pages.
  - The collection trigger reads "Collection: SS26 • AA • AA02. Change collection".
  - The legend buttons read "1 error. Show only error items".
  - Buttons that contain both an icon and text.
- **Standard:** 2.5.3 Label in Name (A). Speech-input users say what they see ("click 1 error") and the command fails.
- **Fix:** start every accessible name with the visible text, for example "1 error, filter". Better still, keep the visible text as the name and put the extra context in `aria-describedby`.

### A10. Heading levels skip. Medium

- **Where:**
  - Overview: an h1 followed directly by h6 card titles.
  - Fabric: "Full Composition" is an h6 under an h3.
  - Costing: "No suppliers confirmed yet" is an h6.
  - The Attributes, Packaging and Style Admin h2s have the hidden count text ("2 required fields missing") inside the heading.
- **Standard:** 1.3.1 (A); 2.4.6 Headings and Labels (AA); 2.4.10 Section Headings (AAA).
- **Fix:**
  - Make the Overview card titles h2, styled as subtitle2, and fix the other cases.
  - Move the missing-field count out of the heading into a separate status element, so the heading list reads cleanly.

### A11. Clickable rows mix interactions and misuse ARIA. Medium

- **Where:**
  - On Overview and Estimate, the whole row navigates on click while also containing a checkbox and a link.
  - On Size, rows have `tabIndex=0` and `aria-selected` inside a plain `<table>`, and also contain a checkbox and a link.
- **Standard:** 4.1.2 (A); the ARIA Authoring Practices grid pattern. `aria-selected` isn't valid on a row in a plain table.
- **Fix:**
  - Pick one model. Either the row is a link (keep the item-name link and drop the row `onClick`), or use the ARIA grid pattern with arrow-key navigation.
  - On Size, add a "View" button to each row, or make the item name a button that opens the panel, and use `aria-current` for the open row.
  - Remove `tabIndex` and `aria-selected` from rows.

### A12. Some table header cells are empty. Low

- **Where:** the checkbox column on Overview, Estimate and Size; the spacer cells in Estimate's header group; the row headers in Costing. 8 cells in total.
- **Standard:** 1.3.1 (A).
- **Fix:**
  - Put a select-all checkbox in the checkbox column's header, labelled "Select all items".
  - Give spacer cells `aria-hidden` and `role="presentation"`, or use `<td>`.
  - Give the Costing row headers text.

### A13. Packaging uses `aria-label` on a span with no role. Low

- **Where:** the lock icon in Packaging section titles.
- **Standard:** 4.1.2 (A).
- **Fix:** give the icon `role="img"` with the `aria-label`, or put the text in a visually hidden span.

### A14. One Style Admin input has no name. High

- **Where:** a field on Style Admin (`#_r_1a_`) has an empty `aria-label`.
- **Standard:** 4.1.2 (A); 1.3.1 (A).
- **Fix:** link it to its visible label with `id` and `htmlFor`, or give it a non-empty `aria-label`.

### A15. Hover-only information. Medium

- **Where:**
  - Viewer avatar names appear only in tooltips, and the avatars can't receive focus.
  - Truncated size-range descriptions on Size show their full text only on hover.
  - Lock explanations on Packaging are hover-only.
- **Standard:** 1.4.13 Content on Hover or Focus (AA); 2.1.1 Keyboard (A).
- **Fix:**
  - Make tooltip triggers focusable, or show the full text another way: wrap the text, or show it in the side panel.
  - For the viewers, render a visible "Troy Smith and Caleb Appiah" line, or a focusable popover listing them.

### A16. Toasts disappear on their own. Medium

- **Where:** "Select 2 items to compare" (4s), "All changes saved" (3s), and the confirmation on Create (4s).
- **Standard:** 2.2.3 No Timing (AAA); 2.2.1 Timing Adjustable (A); 4.1.3 Status Messages (AA).
- **Fix:**
  - Don't use a timed toast for an error that blocks progress. Show it inline: disable Compare with helper text instead (see U4).
  - Keep success toasts, but let them be dismissed by hand, pause the timer on hover and focus (MUI already does this), and announce them through `role="status"`.

### A17. Motion is reduced only in places. Low

- **Where:** reduced motion covers the sidebar panel slide, but 150–250ms transitions remain on other sidebar elements, chevrons and popovers.
- **Standard:** 2.3.3 Animation from Interactions (AAA).
- **Fix:** add a global rule under `@media (prefers-reduced-motion: reduce)` that sets transition and animation durations to near zero. MUI's `theme.transitions.create` can read a reduced-motion flag.

### A18. Focus can hide behind the sticky header. Medium

- **Standard:** 2.4.11 Focus Not Obscured Minimum (AA); 2.4.12 Focus Not Obscured Enhanced (AAA).
- **Evidence:** the 64px sticky header covers the top of the content, and only Costing's breakdown sets `scrollMarginTop`.
- **Fix:** add `html { scroll-padding-top: 80px; }`, the header height plus a buffer, so focused elements scroll clear of it.

### A19. The page language and abbreviations aren't set. Medium

- **Standard:** 3.1.1 Language of Page (A); 3.1.4 Abbreviations (AAA); 3.1.3 Unusual Words (AAA).
- **Evidence:**
  - The page language is `lang="en"`, although the content is British English with £.
  - Unexplained codes are everywhere: SS26, AA02, POS Conv, PT and TR, D52791, A07 and AAY size codes, "S/R/L" lengths, and item names like "PVE AW25 BURG".
- **Fix:**
  - Set `lang="en-GB"`.
  - Expand codes on first use or on focus, for example an `<abbr>` with visible expansion, or a "Spring/Summer 2026" tooltip that also opens on focus.
  - Add a glossary linked from the header Help.

### A20. Text-spacing overrides clip text. Medium

- **Where:** Attributes, where 2 elements clip their text under the SC 1.4.12 override. Fixed-height 34px fields and single-line ellipsis selects are the cause.
- **Standard:** 1.4.12 Text Spacing (AA).
- **Fix:** use `min-height` instead of a fixed `height` on fields, and let labels wrap instead of `nowrap`.

### A21. Help and error prevention are missing for data entry. Medium

- **Standard:** 3.3.5 Help (AAA); 3.3.6 Error Prevention All (AAA); 3.3.4 Error Prevention Legal, Financial and Data (AA), which applies to Costing.
- **Evidence:**
  - There's no help near fields that use internal codes.
  - "Save All Changes" commits with no review, no undo and no confirmation of what changed.
  - Costing edits apply as you type.
- **Fix:**
  - Add help text or a "?" popover next to each coded field.
  - Make saving reviewable: show a summary of unsaved changes, confirm before committing, and offer undo after saving (see I1).

### A22. The Overview h1 doesn't name the page. Medium

- **Standard:** 2.4.6 Headings and Labels (AA); 2.4.2 Page Titled (A) is met; 2.4.8 Location (AAA).
- **Evidence:** the tab title says "PDS - Overview", but the h1 is "SS26", so a screen-reader user's heading list doesn't say which page they're on.
- **Fix:** use the h1 "SS26 overview", or keep "Overview" as the h1 with the season as a subtitle or breadcrumb.

### A23. The decorative logo link is announced as "Home". Low

- **Standard:** 2.4.4 Link Purpose (A) is met. This is best practice.
- **Fix:** name it "PDS home" so it matches the product name in the page title.

---

## 2. User interface

### U1. Sidebar items become unreachable on short screens. High

- **Evidence:**
  - The sidebar is set to `overflow: hidden` and the Save panel is pinned to the bottom.
  - At 640px of height, on an item page, the Save panel covers "Packaging & Presentation", and "Costing" and "Style Admin" are pushed out of view, so they can't be clicked or scrolled to.
  - Laptops at 125% zoom reach heights like this.
- **Standard:** 2.1.1 Keyboard (A), as far as content is clipped; Nielsen's heuristic of flexibility.
- **Fix:** let the nav list scroll on its own (`overflow-y: auto` on each panel), with the footer staying pinned. Alternatively, collapse the footer to a single "Save" row below a minimum height.

### U2. The header controls do nothing. High

- **Where:** the Notifications, Settings and Account ("AB") buttons in the header, plus the Manage Styles and Coord Management buttons in Style Admin, which are disabled.
- **Standard:** Nielsen's "match between system and real world" heuristic; GOV.UK guidance against disabled buttons.
- **Evidence:** the header buttons are focusable and announced, but nothing happens. The disabled buttons give no reason.
- **Fix:**
  - Hide controls that aren't built yet, or give them clear empty states ("No notifications").
  - Replace the disabled buttons with enabled ones that explain the restriction, or remove them.
  - The account avatar's "AB" should show the signed-in user.

### U3. Placeholder copy and a dead-end page. High

- **Where:**
  - The Estimate description reads "A brief description of the app including the primary functions."
  - Compare reads "Loaded-item workspace · choose two items from the list".
  - The Contract nav item leads to "This screen hasn't been built yet."
- **Fix:**
  - Write task-focused descriptions, for example Estimate: "Weekly and phase unit estimates for each item, by channel."
  - Remove Contract from the nav until it's built, or label it "Coming soon" without a link.

### U4. Compare relies on an error after the fact. Medium

- **Evidence:** Compare is always enabled. Clicking it without exactly 2 items selected shows a 4-second toast.
- **Standard:** Nielsen's "error prevention" heuristic; 3.3.6 (AAA).
- **Fix:** show the selection state on the button ("Compare (1/2)"), and disable it with a visible hint until exactly 2 items are selected. Alternatively, open Compare with whatever is selected and let the user fill the empty slot, which the page already supports.

### U5. "Save All Changes" doesn't reflect what has changed. Medium

- **Evidence:**
  - The button looks the same whether or not anything has been edited.
  - Nothing marks unsaved tabs.
  - Leaving or reloading the page drops changes without warning.
- **Fix:**
  - Track unsaved changes per item and tab.
  - Show a count on the button ("Save 3 changes") and dots on the affected sidebar tabs.
  - Disable the button, or change it to "All saved", when there are no changes.
  - Warn with `beforeunload` when leaving with unsaved changes.

### U6. Warnings show as soon as a page opens. Medium

- **Evidence:** required-field warnings appear on first view of Attributes and Style Admin (5 and 8 fields on G44003) before the user has done anything.
- **Standard:** GOV.UK validation guidance (validate on submit or on leaving a field); Nielsen's "aesthetic and minimalist design" heuristic.
- **Fix:** show the counts in section titles and the sidebar badges as now, but add the per-field bar only after the user leaves the field or tries to mark the item Data Complete.

### U7. Rows per page don't match across tables. Low

- **Evidence:** every table defaults to 5 rows per page, so the Overview of 5 items shows a pager with nothing to page through.
- **Fix:** default to 25. Hide pagination when everything fits on one page.

### U8. Table selection does nothing on Estimate and Size. Medium

- **Evidence:** the checkboxes on Estimate and Size select rows, but no action uses the selection.
- **Fix:** add bulk actions, such as "Apply size plan to selected" on Size and "Export" on Estimate. Otherwise remove the checkboxes there and keep them on Overview, where they drive Compare.

### U9. Filter chips have no labelled region and no way to clear all. Low

- **Evidence:** Clear appears only when 2 or more filters are applied. There's no live announcement of the new result count.
- **Standard:** 4.1.3 Status Messages (AA).
- **Fix:** announce "2 items found" through `role="status"` when filters change, and always show Clear whenever any filter is applied.

### U10. The Size layout mixes two scroll areas. Low

- **Evidence:** the size curve scrolls inside a sticky panel whose height is based on 100vh minus 620px. On short screens the curve area shrinks to its 160px minimum.
- **Fix:** let the whole panel scroll, or move the curve into a full-width section below the table on screens narrower than `xl`.

### U11. The blue "AI populated" rule isn't used yet. Low

- **Evidence:** `aiPopulated` exists in the form kit, but no screen passes it, so the pattern hasn't been tested with users.
- **Fix:** when it's used, add a legend and an icon (see A6), and let users accept or reject the AI value.

### U12. Number formatting is inconsistent. Low

- **Evidence:** prices use a monospace font in tables but a proportional one in the item details lines. Percentages show 1 decimal place in some places and 2 in others.
- **Fix:** define one format per data type, such as currency, percentage and units, and use it everywhere.

---

## 3. Information architecture

### I1. The save model is unclear. High

- **Evidence:**
  - Most edits apply immediately, as if auto-saved.
  - The season picker uses an explicit Apply.
  - The sidebar has a global "Save All Changes".
  - Users can't tell whether their work is already saved.
- **Standard:** Nielsen's "visibility of system status" and "consistency" heuristics.
- **Fix:**
  - Choose one model. Either auto-save with a visible "Saved · 2 min ago" status and per-change undo, or an explicit save with a clear unsaved state (U5) and a review step (A21).
  - Document the model in the design system.

### I2. Grouping in the main nav isn't explained. Medium

- **Evidence:** the sidebar has two unlabelled groups, Overview / Create / Compare and Estimate / Size / Contract. Estimate and Size are range-wide planning tools, but the grouping doesn't say so.
- **Fix:** add group labels, such as "Range" and "Planning", using the Minimals `subheader` style. Check the labels with a card sort.

### I3. Location and breadcrumbs are missing. High

- **Standard:** 2.4.8 Location (AAA).
- **Evidence:**
  - The header's left slot is empty.
  - On an item page, the only context is the sidebar card, so on small screens (A2) the user loses track of where they are.
  - The collection (season, category, sub-category) isn't shown on item pages.
- **Fix:** add breadcrumbs in the header, for example "SS26 • AA • AA02 › N CREPE RED DB JKT › Costing", where each part links back up a level.

### I4. Planning pages go outside item tabs. Medium

- **Evidence:**
  - Size edits an item's size range and plans from a range-wide page, but there's no Size tab on the item.
  - Estimate data doesn't appear on the item either.
  - Users who open an item and look for its size information won't find it.
- **Fix:** add a read-only Size and Estimate summary to the item, for example in Style Admin's "Sizes, Prices & Logos" section, linking to the range-wide editors. Alternatively add a Size tab to the item.

### I5. Labels are inconsistent. Medium

- **Evidence:**
  - "Missing data" (Overview legend) vs "required fields missing" (chips) vs "Not set" (Size).
  - "Data Complete" vs "complete".
  - "Item" vs "Style" vs "Selection" ("Also viewing selection").
  - "SS26 Items" is the back link, but the page it returns to is titled "Overview".
- **Fix:** build a short glossary, such as Item, Style, Collection, Missing and Complete, and apply it to every label and message.

### I6. The Next Action widget shows only one action. Medium

- **Evidence:** it shows the first error item only. Items with missing data never appear there, and there's no "next" control.
- **Fix:** show a short ranked list, for example up to 3 items with the most urgent issue first, each linking straight to the tab concerned. Alternatively add "1 of 3" paging.

### I7. Compare's sections don't match the item tabs. Low

- **Evidence:** Compare groups fields by its own sections. These are close to the item tabs, but don't have the same names or order.
- **Fix:** use the item tab names and order in Compare's section nav, so the two mental models line up.

### I8. Search is split. Low

- **Evidence:** the header Search (Alt + K) opens a shortcuts dialog, while each table has its own item search. Users may expect the header search to find items.
- **Fix:** either have the header search find items, tabs and actions, or rename it "Commands" or "Go to".

---

## Suggested order of work

1. **Sprint 1, all critical:**
   - A1 focus ring
   - A2 responsive nav
   - A3 and A4 contrast tokens
   - A6 status semantics
   - A7 skip link
   - U1 sidebar overflow
2. **Sprint 2:**
   - A5, A9, A14, A10
   - U2, U3, U4
   - I1 save model
   - I3 breadcrumbs
3. **Sprint 3:**
   - A8 target sizes. This needs FIELD_HEIGHT to grow, so do it with design review.
   - A15 to A21
   - Remaining UI and IA items
4. **Ongoing:**
   - Add axe-core to CI, with the AA rules blocking merges and AAA reported.
   - Test with NVDA, VoiceOver, speech input and 400% zoom before each release.
