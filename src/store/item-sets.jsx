import { initialSetState } from 'src/components/sets/set-logic';

import { createItemStore } from './create-item-store';

// Sets & Packs state per item: { total, parts }.
export const [ItemSetsProvider, useItemSets] = createItemStore('Sets & Packs', initialSetState);
