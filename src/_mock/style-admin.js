// Style Admin option lists and seed data, taken from the PDS prototype
// (productinformationmanager.azurewebsites.net: tabs/style-admin.js, js/plp-data.js,
// js/plp-app.js). Replace with API data later.

import { ITEMS } from './items';

// Selectable colours (prototype COLOUR_OPTIONS). An item's own colour is added if missing.
export const COLOUR_OPTIONS = [
  'Raspberry', 'Pink', 'Chambray', 'Blue', 'Gingham', 'Check', 'Ocean', 'Sage', 'Green', 'Floral',
  'Cream', 'Caramel', 'Brown', 'Black', 'Ivory', 'Navy', 'Camel', 'Red', 'White', 'Burgundy',
];

// "Product Information" pair (prototype DELIV_OPTS): each value may be used only once.
export const PRODUCT_INFORMATION_OPTIONS = ['Personalised Delivery', 'Personalised Returns'];

export const WASH_OPTIONS = ['Machine washable', 'Hand wash only', 'Dry clean only', 'Wipe clean only'];

export const FILTER_OPTIONS = {
  filtDept: ['Womenswear', 'Menswear', 'Childrenswear', 'Homeware'],
  filtGender: ['Women', 'Men', 'Unisex'],
  filtProdType: ['Dresses', 'Tops', 'Bottoms', 'Accessories', 'Footwear'],
  filtIntFab: ['Woven', 'Knitwear', 'Denim', 'Silk', 'Synthetic', 'Lace'],
  filtColor: ['Pink', 'Blue', 'Green', 'Black', 'White', 'Neutral', 'Red', 'Purple'],
  filtColor2: ['White', 'Black', 'Red'],
  filtAddSize1: ['Tall', 'Petite'],
  filtAddSize2: ['Curve'],
  filtBrand: ['Next', 'Lipsy', 'Signature'],
};

// Fields that must have a value before "Data Complete" can be ticked
// (prototype DATA_COMPLETE_REQUIRED_FIELDS), keyed by Style Admin field.
export const DATA_COMPLETE_REQUIRED = [
  { key: 'desc', label: 'Item Description' },
  { key: 'productName', label: 'Product Name' },
  { key: 'copyHeader', label: 'Copy Header' },
  { key: 'selectedColour', label: 'Colour' },
  { key: 'primFeat1', label: 'Primary Copy Feature' },
  { key: 'prodInfo1', label: 'Product Information (1)' },
  { key: 'prodInfo2', label: 'Product Information (2)' },
  { key: 'filtDept', label: 'Department' },
  { key: 'filtGender', label: 'Gender' },
  { key: 'filtProdType', label: 'Product Type' },
  { key: 'filtColor', label: 'Colour (Search Filters)' },
  { key: 'filtColor2', label: 'Colour 2 (Search Filters)' },
  { key: 'filtBrand', label: 'Brand' },
  { key: 'measNeck', label: 'Standard Side Neck To Hem (cm)' },
];

const SIZE_RUN = '6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 10 Tall, 12 Tall, 14 Tall, 16 Tall, 18 Tall, 20 Tall';

export function getItemStyleAdmin(itemId) {
  const item = ITEMS.find((entry) => entry.id === itemId);
  const colour = item?.colour ?? '';

  return {
    desc: item?.name ?? '',
    styleNumber: `SU-${itemId.slice(1, 4)}-${itemId.slice(-3)}`,
    productName: '',
    copyBrand: 'Next',
    copyHeader: '',
    // Colours this style comes in (rows of Associated Items); the item's own colour first.
    colours: [colour, 'Pink', 'Blue', 'Black'].filter(Boolean),
    selectedColour: colour,
    primFeat1: '',
    prodInfo1: '',
    prodInfo2: '',
    washInst: 'Machine washable',
    sizesPrices: SIZE_RUN,
    price: item?.retailPrice ?? null,
    filtDept: 'Womenswear',
    filtGender: 'Women',
    filtProdType: '',
    filtIntFab: 'Woven',
    filtColor: '',
    filtColor2: '',
    filtAddSize1: 'Tall',
    filtAddSize2: '',
    filtBrand: 'Next',
    measNeck: '',
    publication: { date: '2026-02-03', range: '*G01 Dir Feb' },
    approvals: {
      merchandiser: { name: 'Jade Crawford', date: '2026-01-03' },
      buyer: { name: 'Imogen Williams', date: '2026-01-02' },
    },
    dataComplete: false,
  };
}
