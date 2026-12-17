import { useMemo } from 'react';

import { summarise, resolveParts } from 'src/components/fabric/fabric-logic';

import { useItemSets } from './item-sets';
import { createItemStore } from './create-item-store';

// Fabric & Material state per item: { parts: [composition card], signature } (see
// src/components/fabric/fabric-logic.js). Cards line up with the Sets & Packs pieces; `signature` records
// the Sets & Packs rows they were last synced against.
export const [ItemFabricProvider, useItemFabric] = createItemStore('Fabric & Material', () => ({ parts: [] }));

// Full composition text (e.g. "Top: Main 95% Cotton, 5% Elastane."), or '' until every card is
// complete. Pass the item's Sets & Packs state to reflect piece changes made since the last Fabric edit.
export const compositionSummary = (fabric, sets) => {
  const parts = sets ? resolveParts(sets, fabric) : (fabric?.parts ?? []);
  if (!parts.length) return '';
  const { valid, text } = summarise(parts);
  return valid ? text : '';
};

// Convenience hook: the item's current full composition text.
export function useCompositionSummary(itemId) {
  const [fabric] = useItemFabric(itemId);
  const [sets] = useItemSets(itemId);
  return useMemo(() => compositionSummary(fabric, sets), [fabric, sets]);
}
