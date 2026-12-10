import { getItemStyleAdmin } from 'src/_mock/style-admin';

import { createItemStore } from './create-item-store';

// Style Admin state per item (see getItemStyleAdmin for the shape).
export const [ItemStyleAdminProvider, useItemStyleAdmin] = createItemStore('Style Admin', getItemStyleAdmin);
