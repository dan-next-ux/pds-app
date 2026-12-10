import { useMemo } from 'react';

import { getSupplierCostingSeed } from 'src/_mock/costing';
import { useItemCosting } from 'src/store/item-costing';
import { supplierDetails, useItemSuppliers } from 'src/store/item-suppliers';

import { reconcile } from './costing-logic';

// Costing state with one entry per chosen supplier on the Supplier tab. A supplier row
// whose choice changes gets a fresh cost entry (its key includes the supplier id).
const toCostingSupplier = (supplier) => {
  const details = supplierDetails(supplier);
  return {
    key: `${supplier.key}|${supplier.supplierId}`,
    supplierId: supplier.supplierId,
    name: details?.name ?? '',
    code: details?.id ?? '',
    coo: supplier.countryOfOrigin,
    cod: supplier.countryOfDispatch,
    pod: supplier.pointOfDespatch,
  };
};

export function useCosting(itemId) {
  const [rawState, update] = useItemCosting(itemId);
  const [suppliers] = useItemSuppliers(itemId);

  const costingSuppliers = useMemo(() => suppliers.map(toCostingSupplier), [suppliers]);
  const state = useMemo(
    () => reconcile(rawState, costingSuppliers, (supplier) => getSupplierCostingSeed(itemId, supplier.supplierId)),
    [rawState, costingSuppliers, itemId]
  );

  // Every edit starts from the reconciled state, so new supplier entries are stored with it.
  const seedFor = (supplier) => getSupplierCostingSeed(itemId, supplier.supplierId);
  const apply = (operation) => update((prev) => operation(reconcile(prev, costingSuppliers, seedFor)));

  return [state, apply];
}
