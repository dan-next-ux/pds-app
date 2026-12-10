// Attribute definitions, taken from the Attributes tab of the PDS prototype
// (productinformationmanager.azurewebsites.net, tabs/attributes.js). Replace with API data later.
// `code` is the attribute number; `required` mirrors the prototype's missing-data rules.

export const ATTRIBUTE_SECTIONS = [
  {
    id: 'common',
    title: 'Commonly Used Attributes',
    attributes: [
      { code: '01', label: 'End Use', required: true, options: ['Casual', 'Workwear', 'Party', 'Sport', 'Loungewear'] },
      { code: '04', label: 'Character / Print Type', required: true, options: ['Floral', 'Stripe', 'Animal', 'Graphic', 'Spot'] },
      { code: '31', label: 'Collab / Licence Type', options: ['None', 'Disney', 'Marvel', 'Brand Collab', 'Influencer Edit'] },
      { code: '43', label: 'Denim Wash', options: ['Light Wash', 'Mid Wash', 'Dark Wash', 'Black', 'Acid Wash'] },
      { code: '47', label: 'Fit', options: ['Skinny', 'Slim', 'Regular', 'Loose', 'Wide Leg'] },
      { code: '07', label: 'Neckline', required: true, options: ['V-Neck', 'Crew Neck', 'Scoop Neck', 'Square Neck', 'High Neck'] },
      { code: '02', label: 'Outerwear Style', options: ['Coat', 'Jacket', 'Blazer', 'Gilet', 'Shacket'] },
      { code: '34', label: 'Pack / Sets', options: ['Single Item', '2 Pack', '3 Pack', 'Multipack', 'Matching Set'] },
      { code: '03', label: 'Shape', required: true, options: ['A-Line', 'Fitted', 'Relaxed', 'Oversized', 'Shift'] },
      { code: '59', label: 'Length', options: ['Mini', 'Midi', 'Maxi', 'Cropped', 'Regular Length'] },
      { code: '12', label: 'Seasonality', required: true, options: ['Core', 'Spring/Summer', 'Autumn/Winter', 'Transitional', 'Holiday'] },
      { code: '06', label: 'Sleeve Length', required: true, options: ['Short Sleeve', 'Long Sleeve', 'Sleeveless', '3/4 Sleeve', 'Cap Sleeve'] },
      { code: '56', label: 'Accessory Style', options: ['Bag', 'Belt', 'Hat', 'Scarf', 'Jewellery'] },
    ],
  },
  {
    id: 'fabric',
    title: 'Fabric',
    attributes: [
      { code: '25', label: 'Fabric - Material', required: true, options: ['Cotton', 'Polyester', 'Linen', 'Wool', 'Silk'] },
      { code: '10', label: 'Fabric - Patterning', required: true, options: ['Solid', 'Printed', 'Woven', 'Jacquard', 'Embroidered'] },
      { code: '48', label: 'Fabric - Patterning detail', options: ['Ditsy', 'Large Scale', 'Placement', 'All Over', 'Border'] },
      { code: '39', label: 'Fabric - Special Properties', options: ['Waterproof', 'Breathable', 'Thermal', 'UV Protection', 'Stretch'] },
      { code: '41', label: 'Fabric - Weight', required: true, options: ['Lightweight', 'Midweight', 'Heavyweight', 'Chunky', 'Sheer'] },
      { code: '42', label: 'Fabric Mill', options: ['Mill A', 'Mill B', 'Mill C', 'Premium Mill', 'Eco Mill'] },
      { code: '54', label: 'Fabric Status', options: ['Approved', 'Pending', 'In Testing', 'Rejected', 'Conditional'] },
    ],
  },
  {
    id: 'footwear',
    title: 'Footwear',
    attributes: [
      { code: '18', label: 'Footwear Fastening', options: ['Lace Up', 'Zip', 'Slip On', 'Buckle', 'Velcro'] },
      { code: '24', label: 'Footwear Heel Height', options: ['Flat', 'Low', 'Medium', 'High', 'Stiletto'] },
      { code: '17', label: 'Footwear Heel Height (mm)', options: ['Flat (0-10mm)', 'Low (11-40mm)', 'Mid (41-70mm)', 'High (71-100mm)', 'Very High (100mm+)'] },
      { code: '57', label: 'Footwear Heel Type', options: ['Block', 'Stiletto', 'Kitten', 'Wedge', 'Platform'] },
      { code: '15', label: 'Footwear Toe Shape', options: ['Round', 'Pointed', 'Square', 'Almond', 'Peep Toe'] },
      { code: '14', label: 'Footwear Type', options: ['Boots', 'Trainers', 'Heels', 'Sandals', 'Flats'] },
    ],
  },
  {
    id: 'lingerie',
    title: 'Lingerie',
    attributes: [
      { code: '37', label: 'Lingerie Fit', options: ['Plunge', 'Balcony', 'Full Cup', 'Bralette', 'Strapless'] },
      { code: '28', label: 'Lingerie Padding', options: ['Padded', 'Unpadded', 'Lightly Padded', 'Push Up', 'Removable Pads'] },
      { code: '40', label: 'Lingerie Rise', options: ['Low Rise', 'Mid Rise', 'High Rise', 'Maternity', 'V-Shaped'] },
      { code: '30', label: 'Lingerie Support', options: ['Light Support', 'Medium Support', 'Firm Support', 'Extra Firm Support', 'Smoothing'] },
      { code: '22', label: 'Lingerie Type', options: ['Bra', 'Knickers', 'Body', 'Shapewear', 'Nightwear'] },
      { code: '27', label: 'Lingerie Wiring', options: ['Wired', 'Non-Wired', 'Concealed Wire', 'Flexi-Wire', 'Soft Cup'] },
    ],
  },
  {
    id: 'other',
    title: 'Other',
    attributes: [
      { code: '13', label: 'Age Bias', options: ['Adult', 'Teen', 'Kids', 'Toddler', 'Baby'] },
      { code: '49', label: 'Back to School', options: ['Yes', 'No', 'Uniform', 'PE Kit', 'Stationery'] },
      { code: '35', label: 'Commission / Wholesale', options: ['Standard', 'Commission', 'Wholesale', 'Concession', 'Dropship'] },
      { code: '16', label: 'Occasion 1', required: true, options: ['Everyday', 'Evening', 'Wedding', 'Holiday', 'Work'] },
      { code: '45', label: 'Occasion 2', options: ['Festival', 'Prom', 'Graduation', 'Interview', 'Date Night'] },
      { code: '19', label: 'Activity 1', options: ['Training', 'Studio', 'Outdoor', 'Racket Sports', 'Leisure'] },
      { code: '11', label: 'Activity 2', options: ['Running', 'Yoga', 'Gym', 'Hiking', 'Swimming'] },
      { code: '32', label: 'Wedding 1', options: ['Bridal', 'Bridesmaid', 'Guest', 'Mother of Bride', 'Flower Girl'] },
      { code: '33', label: 'Wedding 2', options: ['Ceremony', 'Reception', 'Honeymoon', 'Hen Party', 'Trousseau'] },
      { code: '29', label: 'Event', options: ['Christmas', 'Halloween', 'Valentines', "Mother's Day", "Father's Day"] },
      { code: '55', label: 'Parent Category', options: ['Clothing', 'Shoes', 'Accessories', 'Home', 'Beauty'] },
      { code: '58', label: 'Grandparent Category', options: ['Womenswear', 'Menswear', 'Childrenswear', 'Homeware', 'Gifts'] },
      { code: '26', label: 'Range', options: ['Mainline', 'Boutique', 'Active', 'Lounge', 'Sleep'] },
      { code: '09', label: 'Specific Range Field', options: ['Core', 'Premium', 'Tall', 'Petite', 'Maternity'] },
      { code: '23', label: 'Suiting', options: ['Jacket', 'Trousers', 'Waistcoat', 'Skirt', '3 Piece'] },
      { code: '08', label: 'Sports Team', options: ['None', 'Arsenal', 'Man Utd', 'Lakers', 'Bulls'] },
      { code: '50', label: 'Co Fund', options: ['Fund A', 'Fund B', 'Supplier Co-Fund', 'Marketing Co-Fund', 'None'] },
      { code: '20', label: 'Main / Pre', options: ['Main Collection', 'Pre Collection', 'Capsule', 'Limited Edition', 'Continuity'] },
    ],
  },
];

// Values already captured for an item (keyed by attribute code). Unset codes are empty.
const SAMPLE_VALUES = {
  '01': 'Casual',
  '02': 'Jacket',
  '03': 'Fitted',
  '06': 'Sleeveless',
  '12': 'Spring/Summer',
  '25': 'Linen',
  '13': 'Adult',
  '55': 'Clothing',
  '58': 'Womenswear',
  '26': 'Mainline',
};

const REQUIRED = ATTRIBUTE_SECTIONS.flatMap((section) => section.attributes).filter((a) => a.required);

// Every required attribute filled: the sample values, plus the first option where blank.
const COMPLETE_VALUES = REQUIRED.reduce(
  (values, attribute) => (values[attribute.code] ? values : { ...values, [attribute.code]: attribute.options[0] }),
  SAMPLE_VALUES
);

// Required attributes still blank per item, in line with each item's Overview status.
// Items not listed use the sample values as they are.
const BLANK_BY_ITEM = {
  G21274: [], // complete
  G21813: [], // complete
  G38525: ['04', '41', '16'], // missing data: 3 of 10
  G43913: ['04', '07', '03', '25', '10', '16'], // missing data: 6 of 10
};

export const getItemAttributes = (itemId) => {
  const blank = BLANK_BY_ITEM[itemId];
  if (!blank) return { ...SAMPLE_VALUES };
  return Object.fromEntries(Object.entries(COMPLETE_VALUES).filter(([code]) => !blank.includes(code)));
};
