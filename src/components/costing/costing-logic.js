// Costing rules, ported from the PDS prototype (tabs/costings.js, window.PLP_COSTINGS).
// The prototype mutates its state in place; here each public operation clones the
// state, applies the original mutation, and returns the new state (or the same
// state when nothing changed), so React can treat it as immutable.

export const MODES = ['Sea', 'Land', 'Air'];
export const LEVELS = { IS: 'Item', ISO: 'Size', ISC: 'Cost Group' };

// [field, label, unit, derived?]
export const PRICING_FIELDS = [
  ['sp', 'Price', '£SP'],
  ['fob', 'FOB Nett', '£'],
  ['desc', 'Description', ''],
  ['vat', 'VAT', '%'],
  ['duty', 'Duty', '%'],
];
export const COMPONENT_FIELDS = [
  ['royCost', 'Royalty', '£'],
  ['antiDump', 'Anti Dump', '%'],
  ['pack', 'Packaging', '£'],
  ['packTax', 'Pack Tax', '£'],
  ['samp', 'Sample', '£'],
  ['blank', 'Blank Item', '£'],
  ['fab', 'Fabric', '£'],
  ['other', 'Other', '£'],
  ['fobExcLoc', 'FOB Exc Loc', '', true],
  ['fobExc', 'FOB Exc', '£', true],
];
export const TABLE_PRICING_FIELDS = [
  ['sp', 'Price', '£SP'],
  ['vat', 'VAT', '%'],
  ['fob', 'FOB', '£'],
  ['duty', 'Duty', '%'],
];

const ALL_FIELDS = PRICING_FIELDS.concat(COMPONENT_FIELDS);
const isPercent = (field) => ['vat', 'duty', 'antiDump', 'pct'].includes(field);
export const fieldIsPercent = isPercent;

export function number(value) {
  if (value === null || value === undefined || String(value).trim() === '') return null;
  const parsed = Number(String(value).replace(/[£,%\s]/g, ''));
  return Number.isFinite(parsed) ? parsed : null;
}

export const fixed = (value, places = 2) => (number(value) === null ? '—' : number(value).toFixed(places));
export const money = (value) => (number(value) === null ? '—' : `£${fixed(value, 2)}`);
export const currencySymbol = (currency) => ({ GBP: '£', USD: '$' })[currency] || `${currency} `;
export const rateOf = (supplier) => (number(supplier.exchangeRate) > 0 ? number(supplier.exchangeRate) : 1);

// ----------------------------------------------------------------------
// Totals

export function quoteTotals(row, quote) {
  const fob = number(quote && quote.fob);
  const amt = number(quote && quote.amt);
  if (fob === null || amt === null) return { pending: true, fob, amt, total: null, margin: null };
  const baseCost = number(quote.baseCost);
  const baseFob = number(quote.baseFob);
  const total = (baseCost === null ? fob : baseCost + fob - (baseFob === null ? 0 : baseFob)) + amt;
  const sellingPrice = number(row.sp);
  const netPrice = sellingPrice === null ? 0 : sellingPrice / (1 + (number(row.vat) || 0) / 100);
  const quotedMargin = number(quote.quotedMargin);
  const unchanged =
    quotedMargin !== null &&
    Math.abs(total - quote.quotedTotal) < 1e-9 &&
    Math.abs(netPrice - quote.quotedNetPrice) < 1e-9;
  return {
    pending: false,
    fob,
    amt,
    total,
    margin: netPrice > 0 ? (unchanged ? quotedMargin : (1 - total / netPrice) * 100) : null,
  };
}

// Cells shown per transport mode in the Pricing grid. As in the prototype, the grid's
// margin is against the gross selling price, while comparison averages use net of VAT.
export function modeCells(supplier, row, mode) {
  const quote = supplier.quotes[row.id][mode];
  const totals = quoteTotals(row, quote);
  const margin = totals.pending ? null : number(row.sp) > 0 ? (1 - totals.total / number(row.sp)) * 100 : 0;
  return {
    total: fixed(totals.total, 2),
    margin: margin === null ? '—' : `${fixed(margin, 2)}%`,
    freight: totals.pending ? '—' : `${fixed(quote.amt, 2)} (${quote.pct === null ? '—' : `${fixed(quote.pct, 2)}%`})`,
  };
}

export function preferredMode(state, supplier) {
  const priced = state.modes
    .map((mode) => {
      const quotes = state.rows
        .map((row) => quoteTotals(supplier.rows ? supplier.rows[row.id] : row, (supplier.quotes[row.id] || {})[mode]))
        .filter((quote) => !quote.pending && quote.margin !== null);
      return { mode, margin: quotes.length ? quotes.reduce((sum, quote) => sum + quote.margin, 0) / quotes.length : null };
    })
    .filter((entry) => entry.margin !== null);
  if (priced.some((entry) => entry.mode === supplier.preferred)) return supplier.preferred;
  priced.sort((first, second) => second.margin - first.margin);
  return priced.length ? priced[0].mode : null;
}

// Confirmed suppliers for Price Comparison, cheapest average cost first.
export function comparisonSummaries(state) {
  return state.suppliers
    .filter((supplier) => supplier.confirmed)
    .map((supplier) => {
      const mode = preferredMode(state, supplier);
      const priced = state.rows
        .map(({ id }) => quoteTotals(supplier.rows[id], (supplier.quotes[id] || {})[mode]))
        .filter((quote) => !quote.pending);
      const margins = priced.filter((quote) => quote.margin !== null);
      return {
        supplier,
        mode,
        avgMargin: margins.length ? margins.reduce((sum, quote) => sum + quote.margin, 0) / margins.length : null,
        avgCost: priced.length ? priced.reduce((sum, quote) => sum + quote.total, 0) / priced.length : null,
      };
    })
    .sort((first, second) => (first.avgCost ?? Infinity) - (second.avgCost ?? Infinity));
}

// Margin vs target (points) or cost vs last season (%). `good` is the prototype's is-positive.
export function marginDelta(value, target, currency) {
  if (value === null || number(target) === null) return null;
  if (currency && number(target) <= 0) return null;
  const difference = value - target;
  return {
    good: currency ? difference <= 0 : difference >= 0,
    up: difference >= 0,
    text: currency ? `${fixed((Math.abs(difference) / number(target)) * 100, 2)}%` : `${fixed(Math.abs(difference), 2)} pts`,
    title: currency ? 'Compared with prior season cost' : 'Compared with target margin',
  };
}

// Same rule as the prototype's missing-data view.
export function missingFields(state) {
  if (!state.suppliers.length) return [];
  const missing = [];
  [
    ['cel', 'Cost Entry Level'],
    ['marginSlip', 'Margin Slippage (%)'],
  ].forEach(([field, label]) => {
    if (state.settings[field] === null || String(state.settings[field]).trim() === '') missing.push({ label });
  });
  state.suppliers.forEach((supplier) =>
    state.rows.forEach(({ id }) => {
      const row = supplier.rows[id];
      TABLE_PRICING_FIELDS.forEach(([field, label]) => {
        if (row[field] === null) missing.push({ label: `${supplier.name}: ${row.label}: ${label}` });
      });
    })
  );
  return missing;
}

// ----------------------------------------------------------------------
// State creation

export function createInitialState(seed) {
  const rows = seed.rows.map((source, index) => {
    const row = { id: `row-${index}`, label: source.row };
    ALL_FIELDS.forEach(([field]) => {
      row[field] = field === 'desc' ? source[field] || '' : number(source[field]);
    });
    COMPONENT_FIELDS.forEach(([field]) => {
      if (row[field] === null) row[field] = 0;
    });
    row.fobExcLoc = number(source.fobExcLoc) ?? row.fob;
    row.fobExc = number(source.fobExc) ?? row.fob;
    return row;
  });

  return {
    initialised: false,
    settings: { cel: LEVELS[seed.cel] ? seed.cel : 'IS', outlet: seed.outlet || 'Common', marginSlip: number(seed.rows[0]?.slip) || 0 },
    targetMargin: seed.targetMargin ?? null,
    modes: seed.initialModes ? MODES.filter((mode) => seed.initialModes.includes(mode)) : ['Sea'],
    mainSupplier: null,
    rows,
    suppliers: [],
  };
}

// New cost entry for a supplier, from its quote seed (prototype: createSupplier).
function createSupplierEntry(state, identity, seed) {
  const entry = { key: identity.key, preferred: null, confirmed: seed?.confirmed === true, lastSeasonPrice: seed?.lastSeasonPrice ?? null, quotes: {}, rows: {} };

  state.rows.forEach((row) => {
    const supplierRow = { ...row };
    if (seed && row.fob !== null) supplierRow.fob = Math.round(row.fob * (seed.fobFactor ?? 1) * 100) / 100;
    supplierRow.fobExcLoc = supplierRow.fob;
    supplierRow.fobExc = supplierRow.fob;
    entry.rows[row.id] = supplierRow;

    const fob = number(supplierRow.fob);
    const baseCost =
      (fob || 0) +
      ((fob || 0) * ((number(row.duty) || 0) + state.settings.marginSlip)) / 100 +
      (number(row.royCost) || 0) +
      (number(row.other) || 0) +
      ((number(row.sp) || 0) * (number(seed?.comm) || 0)) / 100;

    entry.quotes[row.id] = {};
    MODES.forEach((mode) => {
      const pct = seed?.freightPct?.[mode] ?? null;
      entry.quotes[row.id][mode] = {
        fob,
        baseFob: fob,
        baseCost,
        pct,
        amt: pct === null || fob === null ? null : (fob * pct) / 100,
        quotedMargin: null,
        quotedTotal: null,
        quotedNetPrice: null,
      };
    });
  });

  return entry;
}

// Match cost entries to the item's current suppliers (prototype: ensureState).
// `suppliers` are { key, name, code, cod, pod, coo } plus terms from the seed.
export function reconcile(state, suppliers, seedFor) {
  const next = { ...state, initialised: true };

  next.suppliers = suppliers
    .filter((supplier) => supplier.name)
    .map((supplier) => {
      const seed = seedFor(supplier);
      const existing = state.suppliers.find((candidate) => candidate.key === supplier.key);
      const entry = existing || createSupplierEntry(state, supplier, seed);
      return {
        ...entry,
        name: supplier.name,
        code: supplier.code,
        cod: supplier.cod || '',
        pod: supplier.pod || '',
        coo: supplier.coo || '',
        comm: seed?.comm ?? 0,
        agComm: seed?.agComm ?? 0,
        commDisc: seed?.commDisc ?? 0,
        royType: seed?.royType ?? 0,
        land: seed?.land || '',
        currency: seed?.currency || 'GBP',
        exchangeRate: number(seed?.exchangeRate) > 0 ? number(seed.exchangeRate) : 1,
        exchangeRateDate: seed?.exchangeRateDate || '',
      };
    });

  // Seeded main cost applies only on first load, as in the prototype's legacy import.
  if (!state.initialised && next.mainSupplier === null) {
    const seededMain = suppliers.find((supplier) => supplier.name && seedFor(supplier)?.main);
    const main = seededMain && next.suppliers.find((supplier) => supplier.key === seededMain.key && supplier.confirmed);
    if (main) next.mainSupplier = main.key;
  }
  if (!next.suppliers.some((supplier) => supplier.key === next.mainSupplier && supplier.confirmed)) next.mainSupplier = null;

  return next;
}

// ----------------------------------------------------------------------
// Mutations (prototype code, operating on a clone)

function mutateRow(state, rowId, field, value) {
  const definition = ALL_FIELDS.find((entry) => entry[0] === field && !entry[3]);
  const row = state.rows.find((entry) => entry.id === rowId);
  if (!row || !definition) return false;
  const next = field === 'desc' ? String(value) : number(value);
  if (next !== null && field !== 'desc' && (next < 0 || (definition[2] === '%' && next > 100))) return false;
  const previous = row[field];
  if (previous === next) return false;
  row[field] = next;
  const delta = (number(next) || 0) - (number(previous) || 0);
  state.suppliers.forEach((supplier) => {
    Object.values(supplier.quotes[rowId] || {}).forEach((quote) => {
      if (field === 'fob') quote.fob = next === null ? null : quote.fob === null ? next : quote.fob + delta;
      else if (field === 'duty' || field === 'antiDump') quote.baseCost += ((quote.fob || 0) * delta) / 100;
      else if (COMPONENT_FIELDS.some((entry) => entry[0] === field)) quote.baseCost += delta;
    });
  });
  if (field === 'fob') {
    row.fobExc = next === null ? null : next * (previous ? (row.fobExc ?? previous) / previous : 1);
    row.fobExcLoc = next;
  }
  return true;
}

function mutateSupplierRow(state, supplierKey, rowId, field, value) {
  const supplier = state.suppliers.find((entry) => entry.key === supplierKey);
  const row = supplier && supplier.rows[rowId];
  if (!row || !mutateRow({ rows: [row], suppliers: [supplier] }, rowId, field, value)) return false;
  if (field === 'fob')
    Object.values(supplier.quotes[rowId] || {}).forEach((quote) => {
      quote.fob = row.fob;
      if (quote.pct !== null) quote.amt = row.fob === null ? null : (row.fob * quote.pct) / 100;
    });
  return true;
}

function mutateSetting(state, field, value) {
  if (!['cel', 'outlet', 'marginSlip'].includes(field)) return false;
  if (field === 'cel' && !LEVELS[value]) return false;
  const next = field === 'marginSlip' ? number(value) : String(value);
  if (field === 'marginSlip' && (next === null || next < 0 || next > 100)) return false;
  const previous = state.settings[field];
  if (previous === next) return false;
  state.settings[field] = next;
  if (field === 'marginSlip')
    state.suppliers.forEach((supplier) => {
      Object.values(supplier.quotes).forEach((quotes) =>
        Object.values(quotes).forEach((quote) => {
          quote.baseCost += ((quote.fob || 0) * (next - previous)) / 100;
        })
      );
    });
  return true;
}

function mutateMode(state, mode, enabled) {
  if (!MODES.includes(mode)) return false;
  if (!enabled && state.modes.length === 1 && state.modes[0] === mode) return false;
  if (enabled === state.modes.includes(mode)) return false;
  const next = enabled ? state.modes.concat(mode) : state.modes.filter((entry) => entry !== mode);
  state.modes = MODES.filter((entry) => next.includes(entry));
  return true;
}

function mutateConfirm(state, key, confirmed) {
  const supplier = state.suppliers.find((entry) => entry.key === key);
  if (!supplier || supplier.confirmed === confirmed) return false;
  supplier.confirmed = confirmed;
  if (!confirmed && state.mainSupplier === key) state.mainSupplier = null;
  return true;
}

function mutateMain(state, key) {
  if (state.mainSupplier === key) {
    state.mainSupplier = null;
    return true;
  }
  if (state.mainSupplier !== null || !state.suppliers.some((supplier) => supplier.key === key && supplier.confirmed)) return false;
  state.mainSupplier = key;
  return true;
}

const immutable =
  (mutate) =>
  (state, ...args) => {
    const draft = structuredClone(state);
    return mutate(draft, ...args) ? draft : state;
  };

export const updateSupplierRow = immutable(mutateSupplierRow);
export const updateSetting = immutable(mutateSetting);
export const setMode = immutable(mutateMode);
export const confirmSupplier = immutable(mutateConfirm);
export const setMainSupplier = immutable(mutateMain);

// Fill a field for several selected cost rows at once ("supplierKey:rowId" keys).
export const fillRows = immutable((state, selection, field, value) => {
  let changed = false;
  state.suppliers.forEach((supplier) =>
    state.rows.forEach((row) => {
      if (selection.has(`${supplier.key}:${row.id}`)) changed = mutateSupplierRow(state, supplier.key, row.id, field, value) || changed;
    })
  );
  return changed;
});
