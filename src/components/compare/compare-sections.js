import { ATTRIBUTE_SECTIONS } from 'src/_mock/attributes';
import { COUNTRIES, SUPPLIER_OPTIONS } from 'src/_mock/suppliers';
import { COLOUR_OPTIONS, FILTER_OPTIONS } from 'src/_mock/style-admin';
import { CARTON_TYPE_OPTIONS, COMMONALITY_OPTIONS, HANG_BOX_OPTIONS, YES_NO_OPTIONS } from 'src/_mock/packaging';
import { setTotal, describeSet } from 'src/components/sets/set-logic';
import { LEVELS, fixed, money, comparisonSummaries } from 'src/components/costing/costing-logic';
import { setField, setHangBox, setAllCartons, setCommonality, setChannelField, sharedCartonValue } from 'src/components/packaging/packaging-logic';

// What the Compare page shows for each item tab: cards of rows, each row read from and
// written to the same per-item stores the tabs use, so an edit here is an edit there.
//
// A row is { id, label, kind: 'select' | 'number' | 'text' | 'readonly', options?,
// read(data), write?(data, value) }, where `data` is one item's bundle (see useCompareItem).
// A row with no value for an item (e.g. a second supplier it doesn't have) reads undefined.

const toOptions = (values) => values.map((value) => (typeof value === 'string' ? { value, label: value } : value));

const SUPPLIER_NAME_OPTIONS = SUPPLIER_OPTIONS.map((option) => ({ value: option.id, label: option.name }));
const COUNTRY_OPTIONS = toOptions(COUNTRIES);

const SUPPLIER_FIELDS = [
  ['countryOfOrigin', 'Country of Origin'],
  ['countryOfDispatch', 'Country of Dispatch'],
  ['pointOfDespatch', 'Point of Despatch'],
  ['originOfMaterials', 'Origin of Materials'],
];

const supplierCards = (count) =>
  Array.from({ length: Math.max(count, 1) }, (_, index) => {
    const read = (key) => (data) => data.suppliers[0][index]?.[key];
    const write = (key) => (data, value) =>
      data.suppliers[1]((prev) => prev.map((supplier, i) => (i === index ? { ...supplier, [key]: value } : supplier)));

    return {
      id: `supplier-${index}`,
      title: `Supplier ${index + 1}`,
      rows: [
        { id: 'supplierId', label: 'Supplier Name', kind: 'select', options: SUPPLIER_NAME_OPTIONS, read: read('supplierId'), write: write('supplierId') },
        ...SUPPLIER_FIELDS.map(([key, label]) => ({ id: key, label, kind: 'select', options: COUNTRY_OPTIONS, read: read(key), write: write(key) })),
        { id: 'styleNumber', label: 'Manufacturer’s Style Number', kind: 'text', read: read('styleNumber'), write: write('styleNumber') },
      ],
    };
  });

const attributeCards = () =>
  ATTRIBUTE_SECTIONS.map((section) => ({
    id: section.id,
    title: section.title,
    rows: section.attributes.map((attribute) => ({
      id: attribute.code,
      label: `${attribute.label} (${attribute.code})`,
      kind: 'select',
      clearable: true,
      options: toOptions(attribute.options),
      read: (data) => data.attributes[0][attribute.code] ?? '',
      write: (data, value) => data.attributes[1](attribute.code, value),
    })),
  }));

const setsCards = () => [
  {
    id: 'pieces',
    title: 'Number of Pieces',
    rows: [
      {
        id: 'total',
        label: 'Total Number of Pieces',
        kind: 'number',
        read: (data) => data.sets[0].total,
        write: (data, value) => data.sets[1]((prev) => setTotal(prev, value)),
      },
      { id: 'kind', label: 'Set Type', kind: 'readonly', read: (data) => (data.sets[0].total > 1 ? describeSet(data.sets[0]) : 'Single item') },
      {
        id: 'parts',
        label: 'Item Parts',
        kind: 'readonly',
        read: (data) =>
          data.sets[0].total > 1
            ? data.sets[0].parts.filter((part) => part.type).map((part) => `${part.qty}× ${part.type}`).join(', ')
            : '',
      },
    ],
  },
];

const fabricCards = () => [
  { id: 'composition', title: 'Composition', rows: [{ id: 'full', label: 'Full Composition', kind: 'readonly', read: (data) => data.composition }] },
];

const packaging = (update) => (data, value) => data.packaging[1]((prev) => update(prev, value));

const packagingCards = () => [
  {
    id: 'common',
    title: 'Common',
    rows: [
      { id: 'commonality', label: 'Packaging Commonality', kind: 'select', options: toOptions(COMMONALITY_OPTIONS), read: (data) => data.packaging[0].commonality, write: packaging(setCommonality) },
      { id: 'hangBox', label: 'Hanging or Boxed', kind: 'select', options: toOptions(HANG_BOX_OPTIONS), read: (data) => data.packaging[0].hangBox, write: packaging(setHangBox) },
      {
        id: 'pickQty',
        label: 'Picking Quantity',
        kind: 'number',
        read: (data) => data.packaging[0].pickQty,
        write: packaging((state, value) => setField(state, 'pickQty', value === '' ? '' : Number(value))),
      },
    ],
  },
  {
    id: 'carton',
    title: 'Carton',
    rows: [
      {
        id: 'cartonType',
        // Carton details are per option; Compare shows (and sets) the value all options share.
        label: 'Carton Type',
        kind: 'select',
        options: toOptions(CARTON_TYPE_OPTIONS),
        read: (data) => sharedCartonValue(data.packaging[0], 'online', 'cartonType'),
        write: packaging((state, value) => setAllCartons(state, 'online', 'cartonType', value)),
      },
      {
        id: 'unitsCarton',
        label: 'Units per Carton',
        kind: 'number',
        read: (data) => sharedCartonValue(data.packaging[0], 'online', 'unitsCarton'),
        write: packaging((state, value) => setAllCartons(state, 'online', 'unitsCarton', value === '' ? '' : Number(value))),
      },
    ],
  },
  {
    id: 'packed',
    title: 'Packed Item',
    rows: [
      {
        id: 'hanger',
        label: 'Includes Hanger',
        kind: 'select',
        options: toOptions(YES_NO_OPTIONS),
        read: (data) => data.packaging[0].online.hanger,
        write: packaging((state, value) => setChannelField(state, 'online', 'hanger', value)),
      },
      ...[
        ['packH', 'Pack Height (mm)'],
        ['packW', 'Pack Width (mm)'],
        ['packD', 'Pack Depth (mm)'],
        ['packWt', 'Pack Weight (g)'],
      ].map(([key, label]) => ({
        id: key,
        label,
        kind: 'number',
        read: (data) => data.packaging[0].online[key],
        write: packaging((state, value) => setChannelField(state, 'online', key, value === '' ? '' : Number(value))),
      })),
    ],
  },
];

const mainCost = (data) => {
  const state = data.costing;
  return comparisonSummaries(state).find((summary) => summary.supplier.key === state.mainSupplier);
};

const costingCards = () => [
  {
    id: 'settings',
    title: 'Costing Settings',
    rows: [
      { id: 'cel', label: 'Cost Entry Level', kind: 'readonly', read: (data) => LEVELS[data.costing.settings?.cel] ?? '' },
      { id: 'outlet', label: 'Outlet Type', kind: 'readonly', read: (data) => data.costing.settings?.outlet ?? '' },
    ],
  },
  {
    id: 'main',
    title: 'Main Cost',
    rows: [
      { id: 'supplier', label: 'Supplier', kind: 'readonly', read: (data) => mainCost(data)?.supplier.name ?? '' },
      { id: 'avgCost', label: 'Avg Cost', kind: 'readonly', read: (data) => (mainCost(data) ? money(mainCost(data).avgCost) : '') },
      { id: 'avgMargin', label: 'Avg Margin', kind: 'readonly', read: (data) => (mainCost(data) ? `${fixed(mainCost(data).avgMargin)}%` : '') },
    ],
  },
];

const style = (key) => ({
  read: (data) => data.style[0][key] ?? '',
  write: (data, value) => data.style[1]((prev) => ({ ...prev, [key]: value })),
});

const FILTER_LABELS = [
  ['filtDept', 'Department'],
  ['filtGender', 'Gender'],
  ['filtProdType', 'Product Type'],
  ['filtIntFab', 'International Fabric Type'],
  ['filtColor', 'Colour'],
  ['filtColor2', 'Colour 2'],
  ['filtAddSize1', 'Additional Sizes'],
  ['filtAddSize2', 'Additional Sizes 2'],
  ['filtBrand', 'Brand'],
];

const styleAdminCards = () => [
  {
    id: 'details',
    title: 'Style Details',
    rows: [
      { id: 'desc', label: 'Item Description', kind: 'text', ...style('desc') },
      { id: 'productName', label: 'Product Name', kind: 'text', ...style('productName') },
      { id: 'copyHeader', label: 'Copy Header', kind: 'text', ...style('copyHeader') },
      { id: 'selectedColour', label: 'Colour', kind: 'select', options: toOptions(COLOUR_OPTIONS), ...style('selectedColour') },
    ],
  },
  {
    id: 'filters',
    title: 'Search Filters',
    rows: FILTER_LABELS.map(([key, label]) => ({
      id: key,
      label,
      kind: 'select',
      clearable: true,
      options: toOptions(FILTER_OPTIONS[key]),
      ...style(key),
    })),
  },
];

// Left-hand section list, in tab order. `cards(bundles)` gets both items' data.
export const COMPARE_SECTIONS = [
  { id: 'supplier', title: 'Supplier', cards: (bundles) => supplierCards(Math.max(...bundles.map((b) => b?.suppliers[0].length ?? 0))) },
  { id: 'attributes', title: 'Attributes', cards: attributeCards },
  { id: 'sets-packs', title: 'Sets & Packs', cards: setsCards },
  { id: 'fabric-material', title: 'Fabric & Material', cards: fabricCards },
  { id: 'packaging', title: 'Packaging & Presentation', cards: packagingCards },
  { id: 'costing', title: 'Costing', cards: costingCards },
  { id: 'style-admin', title: 'Style Admin', cards: styleAdminCards },
];
