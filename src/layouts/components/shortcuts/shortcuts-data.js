// Keyboard shortcuts shown in the shortcuts dialog (Figma: Dialog/Shortcuts).
// `keys` is a list of alternative combos; each combo is a list of keys.
// `chromeos` overrides `keys` when the ChromeOS platform is selected; `mac` overrides
// them on a Mac (where Ctrl + arrows belong to Mission Control).

export const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

export const SHORTCUT_SECTIONS = [
  {
    title: 'Navigation & Layout',
    items: [
      { label: 'Previous / next item section', note: 'When viewing an item', keys: [['Ctrl', 'Up Arrow'], ['Ctrl', 'Down Arrow']], mac: [['Cmd', 'Up Arrow'], ['Cmd', 'Down Arrow']] },
      { label: 'Toggle Left panel', keys: [['Alt', 'L']] },
      { label: 'Toggle collapse/expand all sections', note: 'Applied only to current tab', keys: [['Alt', 'H']] },
      { label: 'Navigate between form elements', keys: [['Tab'], ['Shift', 'Tab']] },
      { label: 'Focus selected item in the item panel', keys: [['Alt', 'I']] },
      { label: 'Browser items in the left panel', keys: [['Up Arrow'], ['Down Arrow']] },
      // Chromebooks have no Delete key; Alt + Backspace does the same job.
      { label: 'Remove focused item in the item panel', keys: [['Delete']], chromeos: [['Alt', 'Backspace']] },
    ],
  },
  {
    title: 'Actions',
    items: [
      { label: 'Select/toggle focused item, section or button', keys: [['Enter']] },
      { label: 'Save Current Item', keys: [['Ctrl', 'S']] },
      { label: 'Copy Current Item', keys: [['Alt', 'C']] },
      { label: 'Open the command palette', keys: [['Alt', 'K']] },
      { label: 'Close any open modal or reset focus', keys: [['Esc']] },
    ],
  },
];

export const formatCombo = (combo) => combo.join(' + ');
