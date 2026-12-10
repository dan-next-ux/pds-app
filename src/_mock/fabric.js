// Fabric & Material option lists, taken from the PDS prototype
// (productinformationmanager.azurewebsites.net: js/plp-data.js, js/plp-app.js). Replace with API data later.

export const MATERIALS = [
  'Cotton',
  'Organic Cotton',
  'Recycled Cotton',
  'Polyester',
  'Recycled Polyester',
  'Elastane',
  'Spandex',
  'Nylon',
  'Recycled Nylon',
  'Viscose',
  'Modal',
  'Lyocell',
  'Bamboo',
  'Silk',
  'Linen',
  'Organic Linen',
  'Hemp',
  'Wool',
  'Merino Wool',
  'Cashmere',
  'Acrylic',
  'Acetate',
  'Cupro',
  'Rayon',
  'Polypropylene',
  'Leather',
  'Faux Leather',
  'Rubber',
  'Cork',
  'Wood',
  'Metal',
  'Plastic',
  'EVA Foam',
  'Adhesive',
];

// Garment component types; each can be used once per piece.
export const COMPONENT_TYPES = ['Main', 'Lining', 'Trim', 'Contrast'];

export const INT_FABRIC_TYPES = ['Knitted', 'Woven', 'Other'];

export const CARE_LABELS = ['CARE-SWS', 'Care-SSZCE', 'Care-SWK', 'Care-DD-SBS'];

export const CARE_CODES = [
  '302 - 30 2 bar/no td/1 dot iron',
  '402 - 40 1 bar/no td/1 dot iron',
  '402H - 40 1 bar handwash/no td/1 dot iron',
  '603 - 60 no bar/no td/2 dot iron',
  'HW1 - Hand wash only',
  'B1 - Bleach when needed',
  'B2 - Do not bleach',
  'B3 - Non-chlorine bleach only',
  'C11 - Wash with similar colours',
  'C12 - Wash with dark colours only',
  'D1 - Wash inside out',
  'D2 - Remove belt before washing',
  'D3 - Wash separately first time',
  'G1 - Do not tumble dry',
  'G2 - Drip dry in shade',
  'G3 - Dry flat',
  'G4 - Line dry only',
  'K1 - Iron low heat only',
  'K2 - Iron on reverse',
  'K3 - Do not iron print/embroidery',
  'M1 - Dry clean only',
  'N1 - Do not dry clean',
  'T1 - Tumble dry low',
  'T2 - Tumble dry medium heat',
  'T3 - Reshape whilst damp',
];
