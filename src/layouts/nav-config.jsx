// Grouped nav items. Groups are separated by a 32px gap, as in the design.

export const navData = [
  {
    items: [{ title: 'Overview', path: '/', icon: 'lucide:gallery-vertical-end' }],
  },
  {
    items: [
      { title: 'Create', path: '/create', icon: 'lucide:circle-plus' },
      { title: 'Group', path: '/group', icon: 'lucide:group' },
      { title: 'Compare', path: '/compare', icon: 'lucide:scale' },
    ],
  },
  {
    items: [
      { title: 'Estimate', path: '/estimate', icon: 'lucide:trending-up-down' },
      { title: 'Size', path: '/size', icon: 'lucide:ruler' },
      { title: 'Contract', path: '/contract', icon: 'lucide:scroll' },
    ],
  },
];

// A collection is season (SS/AW + 2-digit year) › category (AA, AB, …) › subcategory
// (category + 2-digit number). Replace these lists with API data later.
export const SEASONS = ['SS25', 'AW25', 'SS26', 'AW26', 'SS27', 'AW27'];
export const CATEGORIES = ['AA', 'AB', 'AC', 'AD', 'AE'];
const SUBCATEGORY_COUNT = 6;
export const subcategoriesFor = (category) =>
  Array.from({ length: SUBCATEGORY_COUNT }, (_, i) => `${category}${String(i + 1).padStart(2, '0')}`);

export const DEFAULT_COLLECTION = { season: 'SS26', category: 'AA', subcategory: 'AA02' };
export const formatCollection = ({ season, category, subcategory }) => [season, category, subcategory].join(' • ');

// Nav shown once an item is selected. Paths are relative to /items/:itemId.
export const itemNavData = [
  { title: 'Supplier', path: 'supplier', icon: 'lucide:factory' },
  { title: 'Attributes', path: 'attributes', icon: 'lucide:tag' },
  { title: 'Sets & Packs', path: 'sets-packs', icon: 'lucide:layers' },
  { title: 'Fabric & Material', path: 'fabric-material', icon: 'lucide:shirt' },
  { title: 'Packaging & Presentation', path: 'packaging', icon: 'lucide:package-open' },
  { title: 'Costing', path: 'costing', icon: 'lucide:calculator' },
  { title: 'Style Admin', path: 'style-admin', icon: 'lucide:sliders-horizontal' },
];

export const itemPath = (itemId, section = itemNavData[0].path) => `/items/${itemId}/${section}`;
