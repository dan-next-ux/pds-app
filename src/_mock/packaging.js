// Packaging & Presentation options and sample data, taken from the PDS prototype
// (tabs/packaging-presentation.js, js/plp-app.js, js/plp-data.js). Replace with API data later.

export const COMMONALITY = {
  common: 'Common',
  uncommonLabelling: 'Uncommon Labelling',
  uncommonPackaging: 'Uncommon Packaging',
};

export const COMMONALITY_OPTIONS = Object.values(COMMONALITY);

export const HANG_BOX_OPTIONS = ['Boxed', 'Hanging'];

export const LABEL_CODE_OPTIONS = [
  'Tops & Dresses - Flat Packed (NX355)',
  'Dresses - Flat Packed (NX356)',
  'Hanging Garment (NX356)',
  'Bottoms - Flat Packed (NX357)',
  'Footwear Box (NX888)',
  'Accessories Bag (NX999)',
  'Lingerie Hanger (NX222)',
];

export const WAREHOUSE_CODE_OPTIONS = [
  'Regular S9 bag (S9)',
  'Large S10 bag (S10)',
  'Hanging Bag (H1)',
  'Eco Bag (E1)',
  'Premium Garment Bag (GB1)',
  'Shoe Box Outer (SB1)',
  'Dust Bag (DB1)',
  'Small Polybag (P1)',
];

export const MAIN_POS_OPTIONS = [
  'Womens POS Ticket No Price (A29N)',
  'Womens POS Ticket Stick Price (Z31N)',
  'Womens POS Ticket With Price (A30N)',
  'Premium POS Ticket (P01)',
  'Shoe Box Ticket (S01)',
  'Accessory Tag (AT1)',
  'Lingerie Tag (L01)',
];

const POS_CONV = [
  'ASIS',
  'WOMENSWEAR CLOTHING (WWCL)',
  'SIGNATURE CLOTHING (SIG)',
  'WOMENSWEAR ACCESSORIES (WWAC)',
  'LINGERIE (LING)',
];

// The prototype's retail list carries one extra entry.
export const POS_CONV_OPTIONS = { online: POS_CONV, retail: [...POS_CONV, 'Womens POS Ticket With Price (A30N)'] };

// Carton types from the Carton Section prototype (github.com/dan-next-ux/PDS-Carton-Section),
// in its sortKey order. Size is height / width / depth in cm and weight in kg. A standard type's
// size is fixed; a non-standard one is keyed in per option (the type's size is only the
// starting value), and `reasonRequired` also asks why it's needed.
export const CARTON_TYPES = [
  { value: 'BDCM1', h: 40, w: 30, d: 60, wt: 695 },
  { value: 'Hang BDCM1', h: 40, w: 30, d: 60, wt: 695 },
  { value: 'BDCM2', h: 40, w: 30, d: 40, wt: 463 },
  { value: 'BDCM3', h: 20, w: 30, d: 60, wt: 595 },
  { value: 'BDCM4', h: 20, w: 30, d: 40, wt: 385 },
  { value: 'BDCM 6', h: 30, w: 30, d: 60, wt: 699 },
  { value: 'NSTANDARD', h: 0, w: 0, d: 0, wt: 0, nonStandard: true, reasonRequired: true },
  { value: 'Hanging', h: 0, w: 0, d: 0, wt: 0 },
  { value: 'Refurb Bxd', h: 0, w: 0, d: 0, wt: 0, nonStandard: true },
  { value: 'BDCM-NStd', h: 0, w: 0, d: 0, wt: 0, nonStandard: true },
  { value: 'Direct Des', h: 10, w: 10, d: 10, wt: 10, nonStandard: true },
];

export const CARTON_TYPE_OPTIONS = CARTON_TYPES.map((type) => type.value);

// Why a non-standard carton is needed. Stored by value, shown by label.
export const CARTON_REASONS = [
  { value: 1, label: 'Size of Product requires non-standard carton' },
  { value: 2, label: 'Supplier only uses 1 size of carton' },
  { value: 3, label: 'Transport requires particular type/size of carton' },
  { value: 4, label: 'Carton size does not fit picking quantity' },
  { value: 5, label: 'Contents are breakable/fragile' },
  { value: 6, label: 'Product too heavy for standard carton' },
  { value: 7, label: 'This item is planned refurb.' },
  { value: 8, label: 'Planned Retail Only Line' },
];

export const YES_NO_OPTIONS = ['Y', 'N'];

// Choosing a warehouse packaging code fills the online packed-item size (mm).
export const WAREHOUSE_PACK_PRESETS = {
  'Regular S9 bag (S9)': { h: 280, w: 200, d: 15 },
  'Large S10 bag (S10)': { h: 380, w: 300, d: 20 },
  'Hanging Bag (H1)': { h: 700, w: 350, d: 10 },
  'Eco Bag (E1)': { h: 300, w: 220, d: 12 },
  'Premium Garment Bag (GB1)': { h: 750, w: 400, d: 10 },
  'Shoe Box Outer (SB1)': { h: 130, w: 220, d: 110 },
  'Dust Bag (DB1)': { h: 250, w: 200, d: 5 },
  'Small Polybag (P1)': { h: 180, w: 130, d: 8 },
};

// ----------------------------------------------------------------------

const emptyChannel = () => ({
  label: '',
  wh: '',
  mainPos: '',
  pos: '',
  comments: '',
  hanger: '',
  packH: '',
  packW: '',
  packD: '',
  packWt: '',
});

// The item's options (colour/size variants). Every item gets the same three until option
// data comes from the API.
export const PACK_OPTIONS = [
  { id: '01', label: '01 - S' },
  { id: '02', label: '02 - M' },
  { id: '03', label: '03 - L' },
];

// Carton details are set per option, for each channel.
export const emptyCarton = () => ({
  cartonType: '',
  cartonReason: '',
  cartonH: '',
  cartonW: '',
  cartonD: '',
  cartonWt: '',
  unitsCarton: '',
});

const optionCartons = (carton = emptyCarton) =>
  PACK_OPTIONS.map((option) => ({ ...option, online: carton(), retail: carton() }));

export const emptyPackaging = () => ({
  commonality: '',
  hangBox: '',
  pickQty: '',
  online: emptyChannel(),
  retail: emptyChannel(),
  cartons: optionCartons(),
  conveyable: '',
  breakable: '',
  slashRisk: '',
});

// Values from the prototype's first sample item (W96-231).
const SAMPLE = {
  ...emptyPackaging(),
  commonality: COMMONALITY.uncommonLabelling,
  hangBox: 'Boxed',
  pickQty: 1,
  online: {
    ...emptyChannel(),
    label: 'Tops & Dresses - Flat Packed (NX355)',
    wh: 'Regular S9 bag (S9)',
    mainPos: 'Womens POS Ticket No Price (A29N)',
    pos: 'WOMENSWEAR CLOTHING (WWCL)',
    hanger: 'N',
    ...{ packH: 56, packW: 29, packD: 3, packWt: 402 },
  },
  retail: {
    ...emptyChannel(),
    label: 'Tops & Dresses - Flat Packed (NX355)',
    wh: 'Regular S9 bag (S9)',
    hanger: 'N',
  },
  cartons: optionCartons(() => ({ ...emptyCarton(), cartonType: 'BDCM1', cartonH: 40, cartonW: 30, cartonD: 60, cartonWt: 695, unitsCarton: 30 })),
  conveyable: 'Y',
  breakable: 'N',
  slashRisk: 'N',
};

export const getItemPackaging = (itemId) => structuredClone(itemId === 'G21274' ? SAMPLE : emptyPackaging());

// What the prototype derives from other data: no cost estimate locks Carton and Warehouse;
// no size range locks the whole tab.
const ITEM_FLAGS = {
  G44003: { hasEstimate: false }, // "Costings not confirmed"
  G43913: { hasSizeRange: false },
};

export const getPackagingFlags = (itemId) => ({ hasEstimate: true, hasSizeRange: true, ...ITEM_FLAGS[itemId] });
