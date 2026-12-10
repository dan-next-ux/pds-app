import { ItemSetsProvider } from './item-sets';
import { ItemFabricProvider } from './item-fabric';
import { ItemCostingProvider } from './item-costing';
import { ItemSuppliersProvider } from './item-suppliers';
import { ItemPackagingProvider } from './item-packaging';
import { ItemAttributesProvider } from './item-attributes';
import { ItemStyleAdminProvider } from './item-style-admin';

// All per-item session stores. Add new item screens' providers here.
const PROVIDERS = [
  ItemSuppliersProvider,
  ItemAttributesProvider,
  ItemSetsProvider,
  ItemFabricProvider,
  ItemPackagingProvider,
  ItemCostingProvider,
  ItemStyleAdminProvider,
];

export function ItemDataProvider({ children }) {
  return PROVIDERS.reduceRight((acc, Provider) => <Provider>{acc}</Provider>, children);
}
