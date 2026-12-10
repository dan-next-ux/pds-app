// Placeholder costing seeds, shaped like the PDS prototype's `costingSamples`
// (js/plp-data.js). Replace with API data later.

import { ITEMS } from './items';

// Supplier terms and quotes, keyed by supplier id (see src/_mock/suppliers.js).
// `freightPct` is the quoted Freight Ins % per transport mode; modes without one stay unpriced.
export const SUPPLIER_COSTING = {
  D52791: {
    confirmed: true,
    main: true,
    lastSeasonPrice: 17.4,
    freightPct: { Sea: 3.43, Air: 15.63 },
    fobFactor: 1,
    comm: 0,
    agComm: 0,
    commDisc: 0,
    royType: 0,
    land: '',
    currency: 'USD',
    exchangeRate: 1.33,
    exchangeRateDate: '27 Oct 2026',
  },
  D60001: {
    confirmed: true,
    main: false,
    lastSeasonPrice: 16.1,
    freightPct: { Sea: 3.98, Land: 2.1 },
    fobFactor: 0.94,
    comm: 2,
    agComm: 0,
    commDisc: 0,
    royType: 0,
    land: 'L',
    currency: 'GBP',
    exchangeRate: 1,
    exchangeRateDate: '',
  },
  D41220: {
    confirmed: false,
    main: false,
    lastSeasonPrice: null,
    freightPct: { Sea: 4.2 },
    fobFactor: 0.88,
    comm: 0,
    agComm: 1.5,
    commDisc: 0,
    royType: 0,
    land: '',
    currency: 'USD',
    exchangeRate: 1.33,
    exchangeRateDate: '27 Oct 2026',
  },
  // D38114 (Lanka Knit Co) has no quotes yet: its costs show as pending, as in the prototype.
};

// Items whose suppliers haven't been confirmed yet (Overview's "No Supplier confirmed" action).
const UNCONFIRMED_ITEMS = new Set(['G44003']);

// A supplier's costing seed for one item: the supplier's defaults, unconfirmed (and so
// not the main cost) for items still waiting on confirmation.
export function getSupplierCostingSeed(itemId, supplierId) {
  const seed = SUPPLIER_COSTING[supplierId];
  if (!seed || !UNCONFIRMED_ITEMS.has(itemId)) return seed;
  return { ...seed, confirmed: false, main: false };
}

// Item-level costing seed. `rows` are cost rows at the item's Cost Entry Level.
const SIZE_ROWS = [
  { row: '6 - 8', spDelta: 0 },
  { row: '10 - 14', spDelta: 0 },
  { row: '16 - 20', spDelta: 5 },
];

export function getCostingSeed(itemId) {
  const item = ITEMS.find((entry) => entry.id === itemId);
  const sp = item?.retailPrice ?? 0;
  const fob = Math.round(sp * 0.32 * 100) / 100;
  const base = { desc: '', vat: 20, duty: 12, slip: 1 };

  // One sample item is costed by size, like the prototype's sleepsuit sample.
  if (itemId === 'G21813') {
    return {
      cel: 'ISO',
      outlet: 'Common',
      targetMargin: 60,
      initialModes: ['Sea'],
      rows: SIZE_ROWS.map(({ row, spDelta }) => ({ ...base, row, sp: sp + spDelta, fob: fob + spDelta * 0.3 })),
    };
  }

  return {
    cel: 'IS',
    outlet: 'Common',
    targetMargin: 55,
    initialModes: ['Sea', 'Air'],
    rows: [{ ...base, row: 'Item', sp, fob }],
  };
}
