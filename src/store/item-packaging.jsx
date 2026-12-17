import { getItemPackaging } from 'src/_mock/packaging';

import { createItemStore } from './create-item-store';

// Packaging & Presentation state per item: { commonality, hangBox, pickQty, online, retail,
// conveyable, breakable, slashRisk }. Shape and rules live in src/components/packaging.
export const [ItemPackagingProvider, useItemPackaging] = createItemStore('Packaging & Presentation', getItemPackaging);
