import { useItemSets } from 'src/store/item-sets';
import { useItemSuppliers } from 'src/store/item-suppliers';
import { useItemPackaging } from 'src/store/item-packaging';
import { useItemAttributes } from 'src/store/item-attributes';
import { useItemStyleAdmin } from 'src/store/item-style-admin';
import { useCompositionSummary } from 'src/store/item-fabric';
import { useCosting } from 'src/components/costing/use-costing';

// One item's tab data for the Compare page: [value, update] pairs from the shared
// stores (costing and composition are read-only here). Hooks always run, so an empty
// compare slot reads a placeholder id and the caller ignores the result.
const NO_ITEM = '__none__';

export function useCompareItem(item) {
  const itemId = item?.id ?? NO_ITEM;

  const bundle = {
    suppliers: useItemSuppliers(itemId),
    attributes: useItemAttributes(itemId),
    sets: useItemSets(itemId),
    composition: useCompositionSummary(itemId),
    packaging: useItemPackaging(itemId),
    costing: useCosting(itemId)[0],
    style: useItemStyleAdmin(itemId),
  };

  return item ? bundle : null;
}
