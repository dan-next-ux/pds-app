// Placeholder size-planning data based on the legacy Size screen. Replace with API data later.

const evens = (from, to) => Array.from({ length: (to - from) / 2 + 1 }, (_, i) => String(from + i * 2));

// A size range is a set of sizes in each length (fit). `main` is the length most stock goes to.
export const SIZE_RANGES = [
  {
    code: 'A07',
    label: '[4 - 20 Tall] Dress and Dress Dual with Length and Petite/Tall',
    lengths: [
      { id: 'S', sizes: evens(4, 20) },
      { id: 'R', sizes: evens(4, 20) },
      { id: 'L', sizes: evens(6, 20) },
    ],
  },
  {
    code: 'AAY',
    label: '[6 S - 20XXL Tall] Dress with Length',
    lengths: [
      { id: 'S', sizes: evens(6, 24) },
      { id: 'R', sizes: evens(4, 24) },
      { id: 'L', sizes: evens(6, 20) },
    ],
  },
  {
    code: 'A8W',
    label: '[2XS Short - 5XL Tall] S/M/L with Length',
    lengths: [
      { id: 'S', sizes: ['2XS', 'XS', 'S', 'M', 'L', 'XL'] },
      { id: 'R', sizes: ['2XS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'] },
      { id: 'L', sizes: ['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'] },
    ],
  },
];

// Named size plans per channel. Each spreads stock over the main length around a peak
// (0–1 along the size list) with a given spread; some also give a share to Petite/Tall.
export const SIZE_PLANS = {
  retail: [
    { name: 'SS27 R OCCASION SKIRT', peak: 0.45, spread: 0.22 },
    { name: 'SS27 R OCCASION TOP', peak: 0.4, spread: 0.2 },
    { name: 'SS27 R SS SHIRT PRINT', peak: 0.42, spread: 0.25, otherLengths: 0.12 },
    { name: 'AW26 R CHECK SHIRT', peak: 0.5, spread: 0.24, otherLengths: 0.1 },
    { name: 'AW26 R TAILORED JACKET', peak: 0.42, spread: 0.22, otherLengths: 0.14 },
    { name: 'AW26 R OCCASION JACKET', peak: 0.4, spread: 0.2 },
  ],
  online: [
    { name: 'SS27 D SHORTS', peak: 0.4, spread: 0.26 },
    { name: 'SS27 D SS SHIRT PRINT', peak: 0.45, spread: 0.28, otherLengths: 0.18 },
    { name: 'AW26 D CHECK SHIRT', peak: 0.52, spread: 0.27, otherLengths: 0.15 },
    { name: 'SS27 D OCCASION SKIRT', peak: 0.48, spread: 0.25, otherLengths: 0.1 },
    { name: 'SS27 D OCCASION SS TOP', peak: 0.44, spread: 0.24 },
    { name: 'AD02 TREND SHIRTING D', peak: 0.5, spread: 0.3, otherLengths: 0.2 },
    { name: 'AW26 D TAILORED JACKET', peak: 0.46, spread: 0.26, otherLengths: 0.18 },
    { name: 'AW26 D OUTERWEAR', peak: 0.5, spread: 0.28, otherLengths: 0.12 },
  ],
};

// Size data for the range's items (src/_mock/items.js), by item id. `range` is only set
// once confirmed; suggested ranges aren't shown.
export const SIZE_ITEM_DATA = {
  G21274: { range: 'A07', retailPlan: 'AW26 R TAILORED JACKET', onlinePlan: 'AW26 D TAILORED JACKET' },
  G21813: { range: 'AAY', retailPlan: 'AW26 R OCCASION JACKET', onlinePlan: '' },
  G38525: { range: '', retailPlan: '', onlinePlan: '' },
  G43913: { range: 'A8W', retailPlan: '', onlinePlan: 'AW26 D OUTERWEAR' },
  G44003: { range: '', retailPlan: '', onlinePlan: '' },
};
