import { useMemo } from 'react';

import { getPackagingFlags } from 'src/_mock/packaging';
import { useCosting } from 'src/components/costing/use-costing';
import { missingFields as missingCosting } from 'src/components/costing/costing-logic';
import { missingBySection } from 'src/components/packaging/packaging-logic';
import { componentTotal, resolveParts } from 'src/components/fabric/fabric-logic';
import { missingFields as missingStyleAdmin } from 'src/components/style-admin/style-admin-logic';

import { useItemSets } from './item-sets';
import { useItemFabric } from './item-fabric';
import { useItemSuppliers } from './item-suppliers';
import { useItemPackaging } from './item-packaging';
import { useItemStyleAdmin } from './item-style-admin';
import { countMissingRequired, useItemAttributes } from './item-attributes';

// Missing required fields per item tab, keyed by the tab's path (see itemNavData).
// Each count uses the same rules as the tab's own section chips and warnings.

const SUPPLIER_FIELDS = ['supplierId', 'countryOfOrigin', 'countryOfDispatch', 'pointOfDespatch', 'originOfMaterials'];

const blank = (value) => value == null || String(value).trim() === '';
const count = (list, isMissing) => list.filter(isMissing).length;

const missingSuppliers = (suppliers) =>
  suppliers.reduce((sum, supplier) => sum + count(SUPPLIER_FIELDS, (key) => blank(supplier[key])), 0);

// A set needs a product type on every part.
const missingSets = (sets) => (sets.total > 1 ? count(sets.parts, (part) => !part.type) : 0);

// Each composition needs a product type, and each component a type and a 100% total.
const missingFabric = (parts) =>
  parts.reduce(
    (sum, part) =>
      sum +
      (part.type ? 0 : 1) +
      part.components.reduce((n, c) => n + (c.type ? 0 : 1) + (componentTotal(c) === 100 ? 0 : 1), 0),
    0
  );

const missingPackaging = (state, flags) =>
  flags.hasSizeRange ? Object.values(missingBySection(state, flags)).reduce((a, b) => a + b, 0) : 0;

export function useMissingCounts(itemId) {
  const [suppliers] = useItemSuppliers(itemId);
  const [attributes] = useItemAttributes(itemId);
  const [sets] = useItemSets(itemId);
  const [fabric] = useItemFabric(itemId);
  const [packaging] = useItemPackaging(itemId);
  const [costing] = useCosting(itemId);
  const [styleAdmin] = useItemStyleAdmin(itemId);

  return useMemo(
    () => ({
      supplier: missingSuppliers(suppliers),
      attributes: countMissingRequired(attributes),
      'sets-packs': missingSets(sets),
      'fabric-material': missingFabric(resolveParts(sets, fabric)),
      packaging: missingPackaging(packaging, getPackagingFlags(itemId)),
      costing: missingCosting(costing).length,
      'style-admin': missingStyleAdmin(styleAdmin).length,
    }),
    [itemId, suppliers, attributes, sets, fabric, packaging, costing, styleAdmin]
  );
}
