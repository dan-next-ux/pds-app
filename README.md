# PDS App: SS26 Overview

This is a React (Vite) build of the **SS26 Overview** screen from the PDS Figma file (node `744:36545`). It uses MUI v7 with a Minimals-style theme.

## Run

```bash
npm install
npm run dev      # http://localhost:3030
```

## Structure

The folders follow the Minimals kit layout, so you can move this into a Minimals project or add the official Minimals theme later.

```
src/
  theme/
    core/palette.js          Minimals v6 palette (error red set to #EB5C69 to match Figma)
    core/typography.js       Public Sans / Barlow (h1–h3) / Roboto Mono (numbers)
    core/custom-shadows.js   theme.customShadows (card, z1, dropdown…)
    core/components/         MUI component overrides (Card, Button, Table, Checkbox, LinearProgress…)
    create-theme.js
    theme-provider.jsx
  components/
    iconify/                 <Iconify icon="lucide:bell" />, the same icon component Minimals uses
    logo/                    "N" mark (placeholder, see notes)
  layouts/
    nav-config.jsx           Nav groups and routes
    dashboard/               Layout, NavVertical (dark), Header
    components/shortcuts/    Keyboard Shortcuts dialog: provider + Alt+K hotkey, morph dialog, shortcut list data
  sections/overview/
    view/overview-view.jsx   The screen
    overview-status-widget.jsx, average-margin-widget.jsx, next-action-widget.jsx
    items-table.jsx          Search, selection, striped rows, pagination
  _mock/items.js             Placeholder data. Swap this for an API.
  pages/placeholder.jsx      Create / Compare / Estimate / Size / Contract routes
```

## Behaviour

- **Overview widget:** the bar segments and the counts are calculated from item `status` values (`error`, `missing`, `complete`).
- **Next Action:** shows the first item with `error` status. Clicking **Go to item** filters the table to that item.
- **Table:**
  - Search covers name, code and colour.
  - Rows can be selected.
  - Rows per page and previous/next work.
  - The progress bar colour follows the item's status.
- **Keyboard Shortcuts dialog** (Figma node `796:6453`):
  - **Opening:** click the header search pill, or press **Alt + K** anywhere. Alt + K also closes it. The pill grows into the centred dialog with a slight spring, while the backdrop dims and blurs. To do this, a surface layer animates from the pill's box to the dialog's box, and the dialog content slides out of the pill, clipped to that surface.
  - **Closing:** Esc, the X button or a backdrop click reverses the animation, a little faster. Pressing Alt + K while it's closing reverses it again.
  - **Settings:** timings and curves are the constants at the top of `shortcuts-dialog.jsx`. If the user prefers reduced motion, the dialog fades instead.
  - **Features:** the search box filters the shortcuts. The Windows/ChromeOS switch only changes Delete, to Alt + Backspace on ChromeOS. The platform is detected on load.
  - **Shortcut list:** edit `shortcuts-data.js`. The list is display-only, and the shortcuts other than Alt + K and Esc aren't wired up yet.
- **Not yet wired up:** Columns, Filters, notifications, settings and account. These are visual only for now.

## Notes

- **Minimals:** the Minimals kit is a paid template, so it isn't installed from npm here. The theme recreates its tokens and component overrides on top of `@mui/material`. If you have the kit, you can replace `src/theme` with its theme and the screen should still work. The only custom keys this code reads are `palette.nav.*`, `palette.background.neutral`, `customShadows` and `typography.fontMonoFamily`.
- **Icons:** icons load at runtime through Iconify from the `lucide`, `eva` and `ic` sets.
- **Logo:** the "N" mark is drawn as a placeholder because the brand font (Next Display Extended) and the Figma asset weren't available. Export the `Logo-N` layer as SVG and use it in `components/logo/logo.jsx`.
