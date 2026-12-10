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

export const CARTON_TYPE_OPTIONS = ['BDCM1', 'BDCM2', 'BDCM3', 'NStandard'];

export const YES_NO_OPTIONS = ['Y', 'N'];

// Known carton sizes (cm / g). NStandard is a custom carton: dimensions are entered by hand.
export const CARTON_PRESETS = {
  BDCM1: { h: 40, w: 30, d: 60, wt: 695 },
  BDCM2: { h: 40, w: 30, d: 40, wt: 463 },
  BDCM3: { h: 20, w: 30, d: 60, wt: 595 },
};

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
  cartonType: '',
  cartonReason: '',
  cartonH: '',
  cartonW: '',
  cartonD: '',
  cartonWt: '',
  unitsCarton: '',
  hanger: '',
  packH: '',
  packW: '',
  packD: '',
  packWt: '',
});

export const emptyPackaging = () => ({
  commonality: '',
  hangBox: '',
  pickQty: '',
  online: emptyChannel(),
  retail: emptyChannel(),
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
    cartonType: 'BDCM1',
    ...{ cartonH: 40, cartonW: 30, cartonD: 60, cartonWt: 695 },
    unitsCarton: 25,
    hanger: 'N',
    ...{ packH: 56, packW: 29, packD: 3, packWt: 402 },
  },
  retail: {
    ...emptyChannel(),
    label: 'Tops & Dresses - Flat Packed (NX355)',
    wh: 'Regular S9 bag (S9)',
    hanger: 'N',
  },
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
