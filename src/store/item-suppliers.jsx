import { EMPTY_SUPPLIER, SUPPLIER_OPTIONS, getItemSuppliers } from 'src/_mock/suppliers';

import { createItemStore } from './create-item-store';

// Suppliers per item: [{ key, supplierId, countryOfOrigin, …, styleNumber }].
// Read by the Supplier screen and by Costing (one cost row set per supplier).

let nextKey = 0;
export const newSupplier = () => ({ ...EMPTY_SUPPLIER, key: `new-${nextKey++}` });

// Fixed keys so rows keep their identity until the item is first edited.
const load = (itemId) => getItemSuppliers(itemId).map((supplier, i) => ({ ...supplier, key: `initial-${i}` }));

export const [ItemSuppliersProvider, useItemSuppliers] = createItemStore('Suppliers', load);

// Display details (name, id, country) for a supplier row, or undefined if none chosen.
export const supplierDetails = (supplier) => SUPPLIER_OPTIONS.find((option) => option.id === supplier.supplierId);
