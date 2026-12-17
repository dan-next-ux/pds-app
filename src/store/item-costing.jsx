import { getCostingSeed } from 'src/_mock/costing';
import { createInitialState } from 'src/components/costing/costing-logic';

import { createItemStore } from './create-item-store';

// Costing state per item: settings, cost rows, transport modes, main supplier and a
// cost entry per supplier (see src/components/costing/costing-logic.js). Supplier entries
// are matched to the Supplier tab's rows when read (see useCosting in src/components/costing).
export const [ItemCostingProvider, useItemCosting] = createItemStore('Costing', (itemId) =>
  createInitialState(getCostingSeed(itemId))
);
