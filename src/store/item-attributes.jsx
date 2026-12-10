import { useMemo } from 'react';

import { ATTRIBUTE_SECTIONS, getItemAttributes } from 'src/_mock/attributes';

import { createItemStore } from './create-item-store';

// Attribute values per item, shared by the Attributes screen and the nav badge.
const [ItemAttributesProvider, useAttributesData] = createItemStore('Attributes', getItemAttributes);

export { ItemAttributesProvider };

export function useItemAttributes(itemId) {
  const [values, update] = useAttributesData(itemId);
  return [values, (code, next) => update((prev) => ({ ...prev, [code]: next }))];
}

// Same rule as the prototype's missing-data badge: only required attributes count.
export const countMissingRequired = (values, attributes = ATTRIBUTE_SECTIONS.flatMap((s) => s.attributes)) =>
  attributes.filter((attribute) => attribute.required && !values[attribute.code]).length;

const REQUIRED_ATTRIBUTES = ATTRIBUTE_SECTIONS.flatMap((section) => section.attributes).filter((a) => a.required);

// How complete an item's required attributes are: { missing, total, percent }.
export function useAttributeProgress(itemId) {
  const [values] = useAttributesData(itemId);

  return useMemo(() => {
    const total = REQUIRED_ATTRIBUTES.length;
    const missing = countMissingRequired(values, REQUIRED_ATTRIBUTES);
    return { missing, total, percent: total ? Math.round(((total - missing) / total) * 100) : 100 };
  }, [values]);
}
