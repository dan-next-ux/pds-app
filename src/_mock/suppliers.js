// Placeholder supplier data matching the Figma frame. Replace with API data later.

export const SUPPLIER_OPTIONS = [
  { id: 'D52791', name: 'NSL India', country: 'PT', label: 'NSL India - D65850 - IN' },
  { id: 'D60001', name: 'Global Threads Ltd', country: 'TR', label: 'Global Threads Ltd - D60001 - TR' },
  { id: 'D41220', name: 'Sunrise Apparel', country: 'BD', label: 'Sunrise Apparel - D41220 - BD' },
  { id: 'D38114', name: 'Lanka Knit Co', country: 'LK', label: 'Lanka Knit Co - D38114 - LK' },
];

export const COUNTRIES = ['Bangladesh', 'China', 'India', 'Portugal', 'Sri Lanka', 'Turkey', 'United Kingdom', 'Vietnam'];

export const EMPTY_SUPPLIER = {
  supplierId: '',
  countryOfOrigin: '',
  countryOfDispatch: '',
  pointOfDespatch: '',
  originOfMaterials: '',
  styleNumber: '',
};

const DEFAULT_SUPPLIERS = [
  {
    supplierId: 'D52791',
    countryOfOrigin: 'India',
    countryOfDispatch: 'India',
    pointOfDespatch: 'India',
    originOfMaterials: 'India',
    styleNumber: 'NSL India - D65850 - IN',
  },
  {
    supplierId: 'D60001',
    countryOfOrigin: 'Turkey',
    countryOfDispatch: 'Turkey',
    pointOfDespatch: 'Turkey',
    originOfMaterials: 'Portugal',
    styleNumber: 'GTL - 60001 - TR',
  },
];

export const getItemSuppliers = (itemId) => DEFAULT_SUPPLIERS.map((supplier) => ({ ...supplier }));
