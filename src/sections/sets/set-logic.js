// Sets & Packs rules, ported from the PDS prototype (js/plp-app.js: recalcSetConfigs,
// updateItemsInSet, getSetItemPartsDescriptor) with its `setTotalPiecesLessRestrictive`
// behaviour: rows holding data are never deleted to make the totals fit.

export const SET_PRODUCT_TYPES = ['Dresses', 'Tops', 'Bottoms', 'Jackets', 'Accessories', 'Waistcoat'];

let nextKey = 0;
export const blankPart = (qty = '') => ({ key: nextKey++, type: '', qty, uniqueComps: 1 });

// Fixed key so the default row keeps its identity until the item is first edited.
export const initialSetState = () => ({ total: 1, parts: [{ key: 'initial', type: '', qty: 1, uniqueComps: 1 }] });

const isPositiveInt = (value) => Number.isInteger(Number(value)) && Number(value) > 0 && value !== '';

export const toPositiveInt = (value) => (isPositiveInt(value) ? Number(value) : '');

export const sumPieces = (parts) => parts.reduce((sum, part) => sum + (isPositiveInt(part.qty) ? Number(part.qty) : 0), 0);

export function recalcParts(total, parts) {
  if (total === 1) return [blankPart(1)];
  if (!parts.length) return [blankPart(total)];

  const normalized = parts.map((part) => ({ ...part, qty: toPositiveInt(part.qty), uniqueComps: part.uniqueComps || 1 }));
  const sum = sumPieces(normalized);

  // Totals match: drop empty rows.
  if (sum > 0 && total === sum) return normalized.filter((part) => isPositiveInt(part.qty));

  // Pieces left to allocate: make sure there is an empty row to put them in.
  if (sum > 0 && total > sum && !normalized.some((part) => !isPositiveInt(part.qty))) {
    return [...normalized, blankPart()];
  }

  // Total below the sum: keep everything and let the user adjust (shown as a mismatch).
  return normalized;
}

export function setTotal(state, value) {
  const total = Math.max(1, toPositiveInt(value) || 1);
  let { parts } = state;

  // Untouched default row follows the total.
  const [first] = parts;
  const isDefault = !parts.length || (parts.length === 1 && !first.type && Number(first.qty) === state.total);
  if (total !== state.total && isDefault) parts = [first ? { ...first, qty: total } : blankPart(total)];

  return { total, parts: recalcParts(total, parts) };
}

const updatePart = (state, index, patch) => ({
  ...state,
  parts: recalcParts(
    state.total,
    state.parts.map((part, i) => (i === index ? { ...part, ...patch } : part))
  ),
});

export const setPartType = (state, index, type) => {
  const duplicate = type && state.parts.some((part, i) => i !== index && part.type === type);
  return duplicate ? state : updatePart(state, index, { type });
};

export const setPartQty = (state, index, value) => {
  const qty = toPositiveInt(value);
  const uniqueComps = Math.min(state.parts[index].uniqueComps || 1, qty || 1);
  return updatePart(state, index, { qty, uniqueComps });
};

export const setPartUniqueComps = (state, index, value) => {
  const max = Number(state.parts[index].qty) || 1;
  return updatePart(state, index, { uniqueComps: Math.min(toPositiveInt(value) || 1, max) });
};

export const removePart = (state, index) =>
  state.parts.length <= 1
    ? state
    : { ...state, parts: recalcParts(state.total, state.parts.filter((_, i) => i !== index)) };

// "Set", "Multipack" or "Set Pack" once every piece is allocated to a typed row.
export function describeSet({ total, parts }) {
  if (total < 2) return '';

  const qtyByType = {};
  let allocated = 0;
  parts.forEach((part) => {
    if (!part.type || !isPositiveInt(part.qty)) return;
    qtyByType[part.type] = (qtyByType[part.type] || 0) + Number(part.qty);
    allocated += Number(part.qty);
  });

  const quantities = Object.values(qtyByType);
  if (!quantities.length || allocated !== total) return '';

  const allEqual = quantities.length > 1 && quantities.every((qty) => qty === quantities[0]);
  if (total >= 4 && quantities.length >= 2 && allEqual) return 'Set Pack';
  if (quantities.length === 1) return 'Multipack';
  return 'Set';
}
